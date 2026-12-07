import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Volume2,
  Turtle,
  CheckCircle2,
  XCircle,
  Undo2,
  Eraser,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  RotateCcw,
  ArrowRight,
  PenTool,
  HelpCircle,
  Flame,
  Play,
  Square,
  ListOrdered,
  Target,
  EyeOff,
  Lightbulb,
  BookOpen,
} from 'lucide-react';
import { KANJI_CATEGORIES, KanjiCategory } from '../data/kanjiBank';
import { KANJI_613_LIST, Kanji613Item } from '../data/kanji613Data';
import {
  getKanjiProfileByChar,
  getUnifiedKanjiDirectory,
  loadKanjiStrokeMap,
  ParsedStrokeGuide,
  parseStrokeGuide,
  UnifiedKanjiProfile,
} from '../data/kanjiStrokeHelper';
import { SessionRecord } from '../data/types';
import { speakJapaneseNeural } from '../services/api';
import { playStorySfx } from '../services/storySfx';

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

type InnerMode = 'db613' | 'chars' | 'quiz';
type GuideMode = 'guided' | 'all-numbers' | 'memory';
type QuizMode = 'kanji-to-reading' | 'kanji-to-meaning' | 'meaning-to-kanji';

interface StrokePoint {
  x: number;
  y: number;
}

interface Kanji613Question {
  item: Kanji613Item;
  mode: QuizMode;
  correctValue: string;
  options: { label: string; sub?: string; value: string }[];
}

const PRACTICED_KEY = 'minnakaiwa_kanji_practiced';
const RANGES_613 = [
  { id: 'all', label: 'Semua (613)', from: 1, to: 613 },
  { id: '1-100', label: '#1–100', from: 1, to: 100 },
  { id: '101-200', label: '#101–200', from: 101, to: 200 },
  { id: '201-300', label: '#201–300', from: 201, to: 300 },
  { id: '301-400', label: '#301–400', from: 301, to: 400 },
  { id: '401-500', label: '#401–500', from: 401, to: 500 },
  { id: '501-613', label: '#501–613', from: 501, to: 613 },
];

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

function cleanSpeechWord(kanjiWord: string): string {
  return kanjiWord
    .replace(/（[^）]*）/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/[～~]/g, '')
    .trim();
}

