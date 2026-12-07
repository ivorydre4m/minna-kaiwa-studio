import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Volume2,
  CheckCircle2,
  XCircle,
  Undo2,
  Eraser,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  RotateCcw,
  ArrowRight,
  PenTool,
  HelpCircle,
  Flame,
} from 'lucide-react';
import { KANJI_BANK, KANJI_CATEGORIES, KanjiCategory, KanjiEntry } from '../data/kanjiBank';
import { SessionRecord } from '../data/types';
import { speakJapaneseNeural } from '../services/api';

interface KanjiStudioPanelProps {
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

type InnerMode = 'studio' | 'quiz';
type QuizMode = 'kanji-to-meaning' | 'kanji-to-reading' | 'meaning-to-kanji';

interface StrokePoint {
  x: number;
  y: number;
}

interface KanjiQuestion {
  entry: KanjiEntry;
  mode: QuizMode;
  correctValue: string;
  options: { label: string; sub?: string; value: string }[];
}

const PRACTICED_KEY = 'minnakaiwa_kanji_practiced';

function loadPracticedKanji(): string[] {
  try {
    const raw = localStorage.getItem(PRACTICED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function primaryReading(entry: KanjiEntry): string {
  if (entry.kunyomi && entry.kunyomi !== '—') return entry.kunyomi;
  return entry.onyomi;
}

export const KanjiStudioPanel: React.FC<KanjiStudioPanelProps> = ({
  onSaveSession,
  onRecordWordAttempt,
}) => {
  const [innerMode, setInnerMode] = useState<InnerMode>('studio');

  // ==================== BANK & WRITING CANVAS STATE ====================
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'N5' | 'N4'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | KanjiCategory>('ALL');
  const [search, setSearch] = useState('');
  const [selectedChar, setSelectedChar] = useState<string>(KANJI_BANK[0].char);
  const [practiced, setPracticed] = useState<string[]>(() => loadPracticedKanji());
  const [showGhostGuide, setShowGhostGuide] = useState<boolean>(true);
  const [strokes, setStrokes] = useState<StrokePoint[][]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const currentStrokeRef = useRef<StrokePoint[]>([]);

  const filteredKanji = useMemo(() => {
    const q = search.trim().toLowerCase();
    return KANJI_BANK.filter((k) => {
      if (levelFilter !== 'ALL' && k.level !== levelFilter) return false;
      if (categoryFilter !== 'ALL' && k.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        k.char.includes(q) ||
        k.meaning.toLowerCase().includes(q) ||
        k.onyomi.toLowerCase().includes(q) ||
        k.kunyomi.toLowerCase().includes(q) ||
        `bab ${k.bab}`.includes(q) ||
        k.examples.some(
          (ex) =>
            ex.word.includes(q) ||
            ex.reading.includes(q) ||
            ex.meaning.toLowerCase().includes(q)
        )
      );
    });
  }, [levelFilter, categoryFilter, search]);

  const activeKanji =
    filteredKanji.find((k) => k.char === selectedChar) || filteredKanji[0] || KANJI_BANK[0];
  const activeIdx = filteredKanji.findIndex((k) => k.char === activeKanji.char);

  const togglePracticed = (char: string) => {
    setPracticed((prev) => {
      const next = prev.includes(char) ? prev.filter((c) => c !== char) : [...prev, char];
      localStorage.setItem(PRACTICED_KEY, JSON.stringify(next));
      return next;
    });
  };

  // Clear strokes when changing Kanji
  useEffect(() => {
    setStrokes([]);
  }, [activeKanji.char]);

  // Redraw canvas whenever strokes, activeKanji, or ghost guide changes
  const redrawCanvas = (allStrokes: StrokePoint[][], liveStroke?: StrokePoint[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 260;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = document.documentElement.classList.contains('dark');
    ctx.clearRect(0, 0, size, size);

    // Background paper
    ctx.fillStyle = isDark ? '#141D2B' : '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    // Traditional Genkouyoushi 4-quadrant dashed guide
    ctx.save();
    ctx.strokeStyle = isDark ? 'rgba(216, 168, 91, 0.22)' : 'rgba(200, 62, 55, 0.22)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();
    ctx.restore();

    // Ghost Kanji tracing watermark
    if (showGhostGuide) {
      ctx.save();
      ctx.fillStyle = isDark ? 'rgba(243, 239, 230, 0.14)' : 'rgba(24, 38, 58, 0.12)';
      ctx.font = '700 186px "Shippori Mincho", "Noto Sans JP", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activeKanji.char, size / 2, size / 2 + 8);
      ctx.restore();
    }

    // Draw brush ink strokes
    const drawList = liveStroke && liveStroke.length > 0 ? [...allStrokes, liveStroke] : allStrokes;
    ctx.save();
    ctx.strokeStyle = isDark ? '#F3EFE6' : '#18263A';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const path of drawList) {
      if (path.length === 0) continue;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      if (path.length === 1) {
        ctx.lineTo(path[0].x + 0.5, path[0].y + 0.5);
      } else {
        for (let i = 1; i < path.length; i++) {
          ctx.lineTo(path[i].x, path[i].y);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  useEffect(() => {
    if (innerMode === 'studio') {
      redrawCanvas(strokes);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes, activeKanji.char, showGhostGuide, innerMode]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = 260 / rect.width;
    const scaleY = 260 / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPointerPos(e);
    currentStrokeRef.current = [pt];
    redrawCanvas(strokes, currentStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const pt = getPointerPos(e);
    currentStrokeRef.current.push(pt);
    redrawCanvas(strokes, currentStrokeRef.current);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (currentStrokeRef.current.length > 0) {
      const finishedStroke = [...currentStrokeRef.current];
      currentStrokeRef.current = [];
      setStrokes((prev) => [...prev, finishedStroke]);
    }
  };

  // ==================== KANJI QUIZ STATE ====================
  const [quizLevel, setQuizLevel] = useState<'ALL' | 'N5' | 'N4'>('ALL');
  const [quizMode, setQuizMode] = useState<QuizMode>('kanji-to-meaning');
  const [quizCount, setQuizCount] = useState<number>(10);
  const [quizQuestions, setQuizQuestions] = useState<KanjiQuestion[]>([]);
  const [qIdx, setQIdx] = useState<number>(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [quizStreak, setQuizStreak] = useState<number>(0);
  const [quizBestStreak, setQuizBestStreak] = useState<number>(0);
  const [quizCorrect, setQuizCorrect] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  const quizPool = useMemo(
    () => (quizLevel === 'ALL' ? KANJI_BANK : KANJI_BANK.filter((k) => k.level === quizLevel)),
    [quizLevel]
  );

  const startKanjiQuiz = () => {
    const picked = shuffle(quizPool).slice(0, Math.min(quizCount, quizPool.length));
    const built: KanjiQuestion[] = picked.map((entry) => {
      const getVal = (k: KanjiEntry) => {
        if (quizMode === 'kanji-to-meaning') return k.meaning;
        if (quizMode === 'kanji-to-reading') return primaryReading(k);
        return k.char;
      };
      const correctVal = getVal(entry);
      const used = new Set<string>([correctVal]);
      const distractors: KanjiEntry[] = [];
      for (const cand of shuffle(KANJI_BANK)) {
        if (distractors.length >= 3) break;
        const val = getVal(cand);
        if (!used.has(val) && cand.char !== entry.char) {
          used.add(val);
          distractors.push(cand);
        }
      }
      const options = shuffle([entry, ...distractors]).map((opt) => {
        if (quizMode === 'kanji-to-meaning') return { label: opt.meaning, value: opt.meaning };
        if (quizMode === 'kanji-to-reading') {
          return { label: primaryReading(opt), sub: opt.onyomi, value: primaryReading(opt) };
        }
        return { label: opt.char, value: opt.char };
      });
      return { entry, mode: quizMode, correctValue: correctVal, options };
    });

    setQuizQuestions(built);
    setQIdx(0);
    setSelectedOpt(null);
    setQuizStreak(0);
    setQuizBestStreak(0);
    setQuizCorrect(0);
    setQuizFinished(false);
  };

  const activeQ = quizQuestions[qIdx];

  const handleChooseQuiz = (val: string) => {
    if (!activeQ || selectedOpt !== null) return;
    const ok = val === activeQ.correctValue;
    setSelectedOpt(val);
    if (ok) {
      setQuizCorrect((c) => c + 1);
      setQuizStreak((s) => {
        const next = s + 1;
        setQuizBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setQuizStreak(0);
    }

    onRecordWordAttempt({
      word: activeQ.entry.char,
      reading: primaryReading(activeQ.entry),
      meaning: activeQ.entry.meaning,
      bab: activeQ.entry.bab,
      category: 'kanji',
      isCorrect: ok,
    });
  };

  const handleNextQuiz = () => {
    if (qIdx + 1 >= quizQuestions.length) {
      const pct = Math.round((quizCorrect / quizQuestions.length) * 100);
      const modeLbl =
        quizMode === 'kanji-to-meaning'
          ? 'Kanji→Arti'
          : quizMode === 'kanji-to-reading'
          ? 'Kanji→Bacaan'
          : 'Arti→Kanji';
      onSaveSession({
        type: 'kanji',
        score: pct,
        subLabel: `Kuis Kanji ${quizLevel === 'ALL' ? 'N5–N4' : quizLevel} · ${modeLbl}`,
        summary: `Benar ${quizCorrect}/${quizQuestions.length} Kanji · Best Streak ${quizBestStreak}x.`,
      });
      setQuizFinished(true);
    } else {
      setQIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const isPracticedActive = practiced.includes(activeKanji.char);

  return (
    <div className="space-y-5">
      {/* Mode Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-[#ECE5D5] p-1 rounded-xl gap-0.5">
          <button
            type="button"
            onClick={() => setInnerMode('studio')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              innerMode === 'studio'
                ? 'bg-[#18263A] text-[#FCFBF7]'
                : 'text-[#5A544A] hover:text-[#18263A]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            Bank Kanji & Papan Tulis ({KANJI_BANK.length})
          </button>
          <button
            type="button"
            onClick={() => setInnerMode('quiz')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              innerMode === 'quiz'
                ? 'bg-[#18263A] text-[#FCFBF7]'
                : 'text-[#5A544A] hover:text-[#18263A]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Kuis Bacaan & Arti Kanji
          </button>
        </div>

        <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-[#EAF3EE] border border-[#BFD8CA] text-[#2F5B46]">
          Sudah Latih: {practiced.length} / {KANJI_BANK.length} Kanji
        </span>
      </div>

      {/* ==================== MODE 1: BANK KANJI & WRITING STUDIO ==================== */}
      {innerMode === 'studio' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 5 Cols: Filterable Kanji Grid */}
          <div className="lg:col-span-5 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] overflow-hidden">
            <div className="p-3.5 bg-[#F9F6EE] border-b border-[#ECE5D5] space-y-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7E7668] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari Kanji, arti, onyomi, kunyomi, bab..."
                  className="w-full rounded-xl border border-[#DDD5C3] bg-white pl-8 pr-3 py-2 text-xs text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
                />
              </div>

              <div className="flex gap-1.5">
                {(['ALL', 'N5', 'N4'] as const).map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setLevelFilter(lv)}
                    className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      levelFilter === lv
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : 'bg-white text-[#5A544A] border-[#E0D8C5]'
                    }`}
                  >
                    {lv === 'ALL' ? `Semua (${KANJI_BANK.length})` : lv}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('ALL')}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold border cursor-pointer ${
                    categoryFilter === 'ALL'
                      ? 'bg-[#C83E37] text-white border-[#C83E37]'
                      : 'bg-white text-[#5A544A] border-[#E0D8C5]'
                  }`}
                >
                  Semua Topik
                </button>
                {KANJI_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold border cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-[#C83E37] text-white border-[#C83E37]'
                        : 'bg-white text-[#5A544A] border-[#E0D8C5]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 max-h-[540px] overflow-y-auto grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 gap-2">
              {filteredKanji.map((k) => {
                const isSelected = activeKanji.char === k.char;
                const isDone = practiced.includes(k.char);
                return (
                  <button
                    key={k.char}
                    type="button"
                    onClick={() => setSelectedChar(k.char)}
                    className={`relative p-2 rounded-xl border text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A] shadow-sm'
                        : 'bg-white text-[#18263A] border-[#E5DEC9] hover:border-[#18263A]/40 hover:bg-[#F9F6EE]'
                    }`}
                  >
                    {isDone && (
                      <span
                        className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#3A6B54]"
                        title="Sudah dilatih"
                      />
                    )}
                    <div className="font-serif-jp text-2xl font-extrabold leading-tight">
                      {k.char}
                    </div>
                    <div
                      className={`text-[10px] font-semibold truncate mt-0.5 ${
                        isSelected ? 'text-[#D8A85B]' : 'text-[#6E675A]'
                      }`}
                    >
                      {k.meaning.split('/')[0].trim()}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 7 Cols: Kanji Study Details + Interactive Writing Canvas */}
          <div className="lg:col-span-7 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-5">
            {/* Top Kanji Info Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#ECE5D5]">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-[#18263A] text-[#FCFBF7] font-serif-jp text-5xl font-extrabold flex items-center justify-center shadow-md shrink-0">
                  {activeKanji.char}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-[#C83E37] text-white">
                      JLPT {activeKanji.level}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F7F0E2] text-[#8E6528]">
                      Bab {activeKanji.bab} · {activeKanji.strokes} Goresan
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F6F2EA] text-[#5A544A]">
                      {activeKanji.category}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#18263A]">{activeKanji.meaning}</h3>
                  <div className="flex flex-wrap gap-2 mt-1.5 text-xs font-jp">
                    <span className="px-2 py-0.5 rounded bg-[#E9EEF5] text-[#18263A] font-bold">
                      On: {activeKanji.onyomi}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#FBECEB] text-[#9B2C26] font-bold">
                      Kun: {activeKanji.kunyomi}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => togglePracticed(activeKanji.char)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                  isPracticedActive
                    ? 'bg-[#EAF3EE] border-[#2F5B46] text-[#224737]'
                    : 'bg-white border-[#DDD5C3] text-[#5A544A] hover:border-[#18263A]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isPracticedActive ? 'Sudah Dilatih ✓' : 'Tandai Sudah Latih'}
              </button>
            </div>

            {/* Mnemonic Tip */}
            <div className="rounded-xl bg-[#F7F0E2] border border-[#E6D5B4] px-3.5 py-2.5 text-xs text-[#7A541C]">
              <strong>💡 Tips Ingat Visual:</strong> {activeKanji.mnemonic}
            </div>

            {/* Two Columns: Writing Canvas + Example Words */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              {/* Interactive Writing Canvas */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#18263A]">
                    ✍️ Papan Latihan Tulis
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                      strokes.length === activeKanji.strokes
                        ? 'bg-[#EAF3EE] text-[#2F5B46]'
                        : 'bg-[#F6F2EA] text-[#6E675A]'
                    }`}
                  >
                    Goresan: {strokes.length} / {activeKanji.strokes}
                  </span>
                </div>

                <div className="relative w-[260px] h-[260px] mx-auto rounded-2xl overflow-hidden border-2 border-[#18263A]/35 shadow-inner touch-none">
                  <canvas
                    ref={canvasRef}
                    style={{ width: 260, height: 260, touchAction: 'none' }}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                    className="block cursor-crosshair"
                  />
                </div>

                <div className="flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowGhostGuide((g) => !g)}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#DDD5C3] text-[11px] font-bold text-[#18263A] inline-flex items-center gap-1 cursor-pointer"
                  >
                    {showGhostGuide ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showGhostGuide ? 'Sembunyi Bayangan' : 'Tampil Bayangan'}
                  </button>
                  <button
                    type="button"
                    disabled={strokes.length === 0}
                    onClick={() => setStrokes((s) => s.slice(0, -1))}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#DDD5C3] text-[11px] font-bold text-[#5A544A] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    Undo
                  </button>
                  <button
                    type="button"
                    disabled={strokes.length === 0}
                    onClick={() => setStrokes([])}
                    className="px-2.5 py-1.5 rounded-lg bg-[#FBECEB] border border-[#ECC1BE] text-[11px] font-bold text-[#C83E37] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                </div>
              </div>

              {/* Example Words with Neural Audio */}
              <div className="space-y-3">
                <span className="block text-xs font-extrabold text-[#18263A]">
                  📖 Contoh Kosakata (Suara Neural)
                </span>
                <div className="space-y-2">
                  {activeKanji.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-white border border-[#E5DEC9] flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-base font-extrabold text-[#18263A] font-jp">
                          {ex.word}
                        </div>
                        <div className="text-xs font-bold text-[#C83E37] font-jp">{ex.reading}</div>
                        <div className="text-xs text-[#5A544A] mt-0.5">{ex.meaning}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakJapaneseNeural(ex.word, 0.92, 'female')}
                        className="p-2 rounded-xl bg-[#F6F2EA] hover:bg-[#EFE9DC] text-[#18263A] hover:text-[#C83E37] cursor-pointer shrink-0"
                        title="Dengar pelafalan Neural"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Prev / Next Kanji Navigation */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#ECE5D5]">
                  <button
                    type="button"
                    disabled={activeIdx <= 0}
                    onClick={() => activeIdx > 0 && setSelectedChar(filteredKanji[activeIdx - 1].char)}
                    className="px-3 py-2 rounded-xl bg-white border border-[#DDD5C3] text-xs font-bold text-[#18263A] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    disabled={activeIdx < 0 || activeIdx + 1 >= filteredKanji.length}
                    onClick={() =>
                      activeIdx >= 0 &&
                      activeIdx + 1 < filteredKanji.length &&
                      setSelectedChar(filteredKanji[activeIdx + 1].char)
                    }
                    className="px-3 py-2 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    Kanji Berikutnya
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== MODE 2: KANJI QUIZ (0-KUOTA) ==================== */
        <div>
          {quizQuestions.length === 0 ? (
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6 space-y-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C83E37]">
                  Kuis Kanji N5–N4 (漢字クイズ · 0-Kuota)
                </span>
                <h3 className="text-lg font-extrabold text-[#18263A] mt-0.5">
                  Uji Ingatan Arti, Bacaan, & Bentuk Kanji
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'kanji-to-meaning' as QuizMode, title: 'Kanji → Arti', sub: 'Lihat kanji, pilih arti Indonesia' },
                  { id: 'kanji-to-reading' as QuizMode, title: 'Kanji → Bacaan', sub: 'Tebak Kunyomi / Onyomi tepat' },
                  { id: 'meaning-to-kanji' as QuizMode, title: 'Arti → Pilih Kanji', sub: 'Cari huruf Kanji yang cocok' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setQuizMode(m.id)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                      quizMode === m.id
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : 'bg-white text-[#18263A] border-[#E0D8C5]'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{m.title}</div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        quizMode === m.id ? 'text-[#D8A85B]' : 'text-[#6E675A]'
                      }`}
                    >
                      {m.sub}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#ECE5D5]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#6E675A]">Level:</span>
                  {(['ALL', 'N5', 'N4'] as const).map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setQuizLevel(lv)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        quizLevel === lv
                          ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                          : 'bg-white text-[#414B59] border-[#E0D8C5]'
                      }`}
                    >
                      {lv === 'ALL' ? 'N5–N4' : lv}
                    </button>
                  ))}

                  <span className="text-xs font-bold text-[#6E675A] ml-2">Soal:</span>
                  {[10, 15, 20].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setQuizCount(n)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        quizCount === n
                          ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                          : 'bg-white text-[#414B59] border-[#E0D8C5]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={startKanjiQuiz}
                  className="px-6 py-3 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] font-bold text-sm inline-flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#D8A85B]" />
                  Mulai Kuis Kanji ({Math.min(quizCount, quizPool.length)} Soal)
                </button>
              </div>
            </div>
          ) : quizFinished ? (
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6 text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF3EE] text-[#2F5B46] text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Kuis Kanji Selesai · 0 Kuota API
              </div>
              <div className="text-5xl font-extrabold text-[#18263A] font-serif-jp">
                {Math.round((quizCorrect / quizQuestions.length) * 100)}
                <span className="text-2xl text-[#C83E37] ml-1">点</span>
              </div>
              <p className="text-sm text-[#5A544A]">
                Benar <strong className="text-[#18263A]">{quizCorrect}</strong> /{' '}
                {quizQuestions.length} Kanji · Best Streak{' '}
                <strong className="text-[#C83E37]">{quizBestStreak}x</strong>
              </p>
              <div className="flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={startKanjiQuiz}
                  className="px-5 py-2.5 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Ulangi Kuis
                </button>
                <button
                  type="button"
                  onClick={() => setQuizQuestions([])}
                  className="px-5 py-2.5 rounded-xl bg-white border border-[#DDD5C3] text-[#18263A] text-xs font-bold cursor-pointer"
                >
                  Ubah Pengaturan
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Quiz Progress */}
              <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-extrabold text-[#18263A]">
                    Kanji {qIdx + 1} / {quizQuestions.length}
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#EAF3EE] text-[#2F5B46]">
                    Benar: {quizCorrect}
                  </span>
                  {quizStreak >= 2 && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#FBECEB] text-[#C83E37] inline-flex items-center gap-1">
                      <Flame className="w-3 h-3" /> {quizStreak}x
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setQuizQuestions([])}
                  className="text-xs font-semibold text-[#6E675A] px-2.5 py-1 rounded-lg border border-[#E5DEC9] cursor-pointer"
                >
                  Keluar
                </button>
              </div>

              {/* Quiz Card */}
              <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6">
                <div className="text-center py-4">
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F6F2EA] border border-[#E5DEC9] text-[#5A544A]">
                    JLPT {activeQ.entry.level} · Bab {activeQ.entry.bab}
                  </span>
                  {activeQ.mode === 'meaning-to-kanji' ? (
                    <div className="text-3xl font-extrabold text-[#18263A] mt-4">
                      {activeQ.entry.meaning}
                    </div>
                  ) : (
                    <div className="font-serif-jp text-7xl font-extrabold text-[#18263A] mt-3">
                      {activeQ.entry.char}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">
                  {activeQ.options.map((opt) => {
                    const isChosen = selectedOpt === opt.value;
                    const isRight = opt.value === activeQ.correctValue;
                    let cls =
                      'bg-white border-[#DDD5C3] text-[#18263A] hover:border-[#18263A] hover:bg-[#F9F6EE]';
                    if (selectedOpt !== null) {
                      if (isRight)
                        cls = 'bg-[#EAF3EE] border-[#2F5B46] text-[#224737] ring-1 ring-[#2F5B46]';
                      else if (isChosen) cls = 'bg-[#FBECEB] border-[#C83E37] text-[#9B2C26]';
                      else cls = 'bg-white border-[#E5DEC9] text-[#8C8474] opacity-55';
                    }

                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={selectedOpt !== null}
                        onClick={() => handleChooseQuiz(opt.value)}
                        className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <div className={activeQ.mode === 'meaning-to-kanji' ? 'mx-auto' : 'text-left'}>
                          <div
                            className={
                              activeQ.mode === 'meaning-to-kanji'
                                ? 'font-serif-jp text-4xl font-extrabold'
                                : 'text-base font-bold font-jp'
                            }
                          >
                            {opt.label}
                          </div>
                          {opt.sub && <div className="text-[11px] text-[#6E675A]">On: {opt.sub}</div>}
                        </div>
                        {selectedOpt !== null && isRight && (
                          <CheckCircle2 className="w-5 h-5 text-[#2F5B46] shrink-0" />
                        )}
                        {selectedOpt !== null && isChosen && !isRight && (
                          <XCircle className="w-5 h-5 text-[#C83E37] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOpt !== null && (
                  <div className="mt-5 p-4 rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-bold text-[#18263A]">
                        <span className="font-serif-jp text-lg mr-2">{activeQ.entry.char}</span>
                        {activeQ.entry.meaning} · On: {activeQ.entry.onyomi} · Kun:{' '}
                        {activeQ.entry.kunyomi}
                      </div>
                      {activeQ.entry.examples[0] && (
                        <button
                          type="button"
                          onClick={() =>
                            speakJapaneseNeural(activeQ.entry.examples[0].word, 0.92, 'female')
                          }
                          className="px-3 py-1 rounded-lg bg-white border border-[#DDD5C3] text-xs font-bold text-[#18263A] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[#C83E37]" />
                          {activeQ.entry.examples[0].word} ({activeQ.entry.examples[0].reading})
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#5A544A]">💡 {activeQ.entry.mnemonic}</p>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleNextQuiz}
                        className="px-5 py-2 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {qIdx + 1 >= quizQuestions.length ? 'Lihat Hasil Akhir' : 'Kanji Berikutnya'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
