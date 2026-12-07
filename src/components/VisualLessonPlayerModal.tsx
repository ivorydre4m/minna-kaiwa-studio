import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  Music,
} from 'lucide-react';
import {
  CompareSpotlightPayload,
  FormulaLessonPayload,
  HookTilesPayload,
  KoSoADoStepPayload,
  SpatialDiagramPayload,
  StoryAccent,
  SummaryMatrixPayload,
  TeFormGroupsPayload,
  TimelineDiagramPayload,
  VisualStoryDeck,
  VisualStoryScene,
} from '../data/visualStoryCompiler';
import { playStorySfx } from '../services/storySfx';
import { FuriganaText, stripFurigana } from './FuriganaText';
import { fetchStoryAudio, speakJapanese } from '../services/api';

interface VisualLessonPlayerModalProps {
  deck: VisualStoryDeck | null;
  onClose: () => void;
}

const ACCENT_STYLE: Record<
  StoryAccent,
  {
    solid: string;
    softBg: string;
    border: string;
    text: string;
    topBorder: string;
    ring: string;
  }
> = {
  blue: {
    solid: 'bg-[#2563EB] text-white',
    softBg: 'bg-[#EFF6FF] dark:bg-[#1E3A5F]/40',
    border: 'border-[#93C5FD] dark:border-[#3B82F6]/50',
    text: 'text-[#1D4ED8] dark:text-[#93C5FD]',
    topBorder: 'border-t-4 border-t-[#2563EB]',
    ring: 'ring-2 ring-[#2563EB]/40',
  },
  green: {
    solid: 'bg-[#16A34A] text-white',
    softBg: 'bg-[#F0FDF4] dark:bg-[#14532D]/40',
    border: 'border-[#86EFAC] dark:border-[#22C55E]/50',
    text: 'text-[#15803D] dark:text-[#86EFAC]',
    topBorder: 'border-t-4 border-t-[#16A34A]',
    ring: 'ring-2 ring-[#16A34A]/40',
  },
  orange: {
    solid: 'bg-[#EA580C] text-white',
    softBg: 'bg-[#FFF7ED] dark:bg-[#7C2D12]/35',
    border: 'border-[#FDBA74] dark:border-[#F97316]/50',
    text: 'text-[#C2410C] dark:text-[#FDBA74]',
    topBorder: 'border-t-4 border-t-[#EA580C]',
    ring: 'ring-2 ring-[#EA580C]/40',
  },
  purple: {
    solid: 'bg-[#7C3AED] text-white',
    softBg: 'bg-[#F5F3FF] dark:bg-[#4C1D95]/35',
    border: 'border-[#C4B5FD] dark:border-[#8B5CF6]/50',
    text: 'text-[#6D28D9] dark:text-[#C4B5FD]',
    topBorder: 'border-t-4 border-t-[#7C3AED]',
    ring: 'ring-2 ring-[#7C3AED]/40',
  },
};

function pickVoice(lang: 'id' | 'ja'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const prefix = lang === 'ja' ? 'ja' : 'id';
  // Prefer Google/Natural/Microsoft Indonesian or Japanese voices
  const matches = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (!matches.length) return null;
  return (
    matches.find((v) => /google|natural|online/i.test(v.name)) ||
    matches[0]
  );
}