export const KanjiStudioPanel: React.FC<KanjiStudioPanelProps> = ({
  onSaveSession,
  onRecordWordAttempt,
}) => {
  const allProfiles = useMemo(() => getUnifiedKanjiDirectory(), []);

  const [innerMode, setInnerMode] = useState<InnerMode>('db613');
  const [strokeMap, setStrokeMap] = useState<Record<string, string[]>>({});
  const [practiced, setPracticed] = useState<string[]>(() => loadPracticedKanji());

  // 613 List state
  const [range613Id, setRange613Id] = useState<string>('1-100');
  const [search613, setSearch613] = useState<string>('');
  const [selected613Id, setSelected613Id] = useState<number>(1);

  // 491 Character Directory state
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'N5' | 'N4'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | KanjiCategory | 'JFT 613'>('ALL');
  const [charSearch, setCharSearch] = useState<string>('');

  // Active character in the Step-by-Step Writing Studio
  const [selectedChar, setSelectedChar] = useState<string>('魚');
  const [guideMode, setGuideMode] = useState<GuideMode>('guided');
  const [userStrokes, setUserStrokes] = useState<StrokePoint[][]>([]);
  const [demoPlaying, setDemoPlaying] = useState<boolean>(false);
  const [demoUpTo, setDemoUpTo] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const liveStrokeRef = useRef<StrokePoint[]>([]);

  // Lazy load official KanjiVG stroke map (491/491 characters) once
  useEffect(() => {
    let alive = true;
    loadKanjiStrokeMap().then((map) => {
      if (alive) setStrokeMap(map);
    });
    return () => {
      alive = false;
    };
  }, []);

  const markPracticed = (char: string, forceTrue = false) => {
    setPracticed((prev) => {
      if (forceTrue && prev.includes(char)) return prev;
      const next = prev.includes(char) ? prev.filter((c) => c !== char) : [...prev, char];
      localStorage.setItem(PRACTICED_KEY, JSON.stringify(next));
      return next;
    });
  };

  // Filtered 613 entries
  const filtered613 = useMemo(() => {
    const r = RANGES_613.find((x) => x.id === range613Id) || RANGES_613[0];
    const q = search613.trim().toLowerCase();
    return KANJI_613_LIST.filter((item) => {
      if (!q && (item.id < r.from || item.id > r.to)) return false;
      if (!q) return true;
      return (
        String(item.id) === q ||
        `#${item.id}` === q ||
        item.kanji.toLowerCase().includes(q) ||
        item.reading.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q)
      );
    });
  }, [range613Id, search613]);

  const active613Item = useMemo(
    () =>
      filtered613.find((i) => i.id === selected613Id) ||
      KANJI_613_LIST.find((i) => i.id === selected613Id) ||
      KANJI_613_LIST[0],
    [filtered613, selected613Id]
  );

  // Filtered 491 single Kanji characters
  const filteredChars = useMemo(() => {
    const q = charSearch.trim().toLowerCase();
    return allProfiles.filter((k) => {
      if (levelFilter !== 'ALL' && k.level !== levelFilter) return false;
      if (categoryFilter !== 'ALL' && k.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        k.char.includes(q) ||
        k.meaning.toLowerCase().includes(q) ||
        k.onyomi.toLowerCase().includes(q) ||
        k.kunyomi.toLowerCase().includes(q) ||
        k.mnemonic.toLowerCase().includes(q) ||
        k.examples.some(
          (ex) =>
            ex.word.includes(q) ||
            ex.reading.includes(q) ||
            ex.meaning.toLowerCase().includes(q)
        )
      );
    });
  }, [allProfiles, levelFilter, categoryFilter, charSearch]);

  const activeProfile: UnifiedKanjiProfile = useMemo(() => {
    return (
      getKanjiProfileByChar(selectedChar) ||
      allProfiles[0]
    );
  }, [selectedChar, allProfiles]);

  // Parsed step-by-step KanjiVG stroke guides for the active character
  const strokeGuides: ParsedStrokeGuide[] = useMemo(() => {
    const rawPaths = strokeMap[activeProfile.char] || [];
    return rawPaths.map((d, idx) => parseStrokeGuide(d, idx + 1));
  }, [strokeMap, activeProfile.char]);

  const totalStrokes = strokeGuides.length || activeProfile.strokes || 1;
  const activeStepIdx = Math.min(userStrokes.length, strokeGuides.length - 1);
  const isCompletedAllStrokes =
    strokeGuides.length > 0 && userStrokes.length >= strokeGuides.length;
  const currentGuide = strokeGuides[activeStepIdx];

  // When selecting a 613 word, focus its first Kanji character on the writing studio
  const handleSelect613Item = (item: Kanji613Item) => {
    setSelected613Id(item.id);
    if (item.chars.length > 0) {
      setSelectedChar(item.chars[0]);
    }
  };

  // Reset user canvas & stop demo whenever selected character changes
  useEffect(() => {
    setUserStrokes([]);
    setDemoPlaying(false);
    setDemoUpTo(0);
  }, [activeProfile.char]);

  // Step-by-step automated stroke demo timer
  useEffect(() => {
    if (!demoPlaying || strokeGuides.length === 0) return;
    if (demoUpTo >= strokeGuides.length) {
      const endTimer = window.setTimeout(() => {
        setDemoPlaying(false);
      }, 900);
      return () => window.clearTimeout(endTimer);
    }
    const timer = window.setTimeout(() => {
      playStorySfx('pop', true);
      setDemoUpTo((n) => n + 1);
    }, demoUpTo === 0 ? 150 : 680);
    return () => window.clearTimeout(timer);
  }, [demoPlaying, demoUpTo, strokeGuides.length]);

  const startStrokeDemo = () => {
    if (strokeGuides.length === 0) return;
    setUserStrokes([]);
    setDemoUpTo(0);
    setDemoPlaying(true);
  };

  // ==================== TRANSPARENT DRAWING CANVAS OVERLAY ====================
  const redrawInkCanvas = (committed: StrokePoint[][], live?: StrokePoint[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 280;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const isDark = document.documentElement.classList.contains('dark');
    const paths = live && live.length > 0 ? [...committed, live] : committed;

    ctx.save();
    ctx.strokeStyle = isDark ? '#F3EFE6' : '#18263A';
    ctx.lineWidth = 10.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const path of paths) {
      if (path.length === 0) continue;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      if (path.length === 1) {
        ctx.lineTo(path[0].x + 0.6, path[0].y + 0.6);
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
    if (innerMode !== 'quiz') {
      redrawInkCanvas(userStrokes);
    }
  }, [userStrokes, innerMode, activeProfile.char]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = 280 / rect.width;
    const scaleY = 280 / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (demoPlaying) setDemoPlaying(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPointerPos(e);
    liveStrokeRef.current = [pt];
    redrawInkCanvas(userStrokes, liveStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const pt = getPointerPos(e);
    liveStrokeRef.current.push(pt);
    redrawInkCanvas(userStrokes, liveStrokeRef.current);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (liveStrokeRef.current.length > 0) {
      const done = [...liveStrokeRef.current];
      liveStrokeRef.current = [];
      setUserStrokes((prev) => {
        const next = [...prev, done];
        if (strokeGuides.length > 0 && next.length === strokeGuides.length) {
          playStorySfx('success', true);
          markPracticed(activeProfile.char, true);
        } else {
          playStorySfx('pop', true);
        }
        return next;
      });
    }
  };

  // ==================== 613 KANJI QUIZ STATE ====================
  const [quizRangeId, setQuizRangeId] = useState<string>('1-100');
  const [quizMode, setQuizMode] = useState<QuizMode>('kanji-to-reading');
  const [quizCount, setQuizCount] = useState<number>(15);
  const [quizQuestions, setQuizQuestions] = useState<Kanji613Question[]>([]);
  const [qIdx, setQIdx] = useState<number>(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [quizStreak, setQuizStreak] = useState<number>(0);
  const [quizBestStreak, setQuizBestStreak] = useState<number>(0);
  const [quizCorrect, setQuizCorrect] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  const quizPool = useMemo(() => {
    const r = RANGES_613.find((x) => x.id === quizRangeId) || RANGES_613[0];
    return KANJI_613_LIST.filter((i) => i.id >= r.from && i.id <= r.to);
  }, [quizRangeId]);

  const start613Quiz = () => {
    const picked = shuffle(quizPool).slice(0, Math.min(quizCount, quizPool.length));
    const built: Kanji613Question[] = picked.map((item) => {
      const getVal = (it: Kanji613Item) => {
        if (quizMode === 'kanji-to-reading') return it.reading;
        if (quizMode === 'kanji-to-meaning') return it.meaning;
        return it.kanji;
      };
      const correctValue = getVal(item);
      const used = new Set<string>([correctValue]);
      const distractors: Kanji613Item[] = [];
      const src = quizPool.length >= 20 ? quizPool : KANJI_613_LIST;
      for (const cand of shuffle(src)) {
        if (distractors.length >= 3) break;
        const val = getVal(cand);
        if (!used.has(val) && cand.id !== item.id) {
          used.add(val);
          distractors.push(cand);
        }
      }
      const options = shuffle([item, ...distractors]).map((opt) => {
        if (quizMode === 'kanji-to-reading') return { label: opt.reading, value: opt.reading };
        if (quizMode === 'kanji-to-meaning') return { label: opt.meaning, value: opt.meaning };
        return { label: opt.kanji, sub: opt.reading, value: opt.kanji };
      });
      return { item, mode: quizMode, correctValue, options };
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
      word: activeQ.item.kanji,
      reading: activeQ.item.reading,
      meaning: activeQ.item.meaning,
      bab: Math.min(50, Math.max(1, Math.ceil(activeQ.item.id / 12))),
      category: 'kanji',
      isCorrect: ok,
    });
  };

  const handleNextQuiz = () => {
    if (qIdx + 1 >= quizQuestions.length) {
      const pct = Math.round((quizCorrect / quizQuestions.length) * 100);
      const rangeLbl = RANGES_613.find((r) => r.id === quizRangeId)?.label || '613';
      const modeLbl =
        quizMode === 'kanji-to-reading'
          ? 'Kanji→Bacaan'
          : quizMode === 'kanji-to-meaning'
          ? 'Kanji→Arti'
          : 'Arti→Kanji';
      onSaveSession({
        type: 'kanji',
        score: pct,
        subLabel: `Kuis 613 Kanji (${rangeLbl}) · ${modeLbl}`,
        summary: `Benar ${quizCorrect}/${quizQuestions.length} kosakata Kanji · Best Streak ${quizBestStreak}x.`,
      });
      setQuizFinished(true);
    } else {
      setQIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const activeCharIndexInDir = filteredChars.findIndex((c) => c.char === activeProfile.char);
  const isPracticedActive = practiced.includes(activeProfile.char);

  // ==================== REUSABLE WRITING + MNEMONIC STUDIO PANEL ====================
  const renderWritingStudio = (contextWord?: Kanji613Item) => (
    <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-5">
      {/* If opened from a 613 vocabulary word, show full word banner + clickable constituent Kanji tabs */}
      {contextWord && (
        <div className="rounded-2xl bg-[#18263A] text-[#FCFBF7] p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D8A85B]">
                Kanji #{contextWord.id} / 613 · Standar JFT-Basic
              </span>
              <div className="flex flex-wrap items-baseline gap-2.5 mt-0.5">
                <h3 className="font-serif-jp text-2xl sm:text-3xl font-extrabold">
                  {contextWord.kanji}
                </h3>
                <span className="text-sm font-bold text-[#FACC15] font-jp">
                  {contextWord.reading}
                </span>
              </div>
              <p className="text-xs text-[#CBD6E6] mt-0.5 font-semibold">
                Arti: {contextWord.meaning}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => speakJapaneseNeural(cleanSpeechWord(contextWord.kanji), 0.94, 'female')}
                className="px-3 py-1.5 rounded-xl bg-[#C83E37] hover:bg-[#DC4B43] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Dengar
              </button>
              <button
                type="button"
                onClick={() => speakJapaneseNeural(cleanSpeechWord(contextWord.kanji), 0.62, 'female')}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title="Dengar lambat"
              >
                <Turtle className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {contextWord.chars.length > 0 && (
            <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9FB2CC] mr-1">
                Pilih huruf untuk latihan goresan:
              </span>
              {contextWord.chars.map((ch) => {
                const prof = getKanjiProfileByChar(ch);
                const isSel = activeProfile.char === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setSelectedChar(ch)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSel
                        ? 'bg-[#FACC15] text-[#111827] shadow-xs'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    <span className="font-serif-jp text-sm">{ch}</span>
                    {prof && <span className="text-[10px] opacity-85">({prof.meaning.split('/')[0].trim()})</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Active Single Kanji Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-[#ECE5D5]">
        <div className="flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-2xl bg-[#18263A] text-[#FCFBF7] font-serif-jp text-4xl font-extrabold flex items-center justify-center shadow-sm shrink-0">
            {activeProfile.char}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-[#C83E37] text-white">
                {activeProfile.level}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F7F0E2] text-[#8E6528]">
                {totalStrokes} Goresan
              </span>
              {activeProfile.bab > 0 && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F6F2EA] text-[#5A544A]">
                  Minna Bab {activeProfile.bab}
                </span>
              )}
            </div>
            <h4 className="text-lg font-extrabold text-[#18263A]">{activeProfile.meaning}</h4>
            <div className="flex flex-wrap gap-1.5 mt-1 text-[11px] font-jp">
              <span className="px-2 py-0.5 rounded bg-[#E9EEF5] text-[#18263A] font-bold">
                On: {activeProfile.onyomi}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#FBECEB] text-[#9B2C26] font-bold">
                Kun: {activeProfile.kunyomi}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => markPracticed(activeProfile.char)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
            isPracticedActive
              ? 'bg-[#EAF3EE] border-[#2F5B46] text-[#224737]'
              : 'bg-white border-[#DDD5C3] text-[#5A544A] hover:border-[#18263A]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isPracticedActive ? 'Sudah Latih ✓' : 'Tandai Latih'}
        </button>
      </div>

      {/* Vivid Indonesian Mnemonic / Perumpamaan Card */}
      <div className="rounded-2xl bg-[#F7F0E2] border border-[#E6D5B4] p-3.5 flex items-start gap-2.5">
        <Lightbulb className="w-5 h-5 text-[#B6863E] shrink-0 mt-0.5" />
        <div className="text-xs text-[#5E441A] leading-relaxed">
          <span className="font-extrabold uppercase tracking-wider text-[10px] text-[#8E6528] block mb-0.5">
            Perumpamaan & Tips Mudah Ingat (「{activeProfile.char}」)
          </span>
          {activeProfile.mnemonic}
        </div>
      </div>

      {/* Writing Canvas + Step-by-Step Guide Side-by-Side */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Canvas with Real KanjiVG Step-by-Step Overlay */}
        <div className="xl:col-span-6 space-y-3">
          {/* Guide Mode Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'guided' as GuideMode, label: 'Ikuti Goresan', icon: <Target className="w-3 h-3" /> },
                  { id: 'all-numbers' as GuideMode, label: 'Semua ①②③', icon: <ListOrdered className="w-3 h-3" /> },
                  { id: 'memory' as GuideMode, label: 'Tes Ingatan', icon: <EyeOff className="w-3 h-3" /> },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setDemoPlaying(false);
                    setGuideMode(m.id);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer ${
                    guideMode === m.id && !demoPlaying
                      ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                      : 'bg-white text-[#4C5564] border-[#DDD5C3]'
                  }`}
                >
                  {m.icon}
                  {m.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => (demoPlaying ? setDemoPlaying(false) : startStrokeDemo())}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer ${
                demoPlaying
                  ? 'bg-[#C83E37] text-white'
                  : 'bg-[#FBECEB] border border-[#ECC1BE] text-[#C83E37] hover:bg-[#C83E37] hover:text-white'
              }`}
            >
              {demoPlaying ? (
                <>
                  <Square className="w-3 h-3 fill-current" />
                  Stop
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  Putar Urutan
                </>
              )}
            </button>
          </div>

          {/* Live Step-by-Step Direction Instruction Pill */}
          <div
            className={`rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between gap-2 border ${
              isCompletedAllStrokes && !demoPlaying
                ? 'bg-[#EAF3EE] border-[#BFD8CA] text-[#224737]'
                : 'bg-[#FBECEB]/70 border-[#ECC1BE] text-[#9B2C26]'
            }`}
          >
            {demoPlaying ? (
              <span>
                🎬 Demo urutan goresan: <strong>{Math.min(demoUpTo, totalStrokes)} / {totalStrokes}</strong>
              </span>
            ) : isCompletedAllStrokes ? (
              <span>🎉 Urutan goresan lengkap ({totalStrokes}/{totalStrokes})! Mantap!</span>
            ) : currentGuide && guideMode !== 'memory' ? (
              <span>
                Goresan <strong>#{currentGuide.index} / {totalStrokes}</strong> · Mulai titik{' '}
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#C83E37] text-white text-[10px]">
                  {currentGuide.index}
                </span>{' '}
                → {currentGuide.directionHint}
              </span>
            ) : (
              <span>Mode Tes Ingatan · Goresan: {userStrokes.length} / {totalStrokes}</span>
            )}
          </div>

          {/* Layered 280x280 Board: Grid + KanjiVG SVG Step Guide + Interactive Ink Canvas */}
          <div className="relative w-[280px] h-[280px] mx-auto rounded-2xl overflow-hidden border-2 border-[#18263A]/40 bg-white shadow-inner select-none touch-none">
            {/* Layer 1: Traditional 4-Quadrant Genkouyoushi Dashed Grid */}
            <svg
              viewBox="0 0 109 109"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <line
                x1="54.5"
                y1="0"
                x2="54.5"
                y2="109"
                stroke="#C83E37"
                strokeOpacity="0.22"
                strokeWidth="0.7"
                strokeDasharray="3 3"
              />
              <line
                x1="0"
                y1="54.5"
                x2="109"
                y2="54.5"
                stroke="#C83E37"
                strokeOpacity="0.22"
                strokeWidth="0.7"
                strokeDasharray="3 3"
              />

              {/* Layer 2: Official KanjiVG Stroke Order Vector Paths */}
              {strokeGuides.length > 0 && (demoPlaying || guideMode !== 'memory') && (
                <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                  {/* Faint base silhouette of all strokes */}
                  {strokeGuides.map((st) => (
                    <path
                      key={`base-${st.index}`}
                      d={st.d}
                      stroke="currentColor"
                      className="text-[#18263A] opacity-[0.14]"
                      strokeWidth="4.2"
                    />
                  ))}

                  {/* DEMO ANIMATION MODE */}
                  {demoPlaying &&
                    strokeGuides.slice(0, demoUpTo).map((st, idx) => {
                      const isLatest = idx === demoUpTo - 1;
                      return (
                        <g key={`demo-${st.index}`}>
                          <path
                            d={st.d}
                            stroke={isLatest ? '#C83E37' : '#2F5B46'}
                            strokeWidth={isLatest ? '4.8' : '4'}
                            className={isLatest ? 'kanji-stroke-animate' : ''}
                          />
                          <circle
                            cx={st.startX}
                            cy={st.startY}
                            r={isLatest ? '4.5' : '3.2'}
                            fill={isLatest ? '#C83E37' : '#2F5B46'}
                          />
                          <text
                            x={st.startX}
                            y={st.startY + 1.5}
                            textAnchor="middle"
                            fontSize="4.6"
                            fontWeight="800"
                            fill="#FFFFFF"
                          >
                            {st.index}
                          </text>
                        </g>
                      );
                    })}

                  {/* GUIDED STEP-BY-STEP MODE (Highlights current active stroke + start dot + direction arrow!) */}
                  {!demoPlaying && guideMode === 'guided' && (
                    <>
                      {/* Already traced strokes */}
                      {strokeGuides.slice(0, userStrokes.length).map((st) => (
                        <path
                          key={`done-${st.index}`}
                          d={st.d}
                          stroke="#2F5B46"
                          strokeOpacity="0.32"
                          strokeWidth="4.2"
                        />
                      ))}

                      {/* Current active stroke glowing Vermilion Red with pulsing start dot & directional arrow */}
                      {!isCompletedAllStrokes && currentGuide && (
                        <g key={`active-${activeProfile.char}-${currentGuide.index}`}>
                          <path
                            d={currentGuide.d}
                            stroke="#C83E37"
                            strokeWidth="4.6"
                            strokeOpacity="0.88"
                            className="kanji-stroke-animate"
                          />
                          {/* Direction Arrowhead near start */}
                          <g
                            transform={`translate(${
                              currentGuide.startX +
                              Math.cos((currentGuide.arrowAngleDeg * Math.PI) / 180) * 11
                            }, ${
                              currentGuide.startY +
                              Math.sin((currentGuide.arrowAngleDeg * Math.PI) / 180) * 11
                            }) rotate(${currentGuide.arrowAngleDeg})`}
                          >
                            <polygon points="4.5,0 -2.5,-3 -2.5,3" fill="#C83E37" />
                          </g>
                          {/* Pulsing numbered start dot */}
                          <g className="kanji-dot-pulse">
                            <circle
                              cx={currentGuide.startX}
                              cy={currentGuide.startY}
                              r="5.6"
                              fill="#C83E37"
                              stroke="#FFFFFF"
                              strokeWidth="1.2"
                            />
                            <text
                              x={currentGuide.startX}
                              y={currentGuide.startY + 1.8}
                              textAnchor="middle"
                              fontSize="5.4"
                              fontWeight="900"
                              fill="#FFFFFF"
                            >
                              {currentGuide.index}
                            </text>
                          </g>
                        </g>
                      )}
                    </>
                  )}

                  {/* ALL NUMBERS WORKBOOK MODE */}
                  {!demoPlaying &&
                    guideMode === 'all-numbers' &&
                    strokeGuides.map((st) => (
                      <g key={`num-${st.index}`}>
                        <path
                          d={st.d}
                          stroke="currentColor"
                          className="text-[#18263A] opacity-30"
                          strokeWidth="3.2"
                        />
                        <circle
                          cx={st.startX}
                          cy={st.startY}
                          r="4.2"
                          fill="#C83E37"
                          stroke="#FFFFFF"
                          strokeWidth="0.9"
                        />
                        <text
                          x={st.startX}
                          y={st.startY + 1.5}
                          textAnchor="middle"
                          fontSize="4.6"
                          fontWeight="800"
                          fill="#FFFFFF"
                        >
                          {st.index}
                        </text>
                      </g>
                    ))}
                </g>
              )}
            </svg>

            {/* Layer 3: Transparent Interactive Calligraphy Ink Canvas */}
            <canvas
              ref={canvasRef}
              style={{ width: 280, height: 280, touchAction: 'none' }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative z-10 block cursor-crosshair"
            />
          </div>

          {/* Canvas Action Controls */}
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={userStrokes.length === 0}
              onClick={() => setUserStrokes((s) => s.slice(0, -1))}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#DDD5C3] text-xs font-bold text-[#18263A] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Undo
            </button>
            <button
              type="button"
              disabled={userStrokes.length === 0}
              onClick={() => setUserStrokes([])}
              className="px-3 py-1.5 rounded-xl bg-[#FBECEB] border border-[#ECC1BE] text-xs font-bold text-[#C83E37] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5" />
              Ulang Tulis
            </button>
          </div>
        </div>

        {/* Right: Step-by-Step Stroke Breakdown + Linked Vocabulary */}
        <div className="xl:col-span-6 space-y-4">
          {/* Interactive Stroke Sequence Step List */}
          {strokeGuides.length > 0 && (
            <div className="rounded-xl bg-white border border-[#E5DEC9] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#18263A]">
                  Urutan Goresan ({strokeGuides.length} Langkah)
                </span>
                <span className="text-[10px] text-[#6E675A]">Klik angka untuk intip goresan</span>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                {strokeGuides.map((st, idx) => {
                  const isDone = idx < userStrokes.length;
                  const isActive = !isCompletedAllStrokes && idx === userStrokes.length;
                  return (
                    <button
                      key={st.index}
                      type="button"
                      onClick={() => {
                        setDemoPlaying(false);
                        setGuideMode('guided');
                        // Preview specific stroke by setting demoUpTo briefly or scrolling
                        setDemoUpTo(st.index);
                        setDemoPlaying(true);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] flex items-center gap-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#FBECEB] text-[#9B2C26] font-extrabold border border-[#ECC1BE]'
                          : isDone
                          ? 'bg-[#EAF3EE]/70 text-[#224737] font-semibold'
                          : 'hover:bg-[#F6F2EA] text-[#4C5564]'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-[#C83E37] text-white'
                            : isDone
                            ? 'bg-[#2F5B46] text-white'
                            : 'bg-[#ECE5D5] text-[#18263A]'
                        }`}
                      >
                        {st.index}
                      </span>
                      <span className="truncate">{st.directionHint}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Related Vocabulary from 613 DB with Neural Audio */}
          <div className="space-y-2">
            <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#18263A]">
              📖 Dipakai dalam Kosakata (Suara Neural)
            </span>
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {activeProfile.examples.map((ex, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-xl bg-white border border-[#E5DEC9] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <span className="text-sm font-extrabold text-[#18263A] font-jp">
                        {ex.word}
                      </span>
                      <span className="text-xs font-bold text-[#C83E37] font-jp">
                        ({ex.reading})
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5A544A] truncate">{ex.meaning}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapaneseNeural(cleanSpeechWord(ex.word), 0.92, 'female')}
                    className="p-1.5 rounded-lg bg-[#F6F2EA] hover:bg-[#EFE9DC] text-[#18263A] hover:text-[#C83E37] cursor-pointer shrink-0"
                    title="Dengar suara Neural"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Top Inner Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap bg-[#ECE5D5] p-1 rounded-xl gap-0.5">
          <button
            type="button"
            onClick={() => setInnerMode('db613')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              innerMode === 'db613'
                ? 'bg-[#18263A] text-[#FCFBF7]'
                : 'text-[#5A544A] hover:text-[#18263A]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Daftar 613 Kanji (#1–613)
          </button>
          <button
            type="button"
            onClick={() => setInnerMode('chars')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              innerMode === 'chars'
                ? 'bg-[#18263A] text-[#FCFBF7]'
                : 'text-[#5A544A] hover:text-[#18263A]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            Bank {allProfiles.length} Huruf & Goresan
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
            Kuis 613 Kanji
          </button>
        </div>

        <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-[#EAF3EE] border border-[#BFD8CA] text-[#2F5B46]">
          Dilatih: {practiced.length} / {allProfiles.length} Huruf Kanji
        </span>
      </div>

      {/* ==================== TAB 1: 613 KANJI VOCABULARY + GUIDED WRITING ==================== */}
      {innerMode === 'db613' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 5 Cols: Searchable #1-613 List */}
          <div className="lg:col-span-5 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] overflow-hidden">
            <div className="p-3.5 bg-[#F9F6EE] border-b border-[#ECE5D5] space-y-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7E7668] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search613}
                  onChange={(e) => setSearch613(e.target.value)}
                  placeholder="Cari #nomor, kanji, bacaan, atau arti (mis. 魚, 172, Bandara)..."
                  className="w-full rounded-xl border border-[#DDD5C3] bg-white pl-8 pr-3 py-2 text-xs text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
                />
              </div>

              <div className="flex flex-wrap gap-1">
                {RANGES_613.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRange613Id(r.id);
                      setSearch613('');
                    }}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold border cursor-pointer ${
                      range613Id === r.id && !search613
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : 'bg-white text-[#5A544A] border-[#E0D8C5]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[640px] overflow-y-auto divide-y divide-[#EFE9DC]">
              {filtered613.map((item) => {
                const isSel = active613Item.id === item.id;
                const allDone =
                  item.chars.length > 0 && item.chars.every((c) => practiced.includes(c));
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect613Item(item)}
                    className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                      isSel
                        ? 'bg-[#18263A] text-[#FCFBF7]'
                        : 'hover:bg-[#F6F2EA] text-[#1C2431]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`text-[10px] font-extrabold w-8 shrink-0 ${
                          isSel ? 'text-[#D8A85B]' : 'text-[#8C8474]'
                        }`}
                      >
                        #{item.id}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-sm font-extrabold font-jp">{item.kanji}</span>
                          <span
                            className={`text-[11px] font-jp font-semibold ${
                              isSel ? 'text-[#FACC15]' : 'text-[#C83E37]'
                            }`}
                          >
                            {item.reading}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] truncate ${
                            isSel ? 'text-[#CBD6E6]' : 'text-[#5A544A]'
                          }`}
                        >
                          {item.meaning}
                        </p>
                      </div>
                    </div>
                    {allDone && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          isSel ? 'text-[#7AD0A6]' : 'text-[#3A6B54]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 7 Cols: Active 613 Word + Step-by-Step Writing Studio */}
          <div className="lg:col-span-7 space-y-3">
            {renderWritingStudio(active613Item)}

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={active613Item.id <= 1}
                onClick={() => {
                  const prev = KANJI_613_LIST.find((i) => i.id === active613Item.id - 1);
                  if (prev) handleSelect613Item(prev);
                }}
                className="px-4 py-2 rounded-xl bg-[#FCFBF7] border border-[#DDD5C3] text-xs font-bold text-[#18263A] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                #{Math.max(1, active613Item.id - 1)} Sebelumnya
              </button>
              <button
                type="button"
                disabled={active613Item.id >= KANJI_613_LIST.length}
                onClick={() => {
                  const next = KANJI_613_LIST.find((i) => i.id === active613Item.id + 1);
                  if (next) handleSelect613Item(next);
                }}
                className="px-4 py-2 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                #{Math.min(KANJI_613_LIST.length, active613Item.id + 1)} Berikutnya
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: BANK 491 UNIQUE KANJI CHARACTERS ==================== */}
      {innerMode === 'chars' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 5 Cols: Filterable 491 Kanji Tile Grid */}
          <div className="lg:col-span-5 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] overflow-hidden">
            <div className="p-3.5 bg-[#F9F6EE] border-b border-[#ECE5D5] space-y-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7E7668] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={charSearch}
                  onChange={(e) => setCharSearch(e.target.value)}
                  placeholder="Cari huruf Kanji, arti, on/kun, atau perumpamaan..."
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
                    {lv === 'ALL' ? `Semua (${allProfiles.length})` : lv}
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
                  Semua
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryFilter('JFT 613')}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold border cursor-pointer ${
                    categoryFilter === 'JFT 613'
                      ? 'bg-[#C83E37] text-white border-[#C83E37]'
                      : 'bg-white text-[#5A544A] border-[#E0D8C5]'
                  }`}
                >
                  Tambahan 613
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

            <div className="p-3 max-h-[580px] overflow-y-auto grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 gap-2">
              {filteredChars.map((k) => {
                const isSel = activeProfile.char === k.char;
                const isDone = practiced.includes(k.char);
                return (
                  <button
                    key={k.char}
                    type="button"
                    onClick={() => setSelectedChar(k.char)}
                    className={`relative p-2 rounded-xl border text-center transition-all cursor-pointer ${
                      isSel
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
                        isSel ? 'text-[#D8A85B]' : 'text-[#6E675A]'
                      }`}
                    >
                      {k.meaning.split('/')[0].trim()}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 7 Cols: Writing Studio */}
          <div className="lg:col-span-7 space-y-3">
            {renderWritingStudio()}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={activeCharIndexInDir <= 0}
                onClick={() =>
                  activeCharIndexInDir > 0 &&
                  setSelectedChar(filteredChars[activeCharIndexInDir - 1].char)
                }
                className="px-4 py-2 rounded-xl bg-[#FCFBF7] border border-[#DDD5C3] text-xs font-bold text-[#18263A] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Huruf Sebelumnya
              </button>
              <button
                type="button"
                disabled={
                  activeCharIndexInDir < 0 || activeCharIndexInDir + 1 >= filteredChars.length
                }
                onClick={() =>
                  activeCharIndexInDir >= 0 &&
                  activeCharIndexInDir + 1 < filteredChars.length &&
                  setSelectedChar(filteredChars[activeCharIndexInDir + 1].char)
                }
                className="px-4 py-2 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                Huruf Berikutnya
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: KUIS 613 KANJI (0-KUOTA) ==================== */}
      {innerMode === 'quiz' && (
        <div>
          {quizQuestions.length === 0 ? (
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6 space-y-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C83E37]">
                  Kuis Daftar 613 Kanji (#1–613 · 0-Kuota)
                </span>
                <h3 className="text-lg font-extrabold text-[#18263A] mt-0.5">
                  Latih Bacaan (読み方) & Arti (意味) dari 613 Kosakata Kanji
                </h3>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-2">
                  1. Pilih Rentang Nomor Kanji
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {RANGES_613.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setQuizRangeId(r.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        quizRangeId === r.id
                          ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                          : 'bg-white text-[#414B59] border-[#E0D8C5]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'kanji-to-reading' as QuizMode, title: 'Kanji → Bacaan (読み方)', sub: 'Tebak cara baca Hiragana tepat' },
                  { id: 'kanji-to-meaning' as QuizMode, title: 'Kanji → Arti (意味)', sub: 'Tebak arti bahasa Indonesia' },
                  { id: 'meaning-to-kanji' as QuizMode, title: 'Arti → Pilih Kanji', sub: 'Pilih tulisan Kanji yang sesuai' },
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
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#6E675A]">Jumlah Soal:</span>
                  {[10, 15, 25, 40].map((n) => (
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
                  onClick={start613Quiz}
                  className="px-6 py-3 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] font-bold text-sm inline-flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#D8A85B]" />
                  Mulai Kuis ({Math.min(quizCount, quizPool.length)} dari {quizPool.length} Kata)
                </button>
              </div>
            </div>
          ) : quizFinished ? (
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6 text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF3EE] text-[#2F5B46] text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Kuis 613 Kanji Selesai · 0 Kuota API
              </div>
              <div className="text-5xl font-extrabold text-[#18263A] font-serif-jp">
                {Math.round((quizCorrect / quizQuestions.length) * 100)}
                <span className="text-2xl text-[#C83E37] ml-1">点</span>
              </div>
              <p className="text-sm text-[#5A544A]">
                Benar <strong className="text-[#18263A]">{quizCorrect}</strong> /{' '}
                {quizQuestions.length} · Best Streak{' '}
                <strong className="text-[#C83E37]">{quizBestStreak}x</strong>
              </p>
              <div className="flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={start613Quiz}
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
                  Ganti Rentang / Mode
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Progress Bar */}
              <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-extrabold text-[#18263A]">
                    Soal {qIdx + 1} / {quizQuestions.length}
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

              {/* Active Question Card */}
              <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6">
                <div className="text-center py-4">
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F6F2EA] border border-[#E5DEC9] text-[#5A544A]">
                    Kanji #{activeQ.item.id} / 613
                  </span>
                  {activeQ.mode === 'meaning-to-kanji' ? (
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#18263A] mt-4">
                      {activeQ.item.meaning}
                    </div>
                  ) : (
                    <div className="font-serif-jp text-4xl sm:text-5xl font-extrabold text-[#18263A] mt-4">
                      {activeQ.item.kanji}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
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
                        className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <div>
                          <div
                            className={
                              activeQ.mode === 'meaning-to-kanji'
                                ? 'font-serif-jp text-xl font-extrabold'
                                : 'text-base font-bold font-jp'
                            }
                          >
                            {opt.label}
                          </div>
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

                {/* Feedback + Perumpamaan Tips + Neural Audio */}
                {selectedOpt !== null && (
                  <div className="mt-5 p-4 rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm font-extrabold text-[#18263A] font-jp">
                        {activeQ.item.kanji}{' '}
                        <span className="text-[#C83E37]">({activeQ.item.reading})</span> ={' '}
                        <span className="text-[#2F5B46]">{activeQ.item.meaning}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakJapaneseNeural(cleanSpeechWord(activeQ.item.kanji), 0.92, 'female')
                        }
                        className="px-3 py-1 rounded-lg bg-white border border-[#DDD5C3] text-xs font-bold text-[#18263A] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#C83E37]" />
                        Dengar Neural
                      </button>
                    </div>

                    {/* Show mnemonics for each Kanji char in this word! */}
                    <div className="space-y-1">
                      {activeQ.item.chars.slice(0, 3).map((ch) => {
                        const prof = getKanjiProfileByChar(ch);
                        if (!prof) return null;
                        return (
                          <p key={ch} className="text-xs text-[#5A544A]">
                            💡 <strong className="font-serif-jp text-[#18263A]">{ch}</strong> (
                            {prof.meaning}): {prof.mnemonic}
                          </p>
                        );
                      })}
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleNextQuiz}
                        className="px-5 py-2 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {qIdx + 1 >= quizQuestions.length ? 'Lihat Hasil Akhir' : 'Soal Berikutnya'}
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
