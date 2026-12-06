import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Clock,
  Sparkles,
  Keyboard,
  ListChecks,
  BookOpen,
  Flame,
  AlertCircle,
} from 'lucide-react';
import { ChapterRangeSelector } from './ChapterRangeSelector';
import { FuriganaText } from './FuriganaText';
import {
  ADJ_FORM_META,
  AdjFormKey,
  conjugateAdj,
  conjugateVerb,
  generateAdjDistractors,
  generateVerbDistractors,
  HENKAN_ADJS,
  HENKAN_VERBS,
  VERB_FORM_META,
  VerbFormKey,
} from '../data/henkanData';
import { SessionRecord } from '../data/types';
import { speakJapanese } from '../services/api';

interface HenkanQuizPanelProps {
  fromBab: number;
  toBab: number;
  onChangeBab: (from: number, to: number) => void;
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

type WordCategory = 'verb' | 'adj';
type AnswerMode = 'mcq' | 'type';

interface HenkanQuestion {
  id: string;
  category: WordCategory;
  baseKana: string;
  kanjiDisplay: string;
  meaning: string;
  bab: number;
  groupLabel: string;
  formLabel: string;
  formJp: string;
  ruleHint: string;
  correct: string;
  options: string[];
}

interface ReviewItem {
  question: HenkanQuestion;
  userAnswer: string;
  isCorrect: boolean;
}

const VERB_FORM_KEYS: VerbFormKey[] = ['te', 'ta', 'nai', 'dict', 'potential', 'passive', 'volitional'];
const ADJ_FORM_KEYS: AdjFormKey[] = ['neg', 'past', 'pastNeg', 'te', 'adv'];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const HenkanQuizPanel: React.FC<HenkanQuizPanelProps> = ({
  fromBab,
  toBab,
  onChangeBab,
  onSaveSession,
  onRecordWordAttempt,
}) => {
  const [wordCategory, setWordCategory] = useState<WordCategory>('verb');
  const [selectedVerbForm, setSelectedVerbForm] = useState<VerbFormKey | 'mixed'>('te');
  const [selectedAdjForm, setSelectedAdjForm] = useState<AdjFormKey | 'mixed'>('neg');
  const [answerMode, setAnswerMode] = useState<AnswerMode>('mcq');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [timerSeconds, setTimerSeconds] = useState<number>(0); // 0 = off
  const [showFurigana, setShowFurigana] = useState<boolean>(true);

  const [questions, setQuestions] = useState<HenkanQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [typedInput, setTypedInput] = useState<string>('');
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [finished, setFinished] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const availablePool = useMemo(() => {
    if (wordCategory === 'verb') {
      return HENKAN_VERBS.filter((v) => v.bab >= fromBab && v.bab <= toBab);
    }
    return HENKAN_ADJS.filter((a) => a.bab >= fromBab && a.bab <= toBab);
  }, [wordCategory, fromBab, toBab]);

  const currentQuestion = questions[currentIdx];
  const isPlaying = questions.length > 0 && !finished;

  // Countdown timer effect
  useEffect(() => {
    if (!isPlaying || timerSeconds <= 0 || selectedAnswer !== null || !currentQuestion) return;
    if (timeLeft <= 0) {
      handleSubmitAnswer('(Waktu Habis)');
      return;
    }
    const timer = window.setTimeout(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, timerSeconds, timeLeft, selectedAnswer, currentIdx]);

  // Autofocus typing input on new question
  useEffect(() => {
    if (isPlaying && answerMode === 'type' && selectedAnswer === null) {
      inputRef.current?.focus();
    }
  }, [isPlaying, answerMode, currentIdx, selectedAnswer]);

  const startQuiz = () => {
    const built: HenkanQuestion[] = [];

    if (wordCategory === 'verb') {
      const pool = availablePool.length > 0 ? availablePool : HENKAN_VERBS;
      const expanded: typeof HENKAN_VERBS = [];
      while (expanded.length < questionCount) {
        expanded.push(...shuffle(pool as typeof HENKAN_VERBS));
      }
      const chosen = expanded.slice(0, questionCount);

      chosen.forEach((v, idx) => {
        // For mixed mode, prefer forms appropriate to chapter range if possible
        const eligibleForms: VerbFormKey[] =
          selectedVerbForm !== 'mixed'
            ? [selectedVerbForm]
            : toBab <= 25
            ? ['te', 'ta', 'nai', 'dict']
            : VERB_FORM_KEYS;
        const form = eligibleForms[Math.floor(Math.random() * eligibleForms.length)];
        const meta = VERB_FORM_META[form];
        const correct = conjugateVerb(v, form);
        const distractors = generateVerbDistractors(v, form, correct);
        const options = shuffle([correct, ...distractors]);

        built.push({
          id: `v-${idx}-${v.masu}-${form}`,
          category: 'verb',
          baseKana: v.masu,
          kanjiDisplay: v.kanjiDisplay,
          meaning: v.meaning,
          bab: v.bab,
          groupLabel: `Golongan ${v.group}`,
          formLabel: meta.label,
          formJp: meta.jp,
          ruleHint: meta.ruleHint,
          correct,
          options,
        });
      });
    } else {
      const pool = availablePool.length > 0 ? availablePool : HENKAN_ADJS;
      const expanded: typeof HENKAN_ADJS = [];
      while (expanded.length < questionCount) {
        expanded.push(...shuffle(pool as typeof HENKAN_ADJS));
      }
      const chosen = expanded.slice(0, questionCount);

      chosen.forEach((a, idx) => {
        const form: AdjFormKey =
          selectedAdjForm !== 'mixed'
            ? selectedAdjForm
            : ADJ_FORM_KEYS[Math.floor(Math.random() * ADJ_FORM_KEYS.length)];
        const meta = ADJ_FORM_META[form];
        const correct = conjugateAdj(a, form);
        const distractors = generateAdjDistractors(a, form, correct);
        const options = shuffle([correct, ...distractors]);

        built.push({
          id: `a-${idx}-${a.base}-${form}`,
          category: 'adj',
          baseKana: a.base,
          kanjiDisplay: a.kanjiDisplay,
          meaning: a.meaning,
          bab: a.bab,
          groupLabel: a.type === 'i' ? 'Kata Sifat-い' : 'Kata Sifat-な',
          formLabel: meta.label,
          formJp: meta.jp,
          ruleHint: meta.ruleHint,
          correct,
          options,
        });
      });
    }

    setQuestions(built);
    setCurrentIdx(0);
    setTypedInput('');
    setSelectedAnswer(null);
    setIsCorrect(null);
    setStreak(0);
    setBestStreak(0);
    setReviews([]);
    setFinished(false);
    setTimeLeft(timerSeconds);
  };

  const handleSubmitAnswer = (ans: string) => {
    if (!currentQuestion || selectedAnswer !== null) return;
    const normalizedAns = ans.trim();
    const ok = normalizedAns === currentQuestion.correct;

    setSelectedAnswer(normalizedAns || '(Kosong)');
    setIsCorrect(ok);

    if (ok) {
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }

    setReviews((prev) => [...prev, { question: currentQuestion, userAnswer: normalizedAns || '(Kosong)', isCorrect: ok }]);

    onRecordWordAttempt({
      word: `${currentQuestion.baseKana} → ${currentQuestion.formJp}`,
      reading: currentQuestion.correct,
      meaning: `${currentQuestion.meaning} (${currentQuestion.formLabel})`,
      bab: currentQuestion.bab,
      category: 'henkan',
      isCorrect: ok,
    });
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      const correctTotal = reviews.filter((r) => r.isCorrect).length;
      const pct = Math.round((correctTotal / questions.length) * 100);
      const catLabel = wordCategory === 'verb' ? 'Kata Kerja' : 'Kata Sifat';
      const formLabel =
        wordCategory === 'verb'
          ? selectedVerbForm === 'mixed'
            ? 'Campuran'
            : VERB_FORM_META[selectedVerbForm].jp
          : selectedAdjForm === 'mixed'
          ? 'Campuran'
          : ADJ_FORM_META[selectedAdjForm].jp;

      onSaveSession({
        type: 'henkan',
        score: pct,
        subLabel: `Henkan ${catLabel} · ${formLabel} · Bab ${fromBab}–${toBab}`,
        summary: `Benar ${correctTotal}/${questions.length} soal (${answerMode === 'mcq' ? 'Pilihan Ganda' : 'Ketik'}) · Best Streak ${bestStreak}.`,
      });
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setTypedInput('');
      setSelectedAnswer(null);
      setIsCorrect(null);
      setTimeLeft(timerSeconds);
    }
  };

  const resetToSetup = () => {
    setQuestions([]);
    setFinished(false);
    setReviews([]);
    setSelectedAnswer(null);
    setIsCorrect(null);
  };

  // ==================== SETUP SCREEN ====================
  if (questions.length === 0) {
    return (
      <div className="space-y-5">
        <ChapterRangeSelector fromBab={fromBab} toBab={toBab} onChange={onChangeBab} compact />

        <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-5">
          {/* Category Toggle */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-2">
              1. Pilih Jenis Kata
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setWordCategory('verb')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  wordCategory === 'verb'
                    ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                    : 'bg-white text-[#18263A] border-[#E0D8C5] hover:border-[#18263A]/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold">Kata Kerja (動詞)</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      wordCategory === 'verb'
                        ? 'bg-white/15 text-[#D8A85B]'
                        : 'bg-[#F7F0E2] text-[#8E6528]'
                    }`}
                  >
                    75 Kata · G1/G2/G3
                  </span>
                </div>
                <p
                  className={`text-xs mt-1 ${
                    wordCategory === 'verb' ? 'text-[#B9C5D6]' : 'text-[#6E675A]'
                  }`}
                >
                  て形, た形, ない形, Kamus, Potensial, Pasif, Maksud
                </p>
              </button>

              <button
                type="button"
                onClick={() => setWordCategory('adj')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  wordCategory === 'adj'
                    ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                    : 'bg-white text-[#18263A] border-[#E0D8C5] hover:border-[#18263A]/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold">Kata Sifat (形容詞)</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      wordCategory === 'adj'
                        ? 'bg-white/15 text-[#D8A85B]'
                        : 'bg-[#F7F0E2] text-[#8E6528]'
                    }`}
                  >
                    40 Kata · い & な
                  </span>
                </div>
                <p
                  className={`text-xs mt-1 ${
                    wordCategory === 'adj' ? 'text-[#B9C5D6]' : 'text-[#6E675A]'
                  }`}
                >
                  Negatif, Lampau, Lampau Negatif, Bentuk-Te, Keterangan
                </p>
              </button>
            </div>
          </div>

          {/* Target Form Picker */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-2">
              2. Target Perubahan Bentuk (変換)
            </label>
            {wordCategory === 'verb' ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedVerbForm('mixed')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selectedVerbForm === 'mixed'
                      ? 'bg-[#C83E37] text-white border-[#C83E37]'
                      : 'bg-white text-[#3F4855] border-[#E0D8C5] hover:border-[#18263A]/40'
                  }`}
                >
                  ⚡ Campuran Acak
                </button>
                {VERB_FORM_KEYS.map((key) => {
                  const meta = VERB_FORM_META[key];
                  const active = selectedVerbForm === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedVerbForm(key)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                          : 'bg-white text-[#3F4855] border-[#E0D8C5] hover:border-[#18263A]/40'
                      }`}
                    >
                      <span className="font-jp">{meta.jp}</span> · {meta.label}{' '}
                      <span className={active ? 'text-[#D8A85B]' : 'text-[#8C8474]'}>
                        (Bab {meta.bab})
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedAdjForm('mixed')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selectedAdjForm === 'mixed'
                      ? 'bg-[#C83E37] text-white border-[#C83E37]'
                      : 'bg-white text-[#3F4855] border-[#E0D8C5] hover:border-[#18263A]/40'
                  }`}
                >
                  ⚡ Campuran Acak
                </button>
                {ADJ_FORM_KEYS.map((key) => {
                  const meta = ADJ_FORM_META[key];
                  const active = selectedAdjForm === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedAdjForm(key)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                          : 'bg-white text-[#3F4855] border-[#E0D8C5] hover:border-[#18263A]/40'
                      }`}
                    >
                      <span className="font-jp">{meta.jp}</span> · {meta.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Options Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[#ECE5D5]">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-1.5">
                Mode Jawab
              </label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setAnswerMode('mcq')}
                  className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    answerMode === 'mcq'
                      ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                      : 'bg-white text-[#414B59] border-[#E0D8C5]'
                  }`}
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  Pilihan Ganda
                </button>
                <button
                  type="button"
                  onClick={() => setAnswerMode('type')}
                  className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    answerMode === 'type'
                      ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                      : 'bg-white text-[#414B59] border-[#E0D8C5]'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5" />
                  Ketik Kana
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-1.5">
                Jumlah Soal
              </label>
              <div className="flex gap-1.5">
                {[10, 15, 20].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setQuestionCount(n)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      questionCount === n
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : 'bg-white text-[#414B59] border-[#E0D8C5]'
                    }`}
                  >
                    {n} Soal
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-1.5">
                Timer per Soal
              </label>
              <div className="flex gap-1.5">
                {[
                  { v: 0, label: 'Bebas' },
                  { v: 15, label: '15d' },
                  { v: 30, label: '30d' },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => setTimerSeconds(opt.v)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      timerSeconds === opt.v
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : 'bg-white text-[#414B59] border-[#E0D8C5]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {availablePool.length === 0 && (
            <div className="rounded-xl bg-[#F7F0E2] border border-[#E6D5B4] p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A541C]">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Di Bab {fromBab}–{toBab} belum ada {wordCategory === 'verb' ? 'kata kerja (mulai Bab 4)' : 'kata sifat (mulai Bab 8)'}. Jika dimulai langsung, soal akan otomatis mengambil dari seluruh bank kata.
              </span>
              <button
                type="button"
                onClick={() => onChangeBab(1, 25)}
                className="px-3 py-1 rounded-lg bg-[#18263A] text-[#FCFBF7] font-bold cursor-pointer"
              >
                Set Bab 1–25
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4C5564] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showFurigana}
                onChange={(e) => setShowFurigana(e.target.checked)}
                className="rounded border-[#DDD5C3] text-[#18263A] focus:ring-[#18263A]"
              />
              Tampilkan Furigana pada Kanji
            </label>

            <button
              type="button"
              onClick={startQuiz}
              className="px-6 py-3 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] font-bold text-sm inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#D8A85B]" />
              Mulai Drill Henkan ({availablePool.length > 0 ? `${availablePool.length} kata tersedia` : 'Semua kata'})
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
            Drill Henkan Selesai · 0 Kuota API
          </div>
          <div className="text-5xl font-extrabold text-[#18263A] font-serif-jp">
            {scorePct}
            <span className="text-2xl text-[#C83E37] ml-1">点</span>
          </div>
          <p className="text-sm text-[#5A544A] mt-2">
            Benar <strong className="text-[#18263A]">{correctTotal}</strong> dari{' '}
            <strong className="text-[#18263A]">{questions.length}</strong> soal · Best Streak{' '}
            <strong className="text-[#C83E37]">{bestStreak}x</strong>
          </p>

          <div className="flex flex-wrap justify-center gap-2.5 mt-5">
            <button
              type="button"
              onClick={startQuiz}
              className="px-5 py-2.5 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-2 cursor-pointer hover:bg-[#233754]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ulangi Drill
            </button>
            <button
              type="button"
              onClick={resetToSetup}
              className="px-5 py-2.5 rounded-xl bg-white border border-[#DDD5C3] text-[#18263A] text-xs font-bold cursor-pointer hover:bg-[#F6F2EA]"
            >
              Ganti Pengaturan
            </button>
          </div>
        </div>

        {missed.length > 0 && (
          <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
            <h4 className="text-sm font-extrabold text-[#18263A] mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#C83E37]" />
              Review Kata yang Perlu Diingat ({missed.length})
            </h4>
            <div className="space-y-2.5">
              {missed.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-white border border-[#E5DEC9] flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[#18263A]">
                        <FuriganaText text={item.question.kanjiDisplay} showFurigana={showFurigana} />
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded bg-[#F7F0E2] text-[#8E6528] font-bold">
                        {item.question.formJp}
                      </span>
                      <span className="text-xs text-[#6E675A]">({item.question.meaning})</span>
                    </div>
                    <div className="text-xs mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-[#C83E37] line-through font-jp">{item.userAnswer}</span>
                      <ArrowRight className="w-3 h-3 text-[#8C8474]" />
                      <span className="text-[#2F5B46] font-extrabold font-jp text-sm">
                        {item.question.correct}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(item.question.correct, 0.9, true)}
                    className="p-2 rounded-lg bg-[#F6F2EA] text-[#18263A] hover:bg-[#EFE9DC] cursor-pointer"
                    title="Dengar pelafalan"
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

  // ==================== ACTIVE QUIZ SCREEN ====================
  const progressPct = Math.round(((currentIdx + (selectedAnswer ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="space-y-4">
      {/* Top Progress Strip */}
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-extrabold text-[#18263A]">
              Soal {currentIdx + 1} / {questions.length}
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#EAF3EE] text-[#2F5B46]">
              Benar: {reviews.filter((r) => r.isCorrect).length}
            </span>
            {streak >= 2 && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#FBECEB] text-[#C83E37] inline-flex items-center gap-1">
                <Flame className="w-3 h-3" /> {streak}x Streak
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {timerSeconds > 0 && (
              <span
                className={`text-xs font-extrabold px-2.5 py-1 rounded-lg inline-flex items-center gap-1 ${
                  timeLeft <= 5
                    ? 'bg-[#FBECEB] text-[#C83E37]'
                    : 'bg-[#F7F0E2] text-[#8E6528]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {timeLeft}d
              </span>
            )}
            <button
              type="button"
              onClick={resetToSetup}
              className="text-xs font-semibold text-[#6E675A] hover:text-[#18263A] px-2.5 py-1 rounded-lg border border-[#E5DEC9] cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </div>
        <div className="w-full h-2 rounded-full bg-[#ECE5D5] overflow-hidden">
          <div
            className="h-full bg-[#18263A] transition-all duration-300 rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F6F2EA] border border-[#E5DEC9] text-[#4C5564]">
              Bab {currentQuestion.bab} · {currentQuestion.groupLabel}
            </span>
            <span className="text-xs font-extrabold px-3 py-1 rounded-lg bg-[#C83E37] text-white">
              Ubah ke: {currentQuestion.formJp} ({currentQuestion.formLabel})
            </span>
          </div>

          <button
            type="button"
            onClick={() => speakJapanese(currentQuestion.baseKana, 0.92, true)}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#DDD5C3] text-xs font-bold text-[#18263A] hover:bg-[#F6F2EA] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#C83E37]" />
            Dengar
          </button>
        </div>

        <div className="text-center py-5">
          <div className="text-3xl sm:text-4xl font-extrabold text-[#18263A] tracking-wide">
            <FuriganaText text={currentQuestion.kanjiDisplay} showFurigana={showFurigana} />
          </div>
          <p className="text-sm font-medium text-[#6E675A] mt-2">
            Arti: <strong className="text-[#18263A]">{currentQuestion.meaning}</strong>
          </p>
        </div>

        {/* MCQ OR Typing */}
        {answerMode === 'mcq' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {currentQuestion.options.map((opt) => {
              const isChosen = selectedAnswer === opt;
              const isRight = opt === currentQuestion.correct;
              let btnStyle =
                'bg-white border-[#DDD5C3] text-[#18263A] hover:border-[#18263A] hover:bg-[#F9F6EE]';

              if (selectedAnswer !== null) {
                if (isRight) {
                  btnStyle = 'bg-[#EAF3EE] border-[#2F5B46] text-[#224737] ring-1 ring-[#2F5B46]';
                } else if (isChosen) {
                  btnStyle = 'bg-[#FBECEB] border-[#C83E37] text-[#9B2C26]';
                } else {
                  btnStyle = 'bg-white border-[#E5DEC9] text-[#8C8474] opacity-60';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={selectedAnswer !== null}
                  onClick={() => handleSubmitAnswer(opt)}
                  className={`p-4 rounded-xl border text-lg font-bold font-jp transition-all flex items-center justify-between cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {selectedAnswer !== null && isRight && (
                    <CheckCircle2 className="w-5 h-5 text-[#2F5B46] shrink-0" />
                  )}
                  {selectedAnswer !== null && isChosen && !isRight && (
                    <XCircle className="w-5 h-5 text-[#C83E37] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (selectedAnswer === null && typedInput.trim()) {
                handleSubmitAnswer(typedInput);
              }
            }}
            className="mt-4 max-w-md mx-auto flex gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              disabled={selectedAnswer !== null}
              value={typedInput}
              onChange={(e) => setTypedInput(e.target.value)}
              placeholder="Ketik jawaban dalam Hiragana (mis. たべて)..."
              className="flex-1 rounded-xl border border-[#DDD5C3] bg-white px-4 py-3 text-base font-jp font-semibold text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
            />
            <button
              type="submit"
              disabled={selectedAnswer !== null || !typedInput.trim()}
              className="px-5 py-3 rounded-xl bg-[#18263A] text-[#FCFBF7] text-sm font-bold disabled:opacity-40 cursor-pointer"
            >
              Cek
            </button>
          </form>
        )}

        {/* Instant Feedback */}
        {selectedAnswer !== null && (
          <div
            className={`mt-5 rounded-xl p-4 border ${
              isCorrect
                ? 'bg-[#EAF3EE] border-[#BFD8CA]'
                : 'bg-[#FBECEB] border-[#ECC1BE]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-[#2F5B46]" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#C83E37]" />
                )}
                <span
                  className={`text-sm font-extrabold ${
                    isCorrect ? 'text-[#224737]' : 'text-[#9B2C26]'
                  }`}
                >
                  {isCorrect
                    ? 'Tepat Sekali! (正解)'
                    : `Kurang Tepat — Jawaban benar: ${currentQuestion.correct}`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => speakJapanese(currentQuestion.correct, 0.9, true)}
                className="px-3 py-1 rounded-lg bg-white border border-[#DDD5C3] text-xs font-bold text-[#18263A] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#C83E37]" />
                Dengar ({currentQuestion.correct})
              </button>
            </div>

            <p className="text-xs text-[#4C5564] mt-2 leading-relaxed">
              <strong>Aturan {currentQuestion.formJp}:</strong> {currentQuestion.ruleHint}
            </p>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {currentIdx + 1 >= questions.length ? 'Lihat Hasil Akhir' : 'Soal Berikutnya'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