export const VisualLessonPlayerModal: React.FC<VisualLessonPlayerModalProps> = ({
  deck,
  onClose,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [segmentIdx, setSegmentIdx] = useState(0);
  const [activeWordIdx, setActiveWordIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isEnded, setIsEnded] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceGender, setVoiceGender] = useState<'male' | 'female'>(() =>
    localStorage.getItem('minnakaiwa_story_voice') === 'female' ? 'female' : 'male'
  );
  const [audioLoading, setAudioLoading] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [showFurigana, setShowFurigana] = useState(true);
  const [speed, setSpeed] = useState<number>(1.0);

  const runIdRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const wordTimerRef = useRef<number | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const stopPlaybackAudio = useCallback(() => {
    runIdRef.current += 1;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (wordTimerRef.current !== null) {
      window.clearInterval(wordTimerRef.current);
      wordTimerRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.onended = null;
      audioElRef.current.onerror = null;
      audioElRef.current.ontimeupdate = null;
      audioElRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAudioLoading(false);
  }, []);

  // Reset state whenever a new deck is opened
  useEffect(() => {
    if (!deck) {
      stopPlaybackAudio();
      return;
    }
    setSceneIdx(0);
    setSegmentIdx(0);
    setActiveWordIdx(0);
    setIsEnded(false);
    setIsPlaying(true);

    // Preload browser speech voices
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }

    return () => {
      stopPlaybackAudio();
    };
  }, [deck, stopPlaybackAudio]);

  const currentScene: VisualStoryScene | undefined = deck?.scenes[sceneIdx];
  const currentSegment = currentScene?.segments[segmentIdx];
  const currentBeat = currentSegment?.revealBeat ?? 0;

  const captionWords = useMemo(() => {
    if (!currentSegment) return [];
    return currentSegment.caption.split(/\s+/).filter(Boolean);
  }, [currentSegment]);

  // Step number -> first scene index map for clickable 1 2 3 4 pills
  const stepToSceneMap = useMemo(() => {
    const map = new Map<number, number>();
    if (!deck) return map;
    deck.scenes.forEach((sc, idx) => {
      if (sc.stepNumber !== undefined && !map.has(sc.stepNumber)) {
        map.set(sc.stepNumber, idx);
      }
    });
    return map;
  }, [deck]);

  const advanceToNext = useCallback(() => {
    if (!deck || !currentScene) return;
    if (segmentIdx + 1 < currentScene.segments.length) {
      setSegmentIdx((s) => s + 1);
      setActiveWordIdx(0);
    } else if (sceneIdx + 1 < deck.scenes.length) {
      setSceneIdx((i) => i + 1);
      setSegmentIdx(0);
      setActiveWordIdx(0);
    } else {
      setIsPlaying(false);
      setIsEnded(true);
    }
  }, [deck, currentScene, segmentIdx, sceneIdx]);

  // Background prefetch of upcoming 2 segments so neural audio transitions have 0ms gap!
  useEffect(() => {
    if (!deck || !voiceEnabled) return;
    const flatUpcoming: { text: string; lang: 'id' | 'ja' }[] = [];
    for (let s = sceneIdx; s < deck.scenes.length && flatUpcoming.length < 3; s++) {
      const startSeg = s === sceneIdx ? segmentIdx : 0;
      const segs = deck.scenes[s].segments;
      for (let g = startSeg; g < segs.length && flatUpcoming.length < 3; g++) {
        flatUpcoming.push({ text: segs[g].text, lang: segs[g].lang });
      }
    }
    flatUpcoming.forEach((item) => {
      fetchStoryAudio({ text: item.text, lang: item.lang, gender: voiceGender });
    });
  }, [deck, sceneIdx, segmentIdx, voiceEnabled, voiceGender]);

  // Core segment playback & millisecond-synced Neural Audio + karaoke subtitle engine
  useEffect(() => {
    stopPlaybackAudio();
    if (!deck || !currentScene || !currentSegment || !isPlaying || isEnded) {
      return;
    }

    const myRunId = runIdRef.current;

    // Trigger subtle Web Audio micro-SFX
    if (currentSegment.sfx) {
      playStorySfx(currentSegment.sfx, sfxEnabled);
    }

    const words = currentSegment.caption.split(/\s+/).filter(Boolean);
    const wordCount = Math.max(1, words.length);
    const estimatedMs = Math.max(
      2000,
      Math.min(7200, Math.round((wordCount * 340 + 650) / speed))
    );

    setActiveWordIdx(0);

    const scheduleAdvance = (delayMs: number) => {
      if (runIdRef.current !== myRunId) return;
      timerRef.current = window.setTimeout(() => {
        if (runIdRef.current !== myRunId) return;
        advanceToNext();
      }, delayMs);
    };

    const startFallbackWordTimer = (totalMs: number) => {
      const msPerWord = Math.max(140, Math.floor((totalMs * 0.85) / wordCount));
      let wCursor = 0;
      wordTimerRef.current = window.setInterval(() => {
        if (runIdRef.current !== myRunId) return;
        wCursor += 1;
        if (wCursor < wordCount) {
          setActiveWordIdx(wCursor);
        }
      }, msPerWord);
    };

    if (!voiceEnabled) {
      startFallbackWordTimer(estimatedMs);
      scheduleAdvance(estimatedMs);
      return () => {
        stopPlaybackAudio();
      };
    }

    const playBrowserFallback = () => {
      if (runIdRef.current !== myRunId) return;
      startFallbackWordTimer(estimatedMs);
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        scheduleAdvance(estimatedMs);
        return;
      }
      try {
        const utter = new SpeechSynthesisUtterance(currentSegment.text);
        utter.lang = currentSegment.lang === 'ja' ? 'ja-JP' : 'id-ID';
        utter.rate = Math.max(0.65, Math.min(1.4, speed));
        const matchedVoice = pickVoice(currentSegment.lang);
        if (matchedVoice) utter.voice = matchedVoice;

        let settled = false;
        const finish = (pauseAfter = 380) => {
          if (settled || runIdRef.current !== myRunId) return;
          settled = true;
          setActiveWordIdx(wordCount - 1);
          scheduleAdvance(pauseAfter);
        };
        utter.onend = () => finish(380);
        utter.onerror = () => finish(Math.min(estimatedMs, 2400));
        timerRef.current = window.setTimeout(() => finish(200), estimatedMs + 4000);
        window.speechSynthesis.speak(utter);
      } catch {
        scheduleAdvance(estimatedMs);
      }
    };

    // Tier 1: Natural Human Neural TTS (/api/story-tts -> Ardi/Gadis/Keita/Nanami)
    let cancelled = false;
    setAudioLoading(true);
    fetchStoryAudio({
      text: currentSegment.text,
      lang: currentSegment.lang,
      gender: voiceGender,
    })
      .then((clip) => {
        if (cancelled || runIdRef.current !== myRunId) return;
        setAudioLoading(false);

        if (!clip) {
          playBrowserFallback();
          return;
        }

        const audio = new Audio(clip.audioUrl);
        audio.playbackRate = Math.max(0.75, Math.min(1.35, speed));
        audioElRef.current = audio;

        const timings = clip.wordTimings;
        audio.ontimeupdate = () => {
          if (runIdRef.current !== myRunId) return;
          const nowMs = audio.currentTime * 1000;
          if (timings.length >= 2) {
            let tIdx = 0;
            for (let i = 0; i < timings.length; i++) {
              if (nowMs >= timings[i].offsetMs) tIdx = i;
              else break;
            }
            const mapped = Math.min(
              wordCount - 1,
              Math.floor((tIdx / Math.max(1, timings.length - 1)) * (wordCount - 1))
            );
            setActiveWordIdx(mapped);
          } else if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
            const ratio = Math.min(1, audio.currentTime / audio.duration);
            setActiveWordIdx(Math.min(wordCount - 1, Math.floor(ratio * wordCount)));
          }
        };

        let settled = false;
        const done = () => {
          if (settled || runIdRef.current !== myRunId) return;
          settled = true;
          setActiveWordIdx(wordCount - 1);
          scheduleAdvance(360);
        };

        audio.onended = done;
        audio.onerror = () => {
          if (settled || runIdRef.current !== myRunId) return;
          settled = true;
          playBrowserFallback();
        };

        audio.play().catch(() => {
          if (settled || runIdRef.current !== myRunId) return;
          settled = true;
          playBrowserFallback();
        });
      })
      .catch(() => {
        if (cancelled || runIdRef.current !== myRunId) return;
        setAudioLoading(false);
        playBrowserFallback();
      });

    return () => {
      cancelled = true;
      stopPlaybackAudio();
    };
  }, [
    deck,
    sceneIdx,
    segmentIdx,
    isPlaying,
    isEnded,
    voiceEnabled,
    voiceGender,
    sfxEnabled,
    speed,
    currentScene,
    currentSegment,
    advanceToNext,
    stopPlaybackAudio,
  ]);

  // Keyboard shortcuts: Space (Play/Pause), Left/Right (Prev/Next), Escape (Close)
  useEffect(() => {
    if (!deck) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopPlaybackAudio();
        onClose();
      } else if (e.key === ' ') {
        e.preventDefault();
        if (isEnded) {
          setSceneIdx(0);
          setSegmentIdx(0);
          setIsEnded(false);
          setIsPlaying(true);
        } else {
          setIsPlaying((p) => !p);
        }
      } else if (e.key === 'ArrowRight') {
        if (sceneIdx + 1 < deck.scenes.length) {
          setSceneIdx((i) => i + 1);
          setSegmentIdx(0);
          setIsEnded(false);
        }
      } else if (e.key === 'ArrowLeft') {
        if (sceneIdx > 0) {
          setSceneIdx((i) => i - 1);
          setSegmentIdx(0);
          setIsEnded(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deck, sceneIdx, isEnded, onClose, stopPlaybackAudio]);

  if (!deck || !currentScene) return null;

  const jumpToScene = (idx: number) => {
    stopPlaybackAudio();
    setSceneIdx(Math.max(0, Math.min(deck.scenes.length - 1, idx)));
    setSegmentIdx(0);
    setActiveWordIdx(0);
    setIsEnded(false);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (isEnded) {
      jumpToScene(0);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const cycleSpeed = () => {
    setSpeed((s) => (s === 1.0 ? 1.2 : s === 1.2 ? 0.85 : 1.0));
  };

  const toggleVoiceGender = () => {
    setVoiceGender((prev) => {
      const next = prev === 'male' ? 'female' : 'male';
      try {
        localStorage.setItem('minnakaiwa_story_voice', next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const stepNumbers = Array.from({ length: Math.min(deck.totalSteps, 6) }, (_, i) => i + 1);

  return (
    <div className="fixed inset-0 z-50 bg-[#0B1018]/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="relative w-full max-w-[440px] max-h-[94vh] flex flex-col rounded-[28px] overflow-hidden shadow-2xl border border-white/15 bg-[#151E2D]">
        {/* TOP REELS PROGRESS SEGMENTS */}
        <div className="px-3.5 pt-3 pb-2 bg-[#151E2D] flex items-center gap-1.5">
          {deck.scenes.map((sc, idx) => {
            const isPast = idx < sceneIdx || isEnded;
            const isCur = idx === sceneIdx && !isEnded;
            const segPct = isCur
              ? Math.round(((segmentIdx + 1) / Math.max(1, sc.segments.length)) * 100)
              : isPast
              ? 100
              : 0;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => jumpToScene(idx)}
                className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden cursor-pointer hover:bg-white/25 transition-colors"
                title={`Lompat ke slide ${idx + 1}`}
              >
                <div
                  className="h-full bg-[#FACC15] rounded-full transition-all duration-300"
                  style={{ width: `${segPct}%` }}
                />
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              stopPlaybackAudio();
              onClose();
            }}
            className="ml-1.5 p-1 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
            title="Tutup (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 9:16 INTERACTIVE MOTION STAGE */}
        <div className="story-stage-grid relative flex-1 min-h-[520px] max-h-[680px] overflow-y-auto px-4 pt-3 pb-28 flex flex-col">
          {/* Stage Top Bar: Left Topic Pill + Right Numbered Steps (like contoh.mp4!) */}
          <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
            <div className="px-3 py-1 rounded-full bg-white dark:bg-[#1A2435] border border-[#E5DEC9] shadow-xs text-[11px] font-extrabold text-[#C83E37] truncate max-w-[205px]">
              {deck.topBadge}
            </div>

            {stepNumbers.length > 0 && (
              <div className="flex items-center gap-1">
                {stepNumbers.map((num) => {
                  const targetIdx = stepToSceneMap.get(num);
                  const isCurrentStep = currentScene.stepNumber === num;
                  const accentKey: StoryAccent =
                    (['blue', 'green', 'orange', 'purple'] as StoryAccent[])[(num - 1) % 4];
                  return (
                    <button
                      key={num}
                      type="button"
                      disabled={targetIdx === undefined}
                      onClick={() => targetIdx !== undefined && jumpToScene(targetIdx)}
                      className={`w-6 h-6 rounded-md text-[11px] font-extrabold transition-all cursor-pointer disabled:opacity-40 ${
                        isCurrentStep
                          ? `${ACCENT_STYLE[accentKey].solid} scale-110 shadow-sm`
                          : 'bg-white/80 dark:bg-[#1E293B] border border-[#DDD5C3] text-[#7E7668]'
                      }`}
                      title={`Langkah ${num}`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Scene Header Pill */}
          <div className="flex justify-center mb-3.5 shrink-0">
            <span
              key={`${currentScene.id}-badge`}
              className={`animate-story-pop px-4 py-1 rounded-full text-xs font-extrabold shadow-xs ${
                ACCENT_STYLE[currentScene.accent].solid
              }`}
            >
              {currentScene.badgeText}
            </span>
          </div>

          {/* DYNAMIC SCENE BODY */}
          <div key={currentScene.id} className="flex-1 flex flex-col justify-center">
            {currentScene.kind === 'hook-tiles' && (
              <HookTilesRenderer
                payload={currentScene.payload}
                beat={currentBeat}
                showFurigana={showFurigana}
              />
            )}

            {currentScene.kind === 'spatial-diagram' && (
              <SpatialDiagramRenderer payload={currentScene.payload} beat={currentBeat} />
            )}

            {currentScene.kind === 'timeline-diagram' && (
              <TimelineDiagramRenderer
                payload={currentScene.payload}
                beat={currentBeat}
                showFurigana={showFurigana}
              />
            )}

            {currentScene.kind === 'compare-spotlight' && (
              <CompareSpotlightRenderer
                payload={currentScene.payload}
                beat={currentBeat}
                showFurigana={showFurigana}
              />
            )}

            {currentScene.kind === 'kosoado-step' && (
              <KoSoADoStepRenderer
                payload={currentScene.payload}
                beat={currentBeat}
                showFurigana={showFurigana}
              />
            )}

            {currentScene.kind === 'formula-lesson' && (
              <FormulaLessonRenderer
                payload={currentScene.payload}
                accent={currentScene.accent}
                beat={currentBeat}
                showFurigana={showFurigana}
              />
            )}

            {currentScene.kind === 'te-form-groups' && (
              <TeFormGroupsRenderer
                payload={currentScene.payload}
                beat={currentBeat}
                showFurigana={showFurigana}
              />
            )}

            {currentScene.kind === 'summary-matrix' && (
              <SummaryMatrixRenderer
                payload={currentScene.payload}
                beat={currentBeat}
                showFurigana={showFurigana}
              />
            )}
          </div>

          {/* FLOATING KARAOKE CAPTION OVERLAY (Exact contoh.mp4 style!) */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-col items-center">
            {isEnded ? (
              <div className="pointer-events-auto animate-story-pop bg-[#18263A] text-white px-4 py-2.5 rounded-2xl shadow-lg border border-white/15 flex items-center gap-3">
                <span className="text-xs font-bold">Animasi selesai!</span>
                <button
                  type="button"
                  onClick={() => jumpToScene(0)}
                  className="px-3 py-1 rounded-lg bg-[#FACC15] text-[#111827] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer hover:bg-[#FDE047]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Putar Ulang
                </button>
              </div>
            ) : (
              <div className="text-center px-3 py-1.5 max-w-[390px]">
                <p className="text-base sm:text-lg font-black tracking-wide leading-snug uppercase story-caption-stroke">
                  {captionWords.map((word, idx) => (
                    <span
                      key={`${sceneIdx}-${segmentIdx}-${idx}`}
                      className={`inline-block mr-1.5 transition-colors duration-150 ${
                        idx === activeWordIdx
                          ? 'text-[#FACC15] scale-105'
                          : idx < activeWordIdx
                          ? 'text-white'
                          : 'text-white/90'
                      }`}
                    >
                      {word}
                    </span>
                  ))}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM STUDIO CONTROL BAR */}
        <div className="bg-[#151E2D] border-t border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-white">
          {/* Left: Transport */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={sceneIdx === 0}
              onClick={() => jumpToScene(sceneIdx - 1)}
              className="p-2 rounded-xl hover:bg-white/10 disabled:opacity-35 cursor-pointer"
              title="Slide sebelumnya (←)"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              className="w-10 h-10 rounded-full bg-[#C83E37] hover:bg-[#DC4B43] text-white flex items-center justify-center shadow-md cursor-pointer transition-transform active:scale-95"
              title={isPlaying ? 'Jeda (Space)' : 'Putar (Space)'}
            >
              {isPlaying && !isEnded ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              disabled={sceneIdx + 1 >= deck.scenes.length}
              onClick={() => jumpToScene(sceneIdx + 1)}
              className="p-2 rounded-xl hover:bg-white/10 disabled:opacity-35 cursor-pointer"
              title="Slide berikutnya (→)"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => jumpToScene(sceneIdx)}
              className="p-2 rounded-xl hover:bg-white/10 text-[#9FB2CC] hover:text-white cursor-pointer"
              title="Ulangi slide ini"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Center Counter + Neural Audio Status */}
          <span className="text-[11px] font-bold text-[#9FB2CC] tabular-nums flex items-center gap-1.5">
            {audioLoading && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#FACC15] animate-ping" />
            )}
            {sceneIdx + 1} / {deck.scenes.length}
          </span>

          {/* Right: Voice Persona (Ardi/Gadis), Speed, Furigana, SFX, Mute */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleVoiceGender}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-extrabold text-[#BCE7D2] cursor-pointer"
              title="Ganti suara narator natural (Ardi cowok / Gadis cewek)"
            >
              {voiceGender === 'male' ? '🎙️ Ardi' : '🎙️ Gadis'}
            </button>
            <button
              type="button"
              onClick={cycleSpeed}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-extrabold text-[#FACC15] cursor-pointer"
              title="Ubah kecepatan narasi"
            >
              {speed}x
            </button>
            <button
              type="button"
              onClick={() => setShowFurigana((v) => !v)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                showFurigana ? 'bg-[#C83E37] text-white' : 'bg-white/10 text-[#9FB2CC]'
              }`}
              title="Tampilkan / sembunyikan Furigana"
            >
              あ
            </button>
            <button
              type="button"
              onClick={() => setSfxEnabled((v) => !v)}
              className={`p-2 rounded-lg cursor-pointer ${
                sfxEnabled ? 'bg-white/10 text-[#D8A85B]' : 'bg-white/5 text-white/35'
              }`}
              title={sfxEnabled ? 'Matikan efek suara (SFX)' : 'Aktifkan efek suara (SFX)'}
            >
              <Music className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`p-2 rounded-lg cursor-pointer ${
                voiceEnabled ? 'bg-white/10 text-white' : 'bg-[#C83E37]/30 text-[#F27972]'
              }`}
              title={voiceEnabled ? 'Bisukan narator' : 'Aktifkan narator'}
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// SCENE RENDERERS (MODULAR & ANIMATED BY BEAT)
// =========================================================================

const HookTilesRenderer: React.FC<{
  payload: HookTilesPayload;
  beat: number;
  showFurigana: boolean;
}> = ({ payload, beat, showFurigana }) => {
  return (
    <div className="space-y-3.5">
      {/* Row 1 */}
      <div
        className={`grid gap-2 ${
          payload.topRow.length <= 2 ? 'grid-cols-2' : 'grid-cols-4'
        }`}
      >
        {payload.topRow.map((tile, i) => {
          const acc = tile.accent ? ACCENT_STYLE[tile.accent] : ACCENT_STYLE.blue;
          return (
            <div
              key={i}
              style={{ animationDelay: `${i * 95}ms` }}
              className={`animate-story-pop rounded-xl bg-white border border-[#E5DEC9] p-2.5 text-center shadow-xs ${
                beat >= 3 ? acc.ring : ''
              }`}
            >
              <div className="text-sm sm:text-base font-extrabold text-[#18263A] leading-tight">
                <FuriganaText text={tile.jp} showFurigana={showFurigana} />
              </div>
              <div className="text-[10px] text-[#6E675A] mt-1 font-semibold leading-tight">
                {tile.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2 */}
      {payload.bottomRow && beat >= 1 && (
        <div
          className={`grid gap-2 ${
            payload.bottomRow.length <= 2 ? 'grid-cols-2' : 'grid-cols-4'
          }`}
        >
          {payload.bottomRow.map((tile, i) => {
            const acc = tile.accent ? ACCENT_STYLE[tile.accent] : ACCENT_STYLE.green;
            return (
              <div
                key={i}
                style={{ animationDelay: `${i * 95}ms` }}
                className={`animate-story-pop rounded-xl bg-white border border-[#E5DEC9] p-2.5 text-center shadow-xs ${
                  beat >= 3 ? acc.ring : ''
                }`}
              >
                <div className="text-sm sm:text-base font-extrabold text-[#18263A] leading-tight">
                  <FuriganaText text={tile.jp} showFurigana={showFurigana} />
                </div>
                <div className="text-[10px] text-[#6E675A] mt-1 font-semibold leading-tight">
                  {tile.sub}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Question + Green Answer Pills */}
      {beat >= 2 && (
        <div className="flex flex-col items-center gap-2 pt-1">
          <div className="animate-story-pop px-4 py-1.5 rounded-full bg-white border border-[#E5DEC9] shadow-xs text-xs font-extrabold text-[#4C5564]">
            {payload.questionPill}
          </div>
          <div
            style={{ animationDelay: '220ms' }}
            className="animate-story-pop px-4 py-2 rounded-full bg-[#16A34A] text-white shadow-sm text-xs font-extrabold"
          >
            {payload.answerPill}
          </div>
        </div>
      )}

      {/* 4 Big Color Key Blocks */}
      {beat >= 3 && (
        <div
          className={`grid gap-2.5 pt-2 ${
            payload.highlightBlocks.length === 2
              ? 'grid-cols-2 max-w-[200px] mx-auto'
              : payload.highlightBlocks.length === 3
              ? 'grid-cols-3 max-w-[290px] mx-auto'
              : 'grid-cols-4'
          }`}
        >
          {payload.highlightBlocks.map((b, i) => (
            <div
              key={i}
              style={{ animationDelay: `${i * 110}ms` }}
              className="animate-story-pop flex flex-col items-center"
            >
              <div
                className={`w-16 h-16 rounded-2xl ${ACCENT_STYLE[b.accent].solid} shadow-md flex items-center justify-center text-2xl font-black font-jp`}
              >
                {b.jp}
              </div>
              <span className={`text-xs font-extrabold mt-1.5 ${ACCENT_STYLE[b.accent].text}`}>
                {b.sub}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const SpatialDiagramRenderer: React.FC<{
  payload: SpatialDiagramPayload;
  beat: number;
}> = ({ payload, beat }) => {
  return (
    <div className="space-y-3.5">
      <div
        className={`rounded-3xl bg-white border-2 p-4 shadow-sm transition-all duration-500 ${
          beat >= 3 ? 'border-[#EA580C]' : 'border-[#E5DEC9]'
        }`}
      >
        {/* Outer Far Zone (あ) */}
        <div className="min-h-[68px] flex flex-col items-center justify-center mb-3">
          {beat >= 3 ? (
            <div className="animate-story-pop flex flex-col items-center gap-1.5">
              <span className="px-3.5 py-1 rounded-full bg-[#EA580C] text-white text-xs font-extrabold shadow-xs">
                {payload.aText}
              </span>
              <div className="text-2xl flex items-center gap-4">
                <span>🗻</span>
                <span>🌳</span>
              </div>
            </div>
          ) : (
            <span className="text-[11px] font-bold text-[#968D7E]">{payload.centerLabel}</span>
          )}
        </div>

        {/* Two Speakers (aku vs kamu) */}
        <div className="grid grid-cols-2 gap-3 items-center">
          {/* Speaker A (こ) */}
          <div className="flex flex-col items-center">
            <div
              className={`relative w-full rounded-3xl p-3 flex flex-col items-center border-2 transition-all duration-300 ${
                beat >= 1
                  ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-[#1E3A5F]/40'
                  : 'border-transparent bg-transparent'
              }`}
            >
              {beat >= 1 && (
                <span className="animate-story-pop -mt-6 mb-1.5 px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-extrabold shadow-xs whitespace-nowrap">
                  {payload.koText}
                </span>
              )}
              <span className="text-4xl">🙋</span>
            </div>
            <span className="text-xs font-extrabold text-[#18263A] mt-1.5">
              {payload.speakerLabel}
            </span>
          </div>

          {/* Listener B (そ) */}
          <div className="flex flex-col items-center">
            <div
              className={`relative w-full rounded-3xl p-3 flex flex-col items-center border-2 transition-all duration-300 ${
                beat >= 2
                  ? 'border-[#16A34A] bg-[#F0FDF4] dark:bg-[#14532D]/40'
                  : 'border-transparent bg-transparent'
              }`}
            >
              {beat >= 2 && (
                <span className="animate-story-pop -mt-6 mb-1.5 px-2.5 py-0.5 rounded-full bg-[#16A34A] text-white text-[10px] font-extrabold shadow-xs whitespace-nowrap">
                  {payload.soText}
                </span>
              )}
              <span className="text-4xl">🧑</span>
            </div>
            <span className="text-xs font-extrabold text-[#18263A] mt-1.5">
              {payload.listenerLabel}
            </span>
          </div>
        </div>
      </div>

      {beat >= 4 && (
        <div className="flex justify-center">
          <div className="animate-story-pop px-5 py-2 rounded-full bg-[#7C3AED] text-white text-xs font-extrabold shadow-md">
            {payload.doText}
          </div>
        </div>
      )}
    </div>
  );
};

const TimelineDiagramRenderer: React.FC<{
  payload: TimelineDiagramPayload;
  beat: number;
  showFurigana: boolean;
}> = ({ payload, beat, showFurigana }) => {
  return (
    <div className="space-y-3.5">
      <div className="animate-story-pop rounded-2xl bg-white border border-[#E5DEC9] p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="text-center">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-extrabold">
              {payload.startLabel}
            </span>
            <div className="text-lg font-extrabold text-[#18263A] mt-1">
              <FuriganaText text={payload.startJp} showFurigana={showFurigana} />
            </div>
          </div>

          <div className="flex-1 flex items-center px-1">
            <div className="h-1.5 flex-1 rounded-full bg-gradient-to-r from-[#2563EB] to-[#16A34A]" />
            <ArrowRight className="w-5 h-5 text-[#16A34A] -ml-1 shrink-0" />
          </div>

          <div className="text-center">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#16A34A] text-white text-[10px] font-extrabold">
              {payload.endLabel}
            </span>
            <div className="text-lg font-extrabold text-[#18263A] mt-1">
              <FuriganaText text={payload.endJp} showFurigana={showFurigana} />
            </div>
          </div>
        </div>
      </div>

      {beat >= 1 && (
        <div className="animate-story-slide rounded-2xl bg-white border-2 border-[#2563EB]/40 p-4 shadow-xs text-center space-y-1">
          <div className="text-lg font-extrabold text-[#18263A]">
            <FuriganaText text={payload.sampleJp} showFurigana={showFurigana} />
          </div>
          <p className="text-[11px] text-[#6E675A] italic">{payload.sampleRomaji}</p>
          <p className="text-xs font-bold text-[#15803D] pt-1">“{payload.sampleId}”</p>
        </div>
      )}

      {beat >= 2 && payload.deadlineNote && (
        <div className="animate-story-pop rounded-2xl bg-[#FFF7ED] dark:bg-[#7C2D12]/35 border border-[#FDBA74] dark:border-[#F97316]/45 p-3.5 text-xs font-bold text-[#9A3412] dark:text-[#FDBA74] leading-relaxed">
          {payload.deadlineNote}
        </div>
      )}
    </div>
  );
};

const CompareSpotlightRenderer: React.FC<{
  payload: CompareSpotlightPayload;
  beat: number;
  showFurigana: boolean;
}> = ({ payload, beat, showFurigana }) => {
  const leftAcc = ACCENT_STYLE[payload.left.accent];
  const rightAcc = ACCENT_STYLE[payload.right.accent];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2.5">
        {[
          { side: payload.left, acc: leftAcc, delay: 0 },
          { side: payload.right, acc: rightAcc, delay: 160 },
        ].map(({ side, acc, delay }, idx) => (
          <div
            key={idx}
            style={{ animationDelay: `${delay}ms` }}
            className={`animate-story-pop rounded-2xl bg-white border ${acc.border} ${acc.topBorder} p-3.5 shadow-xs space-y-1.5`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${acc.solid}`}>
                {side.badge}
              </span>
              <span className="text-xs font-extrabold text-[#18263A]">{side.title}</span>
            </div>
            <ul className="space-y-0.5 text-[11px] text-[#4C5564]">
              {side.points.map((pt, i) => (
                <li key={i}>• {pt}</li>
              ))}
            </ul>
            <div className="rounded-xl bg-[#F6F2EA] px-3 py-1.5 text-xs">
              <div className="font-bold text-[#18263A]">
                <FuriganaText text={side.exampleJp} showFurigana={showFurigana} />
              </div>
              <div className="text-[11px] text-[#5A544A]">{side.exampleId}</div>
            </div>
          </div>
        ))}
      </div>

      {beat >= 1 && payload.trapCheck && (
        <div className="animate-story-pop rounded-2xl bg-white border-2 border-[#EA580C]/60 p-3 shadow-xs space-y-1.5">
          <div className="flex items-center gap-2 rounded-xl bg-[#EAF3EE] px-3 py-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span className="text-xs font-extrabold text-[#18263A]">
              <FuriganaText text={payload.trapCheck.goodJp} showFurigana={showFurigana} />
            </span>
            <span className="text-[10px] font-bold text-[#15803D] ml-auto">
              {payload.trapCheck.goodSub}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-[#FBECEB] px-3 py-1.5">
            <XCircle className="w-4 h-4 text-[#C83E37] shrink-0" />
            <span className="text-xs font-bold text-[#9B2C26] line-through">
              <FuriganaText text={payload.trapCheck.badJp} showFurigana={showFurigana} />
            </span>
            <span className="text-[10px] font-bold text-[#C83E37] ml-auto">
              {payload.trapCheck.badSub}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

const KoSoADoStepRenderer: React.FC<{
  payload: KoSoADoStepPayload;
  beat: number;
  showFurigana: boolean;
}> = ({ payload, beat, showFurigana }) => {
  return (
    <div className="space-y-3">
      {/* 4 Color-Topped Cards */}
      <div className="grid grid-cols-4 gap-2">
        {payload.cards.map((c, i) => (
          <div
            key={i}
            style={{ animationDelay: `${i * 80}ms` }}
            className={`animate-story-pop rounded-xl bg-white border border-[#E5DEC9] ${
              ACCENT_STYLE[c.accent].topBorder
            } p-2 text-center shadow-xs`}
          >
            <div className={`text-sm font-black font-jp ${ACCENT_STYLE[c.accent].text}`}>
              {c.jp}
            </div>
            <div className="text-[10px] font-bold text-[#18263A] mt-0.5">{c.romaji}</div>
            <div className="text-[9px] text-[#6E675A] leading-tight mt-0.5">{c.meaning}</div>
          </div>
        ))}
      </div>

      {/* Formula Pairs (Step 3: この + 本) */}
      {payload.formulaPairs && beat >= 1 && (
        <div className="space-y-2">
          {payload.formulaPairs.map((pair, i) => (
            <div
              key={i}
              style={{ animationDelay: `${i * 150}ms` }}
              className={`animate-story-slide rounded-2xl bg-white border-2 ${
                ACCENT_STYLE[pair.accent].border
              } px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-xs`}
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{pair.emoji}</span>
                <div>
                  <div className="text-base font-extrabold text-[#18263A]">
                    <span className={ACCENT_STYLE[pair.accent].text}>{pair.leftJp}</span>
                    <span className="mx-1 text-[#968D7E]">+</span>
                    <FuriganaText text={pair.rightJp} showFurigana={showFurigana} />
                  </div>
                  <div className="text-[10px] text-[#6E675A]">{pair.romaji}</div>
                </div>
              </div>
              <span className="text-xs font-extrabold text-[#18263A]">= {pair.meaning}</span>
            </div>
          ))}
        </div>
      )}

      {/* Trap Alert Box (✅ あそこ vs ❌ あこ) */}
      {payload.trapAlert && beat >= (payload.formulaPairs ? 2 : 1) && (
        <div className="animate-story-pop rounded-2xl bg-white border-2 border-[#EA580C]/70 p-3 shadow-xs space-y-1.5">
          <div className="text-center text-xs font-extrabold text-[#C2410C]">
            {payload.trapAlert.title}
          </div>
          <div className="flex items-center justify-between rounded-xl bg-[#EAF3EE] px-3 py-1.5">
            <span className="inline-flex items-center gap-2 text-sm font-black text-[#18263A]">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <FuriganaText text={payload.trapAlert.goodJp} showFurigana={showFurigana} />
            </span>
            <span className="text-[11px] font-bold text-[#15803D]">
              {payload.trapAlert.goodSub}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-[#FBECEB] px-3 py-1.5">
            <span className="inline-flex items-center gap-2 text-sm font-black text-[#C83E37]">
              <XCircle className="w-4 h-4 text-[#C83E37]" />
              {payload.trapAlert.badJp}
            </span>
            <span className="text-[11px] font-bold text-[#C83E37]">
              {payload.trapAlert.badSub}
            </span>
          </div>
        </div>
      )}

      {/* Mini Dialog Card */}
      {payload.dialog && beat >= (payload.trapAlert ? 2 : 1) && (
        <div className="animate-story-slide rounded-2xl bg-white border border-[#E5DEC9] p-3.5 shadow-xs space-y-2.5">
          {payload.dialog.contextPills && (
            <div className="flex justify-center gap-2">
              {payload.dialog.contextPills.map((pill, i) => (
                <span
                  key={i}
                  className="px-2.5 py-0.5 rounded-full bg-[#F6F2EA] border border-[#E5DEC9] text-[10px] font-bold text-[#4C5564]"
                >
                  {pill}
                </span>
              ))}
            </div>
          )}

          {/* Question Bubble */}
          <div className="flex items-start gap-2">
            <span className="text-2xl shrink-0">🙋</span>
            <div className="flex-1 rounded-2xl rounded-tl-sm bg-[#EFF6FF] dark:bg-[#1E3A5F]/40 border border-[#93C5FD] px-3 py-2">
              <div className="text-sm font-extrabold text-[#18263A]">
                <FuriganaText text={payload.dialog.qJp} showFurigana={showFurigana} />
              </div>
              <div className="text-[10px] text-[#5A544A]">{payload.dialog.qRomaji}</div>
              <div className="text-[11px] font-bold text-[#1D4ED8] mt-0.5">
                {payload.dialog.qId}
              </div>
            </div>
            {payload.dialog.propEmoji && (
              <span className="text-2xl self-center shrink-0">{payload.dialog.propEmoji}</span>
            )}
          </div>

          {/* Hint Pill */}
          {payload.dialog.hintPill && beat >= 2 && (
            <div className="flex justify-center">
              <span className="animate-story-pop px-3 py-1 rounded-full bg-[#16A34A] text-white text-[10px] font-extrabold">
                {payload.dialog.hintPill}
              </span>
            </div>
          )}

          {/* Answer Bubble */}
          {payload.dialog.aJp && beat >= 3 && (
            <div className="animate-story-pop flex items-start justify-end gap-2">
              <div className="flex-1 rounded-2xl rounded-tr-sm bg-[#F0FDF4] dark:bg-[#14532D]/40 border border-[#86EFAC] px-3 py-2 text-right">
                <div className="text-sm font-extrabold text-[#18263A]">
                  <FuriganaText text={payload.dialog.aJp} showFurigana={showFurigana} />
                </div>
                <div className="text-[10px] text-[#5A544A]">{payload.dialog.aRomaji}</div>
                <div className="text-[11px] font-bold text-[#15803D] mt-0.5">
                  {payload.dialog.aId}
                </div>
              </div>
              <span className="text-2xl shrink-0">🧑</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const FormulaLessonRenderer: React.FC<{
  payload: FormulaLessonPayload;
  accent: StoryAccent;
  beat: number;
  showFurigana: boolean;
}> = ({ payload, accent, beat, showFurigana }) => {
  const acc = ACCENT_STYLE[accent];
  const blockColors: StoryAccent[] = ['blue', 'green', 'orange', 'purple'];

  return (
    <div className="space-y-3">
      {/* Main Pattern Card + Lego Formula Blocks */}
      <div className={`animate-story-pop rounded-2xl bg-white border ${acc.border} ${acc.topBorder} p-4 shadow-xs text-center space-y-2.5`}>
        <div className="text-lg sm:text-xl font-black text-[#18263A] leading-snug">
          <FuriganaText text={payload.patternJp} showFurigana={showFurigana} />
        </div>
        <div className={`inline-block px-3 py-0.5 rounded-full text-xs font-extrabold ${acc.softBg} ${acc.text}`}>
          {payload.meaning}
        </div>

        {/* Formula Lego Blocks */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
          {payload.formulaTokens.map((tok, i) => {
            const tokAcc = ACCENT_STYLE[blockColors[i % 4]];
            return (
              <React.Fragment key={i}>
                {i > 0 && <span className="text-xs font-black text-[#968D7E]">+</span>}
                <span
                  style={{ animationDelay: `${140 + i * 90}ms` }}
                  className={`animate-story-pop px-2.5 py-1 rounded-lg text-[11px] font-extrabold font-jp border ${tokAcc.softBg} ${tokAcc.border} ${tokAcc.text}`}
                >
                  {tok}
                </span>
              </React.Fragment>
            );
          })}
        </div>

        {payload.showAbbrLegend && (
          <p className="text-[10px] font-bold text-[#7E7668] pt-0.5">
            KB = Kata Benda · KK = Kata Kerja · KS = Kata Sifat
          </p>
        )}
      </div>

      {/* Explanation Insight */}
      {beat >= 1 && (
        <div className="animate-story-slide rounded-2xl bg-white border border-[#E5DEC9] px-3.5 py-3 shadow-xs">
          <p className="text-xs text-[#374151] leading-relaxed font-medium">
            {payload.explanation}
          </p>
        </div>
      )}

      {/* Animated Example Dialog Bubble */}
      {beat >= 2 && payload.example && (
        <div className="animate-story-pop rounded-2xl bg-white border-2 border-[#2563EB]/40 p-3.5 shadow-xs space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="text-2xl shrink-0">🗣️</span>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-extrabold text-[#18263A]">
                  <FuriganaText text={payload.example.japanese} showFurigana={showFurigana} />
                </div>
                <p className="text-[11px] text-[#6E675A] italic mt-0.5">
                  {payload.example.romaji}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => speakJapanese(stripFurigana(payload.example!.japanese), 0.9, true)}
              className="p-1.5 rounded-lg bg-[#F6F2EA] text-[#18263A] hover:text-[#C83E37] cursor-pointer shrink-0"
              title="Putar ulang kalimat Jepang"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {beat >= 3 && (
            <div className="animate-story-pop rounded-xl bg-[#EAF3EE] px-3 py-1.5 text-xs font-bold text-[#224737]">
              🇮🇩 {payload.example.indonesian}
            </div>
          )}
        </div>
      )}

      {/* Caution / Note Pill */}
      {beat >= 3 && payload.caution && (
        <div className="animate-story-pop rounded-2xl bg-[#FFF7ED] dark:bg-[#7C2D12]/35 border border-[#FDBA74] dark:border-[#F97316]/45 px-3.5 py-2.5 text-[11px] font-bold text-[#9A3412] dark:text-[#FDBA74] leading-relaxed">
          ⚠️ {payload.caution}
        </div>
      )}
    </div>
  );
};

const TeFormGroupsRenderer: React.FC<{
  payload: TeFormGroupsPayload;
  beat: number;
  showFurigana: boolean;
}> = ({ payload, beat, showFurigana }) => {
  return (
    <div className="space-y-2.5">
      {payload.groups.map((grp, i) => {
        if (i === 1 && beat < 1) return null;
        if (i === 2 && beat < 2) return null;
        const acc = ACCENT_STYLE[grp.accent];
        return (
          <div
            key={i}
            className={`animate-story-pop rounded-2xl bg-white border ${acc.border} ${acc.topBorder} p-3 shadow-xs space-y-1.5`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-extrabold ${acc.text}`}>{grp.title}</span>
            </div>
            <p className="text-[11px] font-bold text-[#18263A] font-jp">{grp.rule}</p>
            <div className="flex flex-wrap gap-1.5">
              {grp.examples.map((ex, j) => (
                <span
                  key={j}
                  className="text-[11px] px-2 py-0.5 rounded-lg bg-[#F6F2EA] text-[#18263A] font-bold"
                >
                  <FuriganaText text={ex.from} showFurigana={showFurigana} /> →{' '}
                  <span className={acc.text}>
                    <FuriganaText text={ex.to} showFurigana={showFurigana} />
                  </span>
                </span>
              ))}
            </div>
          </div>
        );
      })}

      {beat >= 2 && (
        <div className="animate-story-pop rounded-xl bg-[#FBECEB] border border-[#ECC1BE] px-3.5 py-2 text-xs font-extrabold text-[#9B2C26] text-center">
          <FuriganaText text={payload.exceptionNote} showFurigana={showFurigana} />
        </div>
      )}
    </div>
  );
};

const SummaryMatrixRenderer: React.FC<{
  payload: SummaryMatrixPayload;
  beat: number;
  showFurigana: boolean;
}> = ({ payload, beat, showFurigana }) => {
  const isWide4Col = payload.columns.length === 4;

  return (
    <div className="space-y-3">
      <div className="animate-story-zoom rounded-2xl bg-white border border-[#E5DEC9] p-3.5 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="py-1.5 pr-2 text-[10px] font-bold text-[#8C8474]" />
              {payload.columns.map((col, i) => (
                <th key={i} className={`py-1.5 px-1 ${isWide4Col ? 'text-center' : 'text-left'}`}>
                  <span
                    className={`inline-block px-2.5 py-1 rounded-lg text-xs font-black ${
                      col.accent ? ACCENT_STYLE[col.accent].solid : 'bg-[#18263A] text-white'
                    }`}
                  >
                    {col.label}
                  </span>
                  {col.sub && (
                    <span className="block text-[9px] font-bold text-[#6E675A] mt-0.5">
                      {col.sub}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE9DC]">
            {payload.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                style={{ animationDelay: `${rIdx * 110}ms` }}
                className="animate-story-slide"
              >
                <td className="py-2 pr-2 text-[10px] font-extrabold text-[#7E7668] whitespace-nowrap align-middle">
                  {row.rowLabel}
                </td>
                {row.cells.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`py-2 px-1 text-xs font-extrabold align-middle ${
                      isWide4Col ? 'text-center' : 'text-left'
                    } ${cell.accent ? ACCENT_STYLE[cell.accent].text : 'text-[#18263A]'}`}
                  >
                    <FuriganaText text={cell.text} showFurigana={showFurigana} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {beat >= 0 && (
        <div className="animate-story-pop rounded-xl bg-[#EAF3EE] border border-[#BFD8CA] px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-[#224737]">
          <Sparkles className="w-4 h-4 text-[#16A34A] shrink-0" />
          <span>{payload.footerTip}</span>
        </div>
      )}
    </div>
  );
};
