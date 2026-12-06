import React, { useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  Headphones,
  Flame,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import { ChapterRangeSelector } from './ChapterRangeSelector';
import { FlatKotobaItem, getFlatKotobaList } from '../data/kotobaExtractor';
import { SessionRecord, WeakWordEntry } from '../data/types';
import { speakJapanese } from '../services/api';

interface KotobaQuizPanelProps {
  fromBab: number;
  toBab: number;
  onChangeBab: (from: number, to: number) => void;
  weakWords: WeakWordEntry[];
  weakModeTrigger?: number;
  onSaveSession: (record: Omit<SessionRecord, 'id' | 'timestamp'>) => void;
  onRecordWordAttempt: (params: {
    word: string;
    reading: string;
    meaning: string;
    bab: number;
    category: 'kotoba' | 'henkan' | 'partikel';
    isCorrect: boolean;
  }) => void;
}

type KotobaMode = 'jp-to-id' | 'id-to-jp' | 'kanji-to-kana' | 'audio-to-id';
type KotobaSource = 'chapter' | 'weak';

interface KotobaQuestion {
  id: string;
  item: FlatKotobaItem;
  mode: KotobaMode;
  correctValue: string;
  options: { label: string; sub?: string; value: string }[];
}

interface ReviewItem {
  question: KotobaQuestion;
  chosen: string;
  isCorrect: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const MODE_OPTIONS: { id: KotobaMode; title: string; sub: string }[] = [
  { id: 'jp-to-id', title: 'Jepang → Indonesia', sub: 'Tebak arti kosakata' },
  { id: 'id-to-jp', title: 'Indonesia → Jepang', sub: 'Pilih kata Jepang tepat' },
  { id: 'kanji-to-kana', title: 'Kanji → Hiragana', sub: 'Latih bacaan Kanji' },
  { id: 'audio-to-id', title: 'Suara → Indonesia', sub: 'Listening 0-Kuota' },
];

export const KotobaQuizPanel: React.FC<KotobaQuizPanelProps> = ({
  fromBab,
  toBab,
  onChangeBab,
  weakWords,
  weakModeTrigger = 0,
  onSaveSession,
  onRecordWordAttempt,
}) => {
  const allKotoba = useMemo(() => getFlatKotobaList(), []);
  const weakKotobaEntries = useMemo(
    () => weakWords.filter((w) => w.category === 'kotoba'),
    [weakWords]
  );

  const [source, setSource] = useState<KotobaSource>('chapter');
  const [mode, setMode] = useState<KotobaMode>('jp-to-id');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [showKanji, setShowKanji] = useState<boolean>(true);

  const [questions, setQuestions] = useState<KotobaQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedValue, setSelectedValue] = useState<string | null>(null);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [finished, setFinished] = useState<boolean>(false);

  // Jump directly into Weak Words mode if triggered from Progress Tracker
  useEffect(() => {
    if (weakModeTrigger > 0 && weakKotobaEntries.length > 0) {
      setSource('weak');
      setQuestions([]);
      setFinished(false);
    }
  }, [weakModeTrigger, weakKotobaEntries.length]);

  const poolItems = useMemo<FlatKotobaItem[]>(() => {
    if (source === 'weak') {
      return weakKotobaEntries.map((w) => ({
        id: w.id,
        kana: w.reading || w.word,
        kanji: w.word !== w.reading ? w.word : '',
        meaning: w.meaning,
        bab: w.bab,
        level: w.bab <= 25 ? 'N5' : 'N4',
      }));
    }
    return allKotoba.filter((k) => k.bab >= fromBab && k.bab <= toBab);
  }, [source, weakKotobaEntries, allKotoba, fromBab, toBab]);

  const effectivePool = useMemo(() => {
    if (mode === 'kanji-to-kana') {
      const withKanji = poolItems.filter((k) => Boolean(k.kanji && k.kanji.trim().length > 0));
      return withKanji.length >= 4 ? withKanji : allKotoba.filter((k) => Boolean(k.kanji));
    }
    return poolItems;
  }, [mode, poolItems, allKotoba]);

  const currentQuestion = questions[currentIdx];
  const isPlaying = questions.length > 0 && !finished;

  // Auto-play audio in Listening mode
  useEffect(() => {
    if (isPlaying && currentQuestion && currentQuestion.mode === 'audio-to-id' && selectedValue === null) {
      const timer = window.setTimeout(() => {
        speakJapanese(currentQuestion.item.kana, 0.9, true);
      }, 220);
      return () => window.clearTimeout(timer);
    }
  }, [isPlaying, currentIdx, currentQuestion, selectedValue]);

  const startQuiz = () => {
    if (effectivePool.length === 0) return;
    const count = Math.min(questionCount, Math.max(effectivePool.length, 4));
    const expanded: FlatKotobaItem[] = [];
    while (expanded.length < count) {
      expanded.push(...shuffle(effectivePool));
    }
    const chosenItems = expanded.slice(0, count);
    const distractorSource = effectivePool.length >= 8 ? effectivePool : allKotoba;

    const built: KotobaQuestion[] = chosenItems.map((item, idx) => {
      const distractors: FlatKotobaItem[] = [];
      const shuffledSource = shuffle(distractorSource);
      const usedValues = new Set<string>();

      const getVal = (it: FlatKotobaItem) => {
        if (mode === 'jp-to-id' || mode === 'audio-to-id') return it.meaning;
        if (mode === 'kanji-to-kana') return it.kana;
        return it.kana;
      };

      const correctVal = getVal(item);
      usedValues.add(correctVal);

      for (const cand of shuffledSource) {
        if (distractors.length >= 3) break;
        const val = getVal(cand);
        if (!usedValues.has(val) && cand.kana !== item.kana) {
          usedValues.add(val);
          distractors.push(cand);
        }
      }

      const rawOptions = shuffle([item, ...distractors]).map((opt) => {
        if (mode === 'jp-to-id' || mode === 'audio-to-id') {
          return { label: opt.meaning, value: opt.meaning };
        }
        if (mode === 'kanji-to-kana') {
          return { label: opt.kana, value: opt.kana };
        }
        return {
          label: showKanji && opt.kanji ? opt.kanji : opt.kana,
          sub: showKanji && opt.kanji ? opt.kana : undefined,
          value: opt.kana,
        };
      });

      return {
        id: `k-${idx}-${item.id}`,
        item,
        mode,
        correctValue: correctVal,
        options: rawOptions,
      };
    });

    setQuestions(built);
    setCurrentIdx(0);
    setSelectedValue(null);
    setStreak(0);
    setBestStreak(0);
    setReviews([]);
    setFinished(false);
  };

  const handleChoose = (val: string) => {
    if (!currentQuestion || selectedValue !== null) return;
    const ok = val === currentQuestion.correctValue;
    setSelectedValue(val);

    if (ok) {
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }

    setReviews((prev) => [...prev, { question: currentQuestion, chosen: val, isCorrect: ok }]);

    onRecordWordAttempt({
      word: currentQuestion.item.kanji || currentQuestion.item.kana,
      reading: currentQuestion.item.kana,
      meaning: currentQuestion.item.meaning,
      bab: currentQuestion.item.bab,
      category: 'kotoba',
      isCorrect: ok,
    });
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      const correctTotal = reviews.filter((r) => r.isCorrect).length;
      const pct = Math.round((correctTotal / questions.length) * 100);
      const modeTitle = MODE_OPTIONS.find((m) => m.id === mode)?.title || mode;
      const srcLabel = source === 'weak' ? 'Kata Sulit Saya' : `Bab ${fromBab}–${toBab}`;

      onSaveSession({
        type: 'kotoba',
        score: pct,
        subLabel: `Kotoba ${modeTitle} · ${srcLabel}`,
        summary: `Benar ${correctTotal}/${questions.length} kosakata · Best Streak ${bestStreak}.`,
      });
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedValue(null);
    }
  };

  const resetToSetup = () => {
    setQuestions([]);
    setFinished(false);
    setSelectedValue(null);
    setReviews([]);
  };

  // ==================== SETUP SCREEN ====================
  if (questions.length === 0) {
    return (
      <div className="space-y-5">
        {/* Source Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSource('chapter')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              source === 'chapter'
                ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                : 'bg-[#FCFBF7] text-[#18263A] border-[#E5DEC9] hover:border-[#18263A]/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold">Rentang Bab Minna 1–50</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  source === 'chapter'
                    ? 'bg-white/15 text-[#D8A85B]'
                    : 'bg-[#F7F0E2] text-[#8E6528]'
                }`}
              >
                {allKotoba.length} Kosakata
              </span>
            </div>
            <p
              className={`text-xs mt-1 ${
                source === 'chapter' ? 'text-[#B9C5D6]' : 'text-[#6E675A]'
              }`}
            >
              Latih kosakata spesifik sesuai rentang bab yang dipilih.
            </p>
          </button>

          <button
            type="button"
            disabled={weakKotobaEntries.length === 0}
            onClick={() => setSource('weak')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
              source === 'weak'
                ? 'bg-[#C83E37] text-white border-[#C83E37]'
                : 'bg-[#FCFBF7] text-[#18263A] border-[#E5DEC9] hover:border-[#C83E37]/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Latih Kata Sulit Saya
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  source === 'weak'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#FBECEB] text-[#C83E37]'
                }`}
              >
                {weakKotobaEntries.length} Kata
              </span>
            </div>
            <p
              className={`text-xs mt-1 ${
                source === 'weak' ? 'text-white/85' : 'text-[#6E675A]'
              }`}
            >
              {weakKotobaEntries.length > 0
                ? 'Fokus mengulang kosakata yang paling sering salah.'
                : 'Belum ada kata yang salah. Kerjakan kuis dulu agar otomatis tercatat.'}
            </p>
          </button>
        </div>

        {source === 'chapter' && (
          <ChapterRangeSelector fromBab={fromBab} toBab={toBab} onChange={onChangeBab} compact />
        )}

        <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-2">
              Pilih Mode Kuis Kotoba
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {MODE_OPTIONS.map((m) => {
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : 'bg-white text-[#18263A] border-[#E0D8C5] hover:border-[#18263A]/40'
                    }`}
                  >
                    <div className="text-xs font-extrabold flex items-center gap-1.5">
                      {m.id === 'audio-to-id' && <Headphones className="w-3.5 h-3.5 text-[#D8A85B]" />}
                      {m.title}
                    </div>
                    <p
                      className={`text-[11px] mt-1 ${
                        active ? 'text-[#B9C5D6]' : 'text-[#6E675A]'
                      }`}
                    >
                      {m.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#ECE5D5]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#6E675A]">Jumlah Soal:</span>
              {[10, 20, 30].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQuestionCount(n)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    questionCount === n
                      ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                      : 'bg-white text-[#414B59] border-[#E0D8C5]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            {mode !== 'kanji-to-kana' && mode !== 'audio-to-id' && (
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4C5564] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showKanji}
                  onChange={(e) => setShowKanji(e.target.checked)}
                  className="rounded border-[#DDD5C3] text-[#18263A]"
                />
                Tampilkan Kanji (jika ada)
              </label>
            )}

            <button
              type="button"
              disabled={effectivePool.length === 0}
              onClick={startQuiz}
              className="px-6 py-3 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] font-bold text-sm inline-flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-40"
            >
              <Sparkles className="w-4 h-4 text-[#D8A85B]" />
              Mulai Kuis Kotoba ({effectivePool.length} kata)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== RESULT SCREEN ====================
  if (finished) {
    const correctTotal = reviews.filter((r) => r.isCorrect).length;
    const scorePct = Math.round((correctTotal / questions.length) * 100);
    const missed = reviews.filter((r) => !r.isCorrect);

    return (
      <div className="space-y-5">
        <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF3EE] text-[#2F5B46] text-xs font-bold mb-3">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Kuis Kotoba Selesai · 0 Kuota API
          </div>
          <div className="text-5xl font-extrabold text-[#18263A] font-serif-jp">
            {scorePct}
            <span className="text-2xl text-[#C83E37] ml-1">点</span>
          </div>
          <p className="text-sm text-[#5A544A] mt-2">
            Benar <strong className="text-[#18263A]">{correctTotal}</strong> /{' '}
            <strong className="text-[#18263A]">{questions.length}</strong> kata · Best Streak{' '}
            <strong className="text-[#C83E37]">{bestStreak}x</strong>
          </p>
          {missed.length > 0 && (
            <p className="text-xs text-[#C83E37] font-semibold mt-1">
              {missed.length} kata yang salah otomatis masuk ke daftar "Kata Sulit Saya" untuk diulang!
            </p>
          )}

          <div className="flex flex-wrap justify-center gap-2.5 mt-5">
            <button
              type="button"
              onClick={startQuiz}
              className="px-5 py-2.5 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Main Lagi
            </button>
            <button
              type="button"
              onClick={resetToSetup}
              className="px-5 py-2.5 rounded-xl bg-white border border-[#DDD5C3] text-[#18263A] text-xs font-bold cursor-pointer"
            >
              Ubah Mode / Bab
            </button>
          </div>
        </div>

        {missed.length > 0 && (
          <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
            <h4 className="text-sm font-extrabold text-[#18263A] mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#C83E37]" />
              Kosakata yang Salah ({missed.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {missed.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-white border border-[#E5DEC9] flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-extrabold text-[#18263A] font-jp">
                      {m.question.item.kanji ? `${m.question.item.kanji} (${m.question.item.kana})` : m.question.item.kana}
                    </div>
                    <div className="text-xs text-[#2F5B46] font-bold mt-0.5">
                      {m.question.item.meaning}{' '}
                      <span className="text-[#8C8474] font-normal">· Bab {m.question.item.bab}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(m.question.item.kana, 0.9, true)}
                    className="p-2 rounded-lg bg-[#F6F2EA] text-[#18263A] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== ACTIVE QUIZ ====================
  const progressPct = Math.round(((currentIdx + (selectedValue ? 1 : 0)) / questions.length) * 100);
  const item = currentQuestion.item;
  const isRightAnswer = selectedValue === currentQuestion.correctValue;

  return (
    <div className="space-y-4">
      {/* Progress */}
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-extrabold text-[#18263A]">
              Kata {currentIdx + 1} / {questions.length}
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#EAF3EE] text-[#2F5B46]">
              Benar: {reviews.filter((r) => r.isCorrect).length}
            </span>
            {streak >= 2 && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#FBECEB] text-[#C83E37] inline-flex items-center gap-1">
                <Flame className="w-3 h-3" /> {streak}x
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={resetToSetup}
            className="text-xs font-semibold text-[#6E675A] hover:text-[#18263A] px-2.5 py-1 rounded-lg border border-[#E5DEC9] cursor-pointer"
          >
            Keluar
          </button>
        </div>
        <div className="w-full h-2 rounded-full bg-[#ECE5D5] overflow-hidden">
          <div
            className="h-full bg-[#18263A] transition-all duration-300 rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Prompt Card */}
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F6F2EA] border border-[#E5DEC9] text-[#4C5564]">
            Bab {item.bab} · {item.level}
          </span>

          {currentQuestion.mode !== 'id-to-jp' && (
            <button
              type="button"
              onClick={() => speakJapanese(item.kana, 0.9, true)}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#DDD5C3] text-xs font-bold text-[#18263A] hover:bg-[#F6F2EA] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#C83E37]" />
              Putar Suara
            </button>
          )}
        </div>

        {/* Prompt Display per Mode */}
        <div className="text-center py-5">
          {currentQuestion.mode === 'audio-to-id' ? (
            <div className="space-y-3">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#18263A] text-[#D8A85B] flex items-center justify-center shadow-sm">
                <Headphones className="w-8 h-8" />
              </div>
              <p className="text-xs font-bold text-[#6E675A]">
                Dengarkan kata bahasa Jepang berikut lalu pilih artinya:
              </p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => speakJapanese(item.kana, 0.9, true)}
                  className="px-4 py-2 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#D8A85B]" />
                  Putar Normal
                </button>
                <button
                  type="button"
                  onClick={() => speakJapanese(item.kana, 0.58, true)}
                  className="px-4 py-2 rounded-xl bg-white border border-[#DDD5C3] text-[#18263A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#C83E37]" />
                  Lambat (0.6x)
                </button>
              </div>
              {selectedValue !== null && (
                <div className="pt-2 text-xl font-extrabold text-[#18263A] font-jp">
                  {item.kanji ? `${item.kanji} (${item.kana})` : item.kana}
                </div>
              )}
            </div>
          ) : currentQuestion.mode === 'jp-to-id' ? (
            <>
              <div className="text-3xl sm:text-4xl font-extrabold text-[#18263A] font-jp">
                {showKanji && item.kanji ? item.kanji : item.kana}
              </div>
              {showKanji && item.kanji && (
                <p className="text-sm text-[#C83E37] font-jp font-semibold mt-1">{item.kana}</p>
              )}
            </>
          ) : currentQuestion.mode === 'kanji-to-kana' ? (
            <>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6E675A] mb-2">
                Apa bacaan Hiragana untuk Kanji ini?
              </p>
              <div className="text-4xl sm:text-5xl font-extrabold text-[#18263A] font-jp">
                {item.kanji}
              </div>
              <p className="text-xs text-[#6E675A] mt-2">Arti: {item.meaning}</p>
            </>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6E675A] mb-2">
                Apa bahasa Jepangnya?
              </p>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#18263A]">
                {item.meaning}
              </div>
            </>
          )}
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          {currentQuestion.options.map((opt) => {
            const isChosen = selectedValue === opt.value;
            const isRight = opt.value === currentQuestion.correctValue;

            let style =
              'bg-white border-[#DDD5C3] text-[#18263A] hover:border-[#18263A] hover:bg-[#F9F6EE]';
            if (selectedValue !== null) {
              if (isRight) {
                style = 'bg-[#EAF3EE] border-[#2F5B46] text-[#224737] ring-1 ring-[#2F5B46]';
              } else if (isChosen) {
                style = 'bg-[#FBECEB] border-[#C83E37] text-[#9B2C26]';
              } else {
                style = 'bg-white border-[#E5DEC9] text-[#8C8474] opacity-60';
              }
            }

            return (
              <button
                key={opt.value}
                type="button"
                disabled={selectedValue !== null}
                onClick={() => handleChoose(opt.value)}
                className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${style}`}
              >
                <div>
                  <div
                    className={`font-bold ${
                      currentQuestion.mode === 'id-to-jp' || currentQuestion.mode === 'kanji-to-kana'
                        ? 'text-lg font-jp'
                        : 'text-sm sm:text-base'
                    }`}
                  >
                    {opt.label}
                  </div>
                  {opt.sub && (
                    <div className="text-xs text-[#6E675A] font-jp mt-0.5">{opt.sub}</div>
                  )}
                </div>
                {selectedValue !== null && isRight && (
                  <CheckCircle2 className="w-5 h-5 text-[#2F5B46] shrink-0" />
                )}
                {selectedValue !== null && isChosen && !isRight && (
                  <XCircle className="w-5 h-5 text-[#C83E37] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback Footer */}
        {selectedValue !== null && (
          <div
            className={`mt-5 p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
              isRightAnswer
                ? 'bg-[#EAF3EE] border-[#BFD8CA]'
                : 'bg-[#FBECEB] border-[#ECC1BE]'
            }`}
          >
            <div>
              <div
                className={`text-sm font-extrabold ${
                  isRightAnswer ? 'text-[#224737]' : 'text-[#9B2C26]'
                }`}
              >
                {isRightAnswer ? 'Benar! (正解)' : 'Belum tepat — dicatat ke Kata Sulit!'}
              </div>
              <div className="text-xs text-[#4C5564] mt-1 font-jp">
                <strong>{item.kanji ? `${item.kanji} (${item.kana})` : item.kana}</strong> ={' '}
                {item.meaning} (Bab {item.bab})
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakJapanese(item.kana, 0.9, true)}
                className="px-3 py-2 rounded-xl bg-white border border-[#DDD5C3] text-xs font-bold text-[#18263A] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#C83E37]" />
                Dengar
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {currentIdx + 1 >= questions.length ? 'Lihat Hasil' : 'Lanjut'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
