import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  Turtle,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Clock,
  Layers,
  AlertTriangle,
  FlipHorizontal,
} from 'lucide-react';
import { ChapterRangeSelector } from './ChapterRangeSelector';
import { FlatKotobaItem, getFlatKotobaList } from '../data/kotobaExtractor';
import { SessionRecord, WeakWordEntry } from '../data/types';
import {
  formatSrsInterval,
  getSrsSummary,
  gradeSrsCard,
  loadSrsStore,
  previewGradeLabel,
  SrsCardState,
  SrsGrade,
} from '../services/srsStore';
import { fetchStoryAudio, speakJapaneseNeural } from '../services/api';

interface FlashcardSrsPanelProps {
  fromBab: number;
  toBab: number;
  onChangeBab: (from: number, to: number) => void;
  weakWords: WeakWordEntry[];
  onSaveSession: (record: Omit<SessionRecord, 'id' | 'timestamp'>) => void;
  onRecordWordAttempt: (params: {
    word: string;
    reading: string;
    meaning: string;
    bab: number;
    category: 'kotoba' | 'henkan' | 'partikel' | 'kanji';
    isCorrect: boolean;
  }) => void;
}

type DeckSource = 'due-smart' | 'chapter' | 'weak';
type FrontMode = 'jp-front' | 'id-front' | 'kanji-only';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const FlashcardSrsPanel: React.FC<FlashcardSrsPanelProps> = ({
  fromBab,
  toBab,
  onChangeBab,
  weakWords,
  onSaveSession,
  onRecordWordAttempt,
}) => {
  const allKotoba = useMemo(() => getFlatKotobaList(), []);
  const weakKotoba = useMemo(
    () => weakWords.filter((w) => w.category === 'kotoba'),
    [weakWords]
  );

  const [srsStore, setSrsStore] = useState<Record<string, SrsCardState>>(() => loadSrsStore());
  const [source, setSource] = useState<DeckSource>('due-smart');
  const [frontMode, setFrontMode] = useState<FrontMode>('jp-front');
  const [sessionSize, setSessionSize] = useState<number>(15);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const [voiceGender, setVoiceGender] = useState<'female' | 'male'>('female');

  // Active deck state
  const [queue, setQueue] = useState<FlatKotobaItem[]>([]);
  const [cursor, setCursor] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [finished, setFinished] = useState<boolean>(false);
  const [gradeCounts, setGradeCounts] = useState<Record<SrsGrade, number>>({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });

  const allStats = useMemo(
    () =>
      getSrsSummary(
        srsStore,
        allKotoba.map((k) => k.id)
      ),
    [srsStore, allKotoba]
  );

  const chapterPool = useMemo(
    () => allKotoba.filter((k) => k.bab >= fromBab && k.bab <= toBab),
    [allKotoba, fromBab, toBab]
  );

  const currentCard = queue[cursor];
  const isStudying = queue.length > 0 && !finished;

  const startSession = () => {
    const now = Date.now();
    let pool: FlatKotobaItem[] = [];

    if (source === 'weak') {
      pool = weakKotoba.map((w) => ({
        id: `weak::${w.word}`,
        kana: w.reading || w.word,
        kanji: w.word !== w.reading ? w.word : '',
        meaning: w.meaning,
        bab: w.bab,
        level: w.bab <= 25 ? 'N5' : 'N4',
      }));
    } else if (source === 'due-smart') {
      const dueAll = allKotoba.filter((k) => {
        const st = srsStore[k.id];
        return st && st.nextReviewAt <= now;
      });
      const newInRange = shuffle(chapterPool.filter((k) => !srsStore[k.id]));
      const fallbackInRange = shuffle(chapterPool);
      const merged = [...dueAll, ...newInRange, ...fallbackInRange];
      const seen = new Set<string>();
      pool = merged.filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
    } else {
      const dueInRange = chapterPool.filter((k) => {
        const st = srsStore[k.id];
        return st && st.nextReviewAt <= now;
      });
      const restInRange = shuffle(
        chapterPool.filter((k) => !dueInRange.some((d) => d.id === k.id))
      );
      pool = [...dueInRange, ...restInRange];
    }

    if (frontMode === 'kanji-only') {
      const kanjiOnly = pool.filter((k) => Boolean(k.kanji && k.kanji.trim()));
      if (kanjiOnly.length >= 4) pool = kanjiOnly;
    }

    const picked = pool.slice(0, Math.min(sessionSize, pool.length));
    if (picked.length === 0) return;

    setQueue(picked);
    setCursor(0);
    setIsFlipped(false);
    setFinished(false);
    setGradeCounts({ again: 0, hard: 0, good: 0, easy: 0 });
  };

  // Prefetch neural audio for current & next card + auto-speak on Japanese front
  useEffect(() => {
    if (!isStudying || !currentCard) return;
    const nextCard = queue[cursor + 1];
    if (nextCard) {
      fetchStoryAudio({ text: nextCard.kana, lang: 'ja', gender: voiceGender });
    }
    if (autoSpeak && frontMode === 'jp-front' && !isFlipped) {
      const t = window.setTimeout(() => {
        speakJapaneseNeural(currentCard.kana, 0.96, voiceGender);
      }, 240);
      return () => window.clearTimeout(t);
    }
  }, [isStudying, currentCard, cursor, queue, autoSpeak, frontMode, isFlipped, voiceGender]);

  // Speak Japanese on flip when front was Indonesian or Kanji-only
  useEffect(() => {
    if (!isStudying || !currentCard || !isFlipped || !autoSpeak) return;
    if (frontMode !== 'jp-front') {
      speakJapaneseNeural(currentCard.kana, 0.96, voiceGender);
    }
  }, [isStudying, currentCard, isFlipped, autoSpeak, frontMode, voiceGender]);

  const handleGrade = useCallback(
    (grade: SrsGrade) => {
      if (!currentCard || !isFlipped) return;

      const updatedStore = gradeSrsCard(currentCard.id, grade);
      setSrsStore(updatedStore);

      const nextCounts = {
        ...gradeCounts,
        [grade]: gradeCounts[grade] + 1,
      };
      setGradeCounts(nextCounts);

      onRecordWordAttempt({
        word: currentCard.kanji || currentCard.kana,
        reading: currentCard.kana,
        meaning: currentCard.meaning,
        bab: currentCard.bab,
        category: 'kotoba',
        isCorrect: grade !== 'again',
      });

      // If graded "Ulang", re-insert 2–3 cards ahead so learner masters it this session
      let nextQueue = queue;
      if (grade === 'again' && queue.length < sessionSize + 10) {
        const insertAt = Math.min(queue.length, cursor + 3);
        nextQueue = [
          ...queue.slice(0, insertAt),
          currentCard,
          ...queue.slice(insertAt),
        ];
        setQueue(nextQueue);
      }

      if (cursor + 1 >= nextQueue.length) {
        const totalGraded =
          nextCounts.again + nextCounts.hard + nextCounts.good + nextCounts.easy;
        const positive = nextCounts.good + nextCounts.easy + Math.round(nextCounts.hard * 0.6);
        const pct = totalGraded > 0 ? Math.min(100, Math.round((positive / totalGraded) * 100)) : 100;
        const srcLabel =
          source === 'weak'
            ? 'Kata Sulit'
            : source === 'due-smart'
            ? `Review SRS · Bab ${fromBab}–${toBab}`
            : `Bab ${fromBab}–${toBab}`;

        onSaveSession({
          type: 'flashcard',
          score: pct,
          subLabel: `Flashcard SRS · ${srcLabel}`,
          summary: `${totalGraded} review (Mudah ${nextCounts.easy}, Lumayan ${nextCounts.good}, Sulit ${nextCounts.hard}, Ulang ${nextCounts.again}).`,
        });
        setFinished(true);
      } else {
        setCursor((c) => c + 1);
        setIsFlipped(false);
      }
    },
    [
      currentCard,
      isFlipped,
      gradeCounts,
      queue,
      cursor,
      sessionSize,
      source,
      fromBab,
      toBab,
      onRecordWordAttempt,
      onSaveSession,
    ]
  );

  // Keyboard shortcuts: Space = Flip, 1/2/3/4 = Grade, R = Replay audio
  useEffect(() => {
    if (!isStudying || !currentCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === ' ') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key.toLowerCase() === 'r') {
        speakJapaneseNeural(currentCard.kana, 0.96, voiceGender);
      } else if (isFlipped) {
        if (e.key === '1') handleGrade('again');
        else if (e.key === '2') handleGrade('hard');
        else if (e.key === '3') handleGrade('good');
        else if (e.key === '4') handleGrade('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isStudying, currentCard, isFlipped, handleGrade, voiceGender]);

  const resetToSetup = () => {
    setQueue([]);
    setFinished(false);
    setIsFlipped(false);
  };

  // ==================== SETUP SCREEN ====================
  if (queue.length === 0) {
    return (
      <div className="space-y-5">
        {/* SRS Daily KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-[#FCFBF7] border border-[#E5DEC9] p-4">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#C83E37]">
              <span>Due Today</span>
              <Clock className="w-4 h-4" />
            </div>
            <p className="font-serif-jp text-2xl font-extrabold text-[#18263A] mt-1">
              {allStats.dueCount}
            </p>
            <p className="text-[10px] text-[#6E675A]">Kartu jatuh tempo hari ini</p>
          </div>

          <div className="rounded-2xl bg-[#FCFBF7] border border-[#E5DEC9] p-4">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#8E6528]">
              <span>Sedang Hafal</span>
              <Layers className="w-4 h-4" />
            </div>
            <p className="font-serif-jp text-2xl font-extrabold text-[#18263A] mt-1">
              {allStats.learningCount}
            </p>
            <p className="text-[10px] text-[#6E675A]">Interval 1–6 hari</p>
          </div>

          <div className="rounded-2xl bg-[#FCFBF7] border border-[#E5DEC9] p-4">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#2F5B46]">
              <span>Kuat (≥7 Hari)</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="font-serif-jp text-2xl font-extrabold text-[#2F5B46] mt-1">
              {allStats.masteredCount}
            </p>
            <p className="text-[10px] text-[#6E675A]">Memori jangka panjang</p>
          </div>

          <div className="rounded-2xl bg-[#FCFBF7] border border-[#E5DEC9] p-4">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#6E675A]">
              <span>Kartu Baru</span>
              <Sparkles className="w-4 h-4 text-[#D8A85B]" />
            </div>
            <p className="font-serif-jp text-2xl font-extrabold text-[#18263A] mt-1">
              {allStats.newCount}
            </p>
            <p className="text-[10px] text-[#6E675A]">Total {allKotoba.length} kosakata Minna</p>
          </div>
        </div>

        {/* Deck Source Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setSource('due-smart')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              source === 'due-smart'
                ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                : 'bg-[#FCFBF7] text-[#18263A] border-[#E5DEC9] hover:border-[#18263A]/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold">Smart SRS (Due + Baru)</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  source === 'due-smart'
                    ? 'bg-[#C83E37] text-white'
                    : 'bg-[#FBECEB] text-[#C83E37]'
                }`}
              >
                {allStats.dueCount} Due
              </span>
            </div>
            <p
              className={`text-xs mt-1 ${
                source === 'due-smart' ? 'text-[#B9C5D6]' : 'text-[#6E675A]'
              }`}
            >
              Prioritaskan kartu jatuh tempo hari ini, sisanya otomatis diisi kata baru Bab aktif.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSource('chapter')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              source === 'chapter'
                ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                : 'bg-[#FCFBF7] text-[#18263A] border-[#E5DEC9] hover:border-[#18263A]/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold">Fokus Rentang Bab</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  source === 'chapter'
                    ? 'bg-white/15 text-[#D8A85B]'
                    : 'bg-[#F7F0E2] text-[#8E6528]'
                }`}
              >
                {chapterPool.length} Kata
              </span>
            </div>
            <p
              className={`text-xs mt-1 ${
                source === 'chapter' ? 'text-[#B9C5D6]' : 'text-[#6E675A]'
              }`}
            >
              Latih flashcard khusus kosakata dari Bab {fromBab} sampai Bab {toBab}.
            </p>
          </button>

          <button
            type="button"
            disabled={weakKotoba.length === 0}
            onClick={() => setSource('weak')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
              source === 'weak'
                ? 'bg-[#C83E37] text-white border-[#C83E37]'
                : 'bg-[#FCFBF7] text-[#18263A] border-[#E5DEC9] hover:border-[#C83E37]/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Kata Sulit Saya
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  source === 'weak' ? 'bg-white/20 text-white' : 'bg-[#FBECEB] text-[#C83E37]'
                }`}
              >
                {weakKotoba.length} Kata
              </span>
            </div>
            <p
              className={`text-xs mt-1 ${
                source === 'weak' ? 'text-white/85' : 'text-[#6E675A]'
              }`}
            >
              {weakKotoba.length > 0
                ? 'Ulang khusus kosakata yang sering salah dengan jadwal SRS.'
                : 'Belum ada kata sulit tercatat.'}
            </p>
          </button>
        </div>

        {source !== 'weak' && (
          <ChapterRangeSelector fromBab={fromBab} toBab={toBab} onChange={onChangeBab} compact />
        )}

        {/* Settings Panel */}
        <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-2">
                Sisi Depan Kartu
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'jp-front' as FrontMode, label: 'Jepang → Arti' },
                  { id: 'id-front' as FrontMode, label: 'Arti → Jepang' },
                  { id: 'kanji-only' as FrontMode, label: 'Kanji Saja' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFrontMode(opt.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      frontMode === opt.id
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : 'bg-white text-[#414B59] border-[#E0D8C5]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-2">
                Jumlah Kartu per Sesi & Suara Neural
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {[10, 15, 25].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSessionSize(n)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      sessionSize === n
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : 'bg-white text-[#414B59] border-[#E0D8C5]'
                    }`}
                  >
                    {n} Kartu
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setVoiceGender((g) => (g === 'female' ? 'male' : 'female'))}
                  className="px-3 py-2 rounded-xl text-xs font-bold border bg-white border-[#E0D8C5] text-[#18263A] cursor-pointer"
                >
                  🎙️ {voiceGender === 'female' ? 'Nanami' : 'Keita'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECE5D5]">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4C5564] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => setAutoSpeak(e.target.checked)}
                className="rounded border-[#DDD5C3] text-[#18263A]"
              />
              Auto-putar suara Neural Jepang saat kartu muncul
            </label>

            <button
              type="button"
              onClick={startSession}
              className="px-6 py-3 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] font-bold text-sm inline-flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#D8A85B]" />
              Mulai Flashcard SRS ({sessionSize} Kartu)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== FINISHED SUMMARY ====================
  if (finished) {
    const total = gradeCounts.again + gradeCounts.hard + gradeCounts.good + gradeCounts.easy;
    return (
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF3EE] text-[#2F5B46] text-xs font-bold">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Sesi Flashcard SRS Selesai · Jadwal Review Tersimpan!
        </div>
        <h3 className="font-serif-jp text-2xl sm:text-3xl font-extrabold text-[#18263A]">
          Mantap! {total} Kartu Selesai Direview
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-lg mx-auto">
          <div className="p-3 rounded-xl bg-[#FBECEB] border border-[#ECC1BE]">
            <div className="text-lg font-extrabold text-[#C83E37]">{gradeCounts.again}</div>
            <div className="text-[11px] font-bold text-[#9B2C26]">Ulang</div>
          </div>
          <div className="p-3 rounded-xl bg-[#F7F0E2] border border-[#E6D5B4]">
            <div className="text-lg font-extrabold text-[#8E6528]">{gradeCounts.hard}</div>
            <div className="text-[11px] font-bold text-[#7A541C]">Sulit</div>
          </div>
          <div className="p-3 rounded-xl bg-[#EAF3EE] border border-[#BFD8CA]">
            <div className="text-lg font-extrabold text-[#2F5B46]">{gradeCounts.good}</div>
            <div className="text-[11px] font-bold text-[#224737]">Lumayan</div>
          </div>
          <div className="p-3 rounded-xl bg-[#E9EEF5] border border-[#C6D2E3]">
            <div className="text-lg font-extrabold text-[#18263A]">{gradeCounts.easy}</div>
            <div className="text-[11px] font-bold text-[#18263A]">Mudah</div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={startSession}
            className="px-5 py-2.5 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Lanjut Sesi Baru
          </button>
          <button
            type="button"
            onClick={resetToSetup}
            className="px-5 py-2.5 rounded-xl bg-white border border-[#DDD5C3] text-[#18263A] text-xs font-bold cursor-pointer"
          >
            Kembali ke Deck SRS
          </button>
        </div>
      </div>
    );
  }

  // ==================== ACTIVE 3D FLASHCARD ====================
  const cardState = srsStore[currentCard.id];
  const progressPct = Math.round(((cursor + (isFlipped ? 0.5 : 0)) / queue.length) * 100);

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* Progress Header */}
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-extrabold text-[#18263A]">
              Kartu {cursor + 1} / {queue.length}
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#EAF3EE] text-[#2F5B46]">
              Hafal: {gradeCounts.good + gradeCounts.easy}
            </span>
            {gradeCounts.again > 0 && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#FBECEB] text-[#C83E37]">
                Ulang: {gradeCounts.again}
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

      {/* 3D Flip Card */}
      <div className="flip-perspective">
        <div
          onClick={() => setIsFlipped((f) => !f)}
          className={`flip-card-inner min-h-[320px] cursor-pointer select-none ${
            isFlipped ? 'is-flipped' : ''
          }`}
        >
          {/* FRONT FACE */}
          <div className="flip-face absolute inset-0 bg-[#FCFBF7] rounded-3xl border-2 border-[#E5DEC9] shadow-md p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F6F2EA] border border-[#E5DEC9] text-[#4C5564]">
                Bab {currentCard.bab} · {currentCard.level}
              </span>
              <span
                className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                  !cardState
                    ? 'bg-[#E9EEF5] text-[#18263A]'
                    : cardState.nextReviewAt <= Date.now()
                    ? 'bg-[#FBECEB] text-[#C83E37]'
                    : 'bg-[#EAF3EE] text-[#2F5B46]'
                }`}
              >
                {!cardState
                  ? 'Kartu Baru'
                  : `Interval: ${formatSrsInterval(cardState.intervalDays)}`}
              </span>
            </div>

            <div className="text-center py-4 space-y-3">
              {frontMode === 'id-front' ? (
                <>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C8474]">
                    Apa bahasa Jepangnya?
                  </span>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#18263A]">
                    {currentCard.meaning}
                  </div>
                </>
              ) : frontMode === 'kanji-only' ? (
                <>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C8474]">
                    Tebak Bacaan & Artinya
                  </span>
                  <div className="text-4xl sm:text-5xl font-extrabold text-[#18263A] font-jp">
                    {currentCard.kanji || currentCard.kana}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-4xl sm:text-5xl font-extrabold text-[#18263A] font-jp">
                    {currentCard.kanji || currentCard.kana}
                  </div>
                  {currentCard.kanji && (
                    <div className="text-base font-bold text-[#C83E37] font-jp">
                      {currentCard.kana}
                    </div>
                  )}
                  <div className="flex justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakJapaneseNeural(currentCard.kana, 0.96, voiceGender);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-white border border-[#DDD5C3] text-xs font-bold text-[#18263A] hover:bg-[#F6F2EA] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#C83E37]" />
                      Dengar Neural
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakJapaneseNeural(currentCard.kana, 0.65, voiceGender);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#DDD5C3] text-xs font-bold text-[#5A544A] hover:bg-[#F6F2EA] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Turtle className="w-3.5 h-3.5" />
                      Lambat
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#8C8474]">
              <FlipHorizontal className="w-3.5 h-3.5" />
              Klik kartu atau tekan <kbd className="px-1.5 py-0.5 rounded bg-[#ECE5D5] text-[#18263A] font-bold">Spasi</kbd> untuk membalik
            </div>
          </div>

          {/* BACK FACE */}
          <div className="flip-face flip-face-back absolute inset-0 bg-[#FCFBF7] rounded-3xl border-2 border-[#18263A] shadow-lg p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#EAF3EE] text-[#2F5B46]">
                Jawaban · Bab {currentCard.bab}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakJapaneseNeural(currentCard.kana, 0.96, voiceGender);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#D8A85B]" />
                  Dengar (R)
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakJapaneseNeural(currentCard.kana, 0.65, voiceGender);
                  }}
                  className="p-1.5 rounded-xl bg-white border border-[#DDD5C3] text-[#5A544A] cursor-pointer"
                  title="Dengar lambat"
                >
                  <Turtle className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="text-center py-4 space-y-2">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#18263A] font-jp">
                {currentCard.kanji || currentCard.kana}
              </div>
              {currentCard.kanji && (
                <div className="text-lg font-bold text-[#C83E37] font-jp">{currentCard.kana}</div>
              )}
              <div className="inline-block mt-2 px-4 py-1.5 rounded-2xl bg-[#EAF3EE] border border-[#BFD8CA] text-base sm:text-lg font-extrabold text-[#224737]">
                {currentCard.meaning}
              </div>
            </div>

            <div className="text-center text-[11px] font-semibold text-[#6E675A]">
              Seberapa ingat kamu dengan kata ini? Pilih penilaian di bawah:
            </div>
          </div>
        </div>
      </div>

      {/* 4 Anki Rating Buttons (shown after flip) */}
      {isFlipped ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 animate-story-slide">
          {(
            [
              {
                grade: 'again' as SrsGrade,
                keyNum: '1',
                label: 'Ulang',
                cls: 'bg-[#FBECEB] border-[#C83E37] text-[#9B2C26] hover:bg-[#C83E37] hover:text-white',
              },
              {
                grade: 'hard' as SrsGrade,
                keyNum: '2',
                label: 'Sulit',
                cls: 'bg-[#F7F0E2] border-[#B6863E] text-[#7A541C] hover:bg-[#B6863E] hover:text-white',
              },
              {
                grade: 'good' as SrsGrade,
                keyNum: '3',
                label: 'Lumayan',
                cls: 'bg-[#EAF3EE] border-[#2F5B46] text-[#224737] hover:bg-[#2F5B46] hover:text-white',
              },
              {
                grade: 'easy' as SrsGrade,
                keyNum: '4',
                label: 'Mudah',
                cls: 'bg-[#E9EEF5] border-[#18263A] text-[#18263A] hover:bg-[#18263A] hover:text-white',
              },
            ] as const
          ).map((btn) => (
            <button
              key={btn.grade}
              type="button"
              onClick={() => handleGrade(btn.grade)}
              className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer ${btn.cls}`}
            >
              <div className="text-xs font-extrabold flex items-center justify-center gap-1">
                <span className="opacity-65">[{btn.keyNum}]</span> {btn.label}
              </div>
              <div className="text-[11px] font-bold opacity-85 mt-0.5">
                {previewGradeLabel(cardState, currentCard.id, btn.grade)}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setIsFlipped(true)}
            className="px-8 py-3 rounded-2xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] text-sm font-extrabold shadow-sm cursor-pointer"
          >
            Lihat Jawaban (Spasi)
          </button>
        </div>
      )}
    </div>
  );
};
