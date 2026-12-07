import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  Play,
  RotateCcw,
  Eraser,
  Lightbulb,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { KanaEntry, loadKanaStrokeMap } from '../data/dariAwalData';
import { parseStrokeGuide } from '../data/kanjiStrokeHelper';
import { speakJapaneseNeural } from '../services/api';

interface KanaStrokePadProps {
  script: 'hiragana' | 'katakana';
  entry: KanaEntry;
  isPracticed: boolean;
  onMarkPracticed: (char: string) => void;
  onPrev: () => void;
  onNext: () => void;
}

type GuideMode = 'step' | 'all' | 'blank';

export const KanaStrokePad: React.FC<KanaStrokePadProps> = ({
  script,
  entry,
  isPracticed,
  onMarkPracticed,
  onPrev,
  onNext,
}) => {
  const [strokeMap, setStrokeMap] = useState<Record<string, string[]>>({});
  const [guideMode, setGuideMode] = useState<GuideMode>('step');
  const [activeStrokeIdx, setActiveStrokeIdx] = useState<number>(0);
  const [demoStep, setDemoStep] = useState<number | null>(null);
  const [speaking, setSpeaking] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const hasDrawnStrokeRef = useRef<boolean>(false);

  useEffect(() => {
    loadKanaStrokeMap().then(setStrokeMap);
  }, []);

  const strokes = useMemo(() => {
    const raw = strokeMap[entry.char] || [];
    return raw.map((d, idx) => parseStrokeGuide(d, idx + 1));
  }, [strokeMap, entry.char]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Reset pad whenever character changes
  useEffect(() => {
    setActiveStrokeIdx(0);
    setDemoStep(null);
    clearCanvas();
  }, [entry.char]);

  // Animated stroke demo playback
  useEffect(() => {
    if (demoStep === null) return;
    if (strokes.length === 0) {
      setDemoStep(null);
      return;
    }
    const timer = window.setTimeout(() => {
      if (demoStep + 1 < strokes.length) {
        setDemoStep(demoStep + 1);
      } else {
        window.setTimeout(() => setDemoStep(null), 700);
      }
    }, 680);
    return () => window.clearTimeout(timer);
  }, [demoStep, strokes.length]);

  const handlePlayAudio = async (text: string) => {
    if (speaking) return;
    setSpeaking(true);
    try {
      await speakJapaneseNeural(text, 0.95, 'female');
    } catch {
      // ignore
    } finally {
      setSpeaking(false);
    }
  };

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPointerPos(e);
    isDrawingRef.current = true;
    hasDrawnStrokeRef.current = true;
    const isDark = document.documentElement.classList.contains('dark');
    ctx.strokeStyle = isDark ? '#F3EFE6' : '#18263A';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPointerPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (hasDrawnStrokeRef.current && guideMode === 'step' && strokes.length > 0) {
      hasDrawnStrokeRef.current = false;
      if (activeStrokeIdx + 1 < strokes.length) {
        setActiveStrokeIdx((i) => i + 1);
      } else {
        onMarkPracticed(entry.char);
      }
    }
  };

  const currentGuide = strokes[Math.min(activeStrokeIdx, Math.max(0, strokes.length - 1))];

  return (
    <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 sm:p-5 space-y-4">
      {/* Header Row with Prev/Next & Audio */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE9DC]">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-xl bg-[#18263A] text-[#FCFBF7] flex items-center justify-center font-jp text-3xl font-bold shadow-xs">
            {entry.char}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold text-[#18263A] uppercase">
                {entry.romaji}
              </span>
              {entry.pairChar && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#F7F0E2] text-[#8E6528] border border-[#E6D5B4] font-jp">
                  {script === 'hiragana' ? 'Katakana' : 'Hiragana'}: {entry.pairChar}
                </span>
              )}
              {isPracticed && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#EAF3EE] text-[#2F5B46] border border-[#BFD8CA]">
                  <CheckCircle2 className="w-3 h-3" />
                  Dilatih
                </span>
              )}
            </div>
            <p className="text-xs text-[#6E675A] mt-0.5">
              {strokes.length > 0 ? `${strokes.length} goresan resmi KanjiVG` : 'Memuat panduan goresan...'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handlePlayAudio(entry.char)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#C83E37] hover:bg-[#B2342E] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            Dengar
          </button>
          <button
            type="button"
            onClick={onPrev}
            className="p-2 rounded-xl bg-white border border-[#DFD7C5] text-[#18263A] hover:bg-[#F6F2EA] cursor-pointer"
            title="Huruf sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onNext}
            className="p-2 rounded-xl bg-white border border-[#DFD7C5] text-[#18263A] hover:bg-[#F6F2EA] cursor-pointer"
            title="Huruf berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main 2-column layout: Writing Canvas + Mnemonic & Example */}
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-5 items-start">
        {/* Interactive Canvas */}
        <div className="mx-auto w-[260px] space-y-2.5">
          {/* Guide mode selector */}
          <div className="grid grid-cols-3 gap-1 bg-[#F1EAE0] p-1 rounded-xl">
            {(
              [
                { id: 'step', label: 'Ikuti ①' },
                { id: 'all', label: 'Semua' },
                { id: 'blank', label: 'Tes Polos' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setGuideMode(m.id);
                  setDemoStep(null);
                  setActiveStrokeIdx(0);
                  clearCanvas();
                }}
                className={`py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  guideMode === m.id
                    ? 'bg-[#18263A] text-[#FCFBF7] shadow-2xs'
                    : 'text-[#5A544A] hover:text-[#18263A]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Square Drawing Board */}
          <div className="relative w-[260px] h-[260px] rounded-2xl border-2 border-[#DFD7C5] bg-white overflow-hidden select-none shadow-inner">
            {/* Guide SVG Overlay (KanjiVG 0..109 viewBox) */}
            <svg
              viewBox="0 0 109 109"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {/* Practice Crosshair */}
              <line x1="54.5" y1="0" x2="54.5" y2="109" stroke="#E5DEC9" strokeWidth="0.7" strokeDasharray="3 3" />
              <line x1="0" y1="54.5" x2="109" y2="54.5" stroke="#E5DEC9" strokeWidth="0.7" strokeDasharray="3 3" />

              {/* Faint full watermark in step/all modes */}
              {guideMode !== 'blank' &&
                strokes.map((s) => (
                  <path
                    key={`bg-${s.index}`}
                    d={s.d}
                    fill="none"
                    stroke="#E2D9C8"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}

              {/* Animated Demo Mode */}
              {demoStep !== null &&
                strokes.slice(0, demoStep + 1).map((s, idx) => (
                  <g key={`demo-${s.index}`}>
                    <path
                      d={s.d}
                      fill="none"
                      stroke={idx === demoStep ? '#C83E37' : '#2F5B46'}
                      strokeWidth={idx === demoStep ? '4.8' : '4.2'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={idx === demoStep ? 'kanji-stroke-animate' : ''}
                    />
                    {idx === demoStep && (
                      <g className="kanji-dot-pulse">
                        <circle cx={s.startX} cy={s.startY} r="5.5" fill="#C83E37" />
                        <text
                          x={s.startX}
                          y={s.startY + 2.2}
                          textAnchor="middle"
                          fontSize="6.5"
                          fontWeight="bold"
                          fill="#FFFFFF"
                        >
                          {s.index}
                        </text>
                      </g>
                    )}
                  </g>
                ))}

              {/* Step-by-Step Guide Mode */}
              {demoStep === null &&
                guideMode === 'step' &&
                strokes.map((s, idx) => {
                  const isDone = idx < activeStrokeIdx;
                  const isCurrent = idx === activeStrokeIdx;
                  if (!isDone && !isCurrent) return null;
                  return (
                    <g key={`step-${s.index}`}>
                      <path
                        d={s.d}
                        fill="none"
                        stroke={isDone ? '#3A6B54' : '#C83E37'}
                        strokeWidth={isCurrent ? '4.4' : '3.8'}
                        strokeDasharray={isCurrent ? '4 3' : undefined}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={isDone ? 0.55 : 0.9}
                      />
                      {isCurrent && (
                        <g className="kanji-dot-pulse">
                          <circle cx={s.startX} cy={s.startY} r="5.6" fill="#C83E37" />
                          <text
                            x={s.startX}
                            y={s.startY + 2.2}
                            textAnchor="middle"
                            fontSize="6.5"
                            fontWeight="bold"
                            fill="#FFFFFF"
                          >
                            {s.index}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

              {/* All Numbers Guide Mode */}
              {demoStep === null &&
                guideMode === 'all' &&
                strokes.map((s) => (
                  <g key={`all-${s.index}`}>
                    <circle cx={s.startX} cy={s.startY} r="4.8" fill="#C83E37" opacity="0.9" />
                    <text
                      x={s.startX}
                      y={s.startY + 2}
                      textAnchor="middle"
                      fontSize="5.8"
                      fontWeight="bold"
                      fill="#FFFFFF"
                    >
                      {s.index}
                    </text>
                  </g>
                ))}
            </svg>

            {/* User Drawing Canvas */}
            <canvas
              ref={canvasRef}
              width={520}
              height={520}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative z-10 w-full h-full touch-none cursor-crosshair"
            />
          </div>

          {/* Canvas Controls */}
          <div className="flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={() => {
                clearCanvas();
                setDemoStep(0);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] text-[11px] font-bold cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-[#D8A85B]" />
              Putar Urutan
            </button>
            <button
              type="button"
              onClick={() => {
                clearCanvas();
                setActiveStrokeIdx(0);
                setDemoStep(null);
              }}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-white border border-[#DFD7C5] hover:bg-[#F6F2EA] text-[#18263A] text-[11px] font-bold cursor-pointer"
              title="Hapus kanvas & ulangi goresan"
            >
              <Eraser className="w-3.5 h-3.5" />
              Hapus
            </button>
          </div>
        </div>

        {/* Right Side: Step Instruction + Mnemonic + Word Example */}
        <div className="space-y-3.5">
          {/* Active Stroke Direction Box */}
          {currentGuide && (
            <div className="rounded-xl bg-[#FBECEB] border border-[#ECC1BE] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#A8322C]">
                  Panduan Goresan {Math.min(activeStrokeIdx + 1, strokes.length)} / {strokes.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveStrokeIdx(0);
                    clearCanvas();
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#A8322C] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Ulangi dari ①
                </button>
              </div>
              <p className="text-sm font-extrabold text-[#18263A] mt-1">
                Mulai dari titik merah ① → {currentGuide.directionHint}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {strokes.map((s, idx) => (
                  <button
                    key={s.index}
                    type="button"
                    onClick={() => {
                      setGuideMode('step');
                      setDemoStep(null);
                      setActiveStrokeIdx(idx);
                    }}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
                      idx === activeStrokeIdx
                        ? 'bg-[#C83E37] text-white border-[#C83E37]'
                        : idx < activeStrokeIdx
                        ? 'bg-[#EAF3EE] text-[#2F5B46] border-[#BFD8CA]'
                        : 'bg-white text-[#6E675A] border-[#DFD7C5]'
                    }`}
                  >
                    Goresan {s.index}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mnemonic / Perumpamaan Box */}
          <div className="rounded-xl bg-[#F7F0E2] border border-[#E6D5B4] p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#8E6528]">
              <Lightbulb className="w-3.5 h-3.5" />
              Tips Ingat Cepat (Perumpamaan)
            </div>
            <p className="text-xs sm:text-sm text-[#18263A] font-medium mt-1.5 leading-relaxed">
              {entry.mnemonic}
            </p>
          </div>

          {/* Example Word Box */}
          <div className="rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-4 flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A6F5D]">
                Contoh Kata Nyata
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-lg font-extrabold font-jp text-[#18263A]">
                  {entry.exampleWord.jp}
                </span>
                <span className="text-xs font-semibold text-[#6E675A]">
                  ({entry.exampleWord.romaji})
                </span>
              </div>
              <p className="text-xs font-bold text-[#2F5B46] mt-0.5">
                Arti: {entry.exampleWord.meaning}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handlePlayAudio(entry.exampleWord.jp)}
              className="p-2.5 rounded-xl bg-white border border-[#DFD7C5] text-[#18263A] hover:bg-[#EFE9DC] shrink-0 cursor-pointer"
              title="Putar audio contoh kata"
            >
              <Volume2 className="w-4 h-4 text-[#C83E37]" />
            </button>
          </div>

          {/* Mark Practiced Button */}
          <button
            type="button"
            onClick={() => onMarkPracticed(entry.char)}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2 border transition-all cursor-pointer ${
              isPracticed
                ? 'bg-[#EAF3EE] text-[#2F5B46] border-[#BFD8CA]'
                : 'bg-white hover:bg-[#EAF3EE] text-[#18263A] border-[#DFD7C5]'
            }`}
          >
            {isPracticed ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Sudah Hafal Huruf {entry.char} ({entry.romaji})
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#C83E37]" />
                Tandai Huruf {entry.char} Sudah Hafal
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
