import React, { useEffect, useState } from 'react';
import {
  Volume2,
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { DariAwalExamQuestion } from '../data/dariAwalExam';
import { speakJapaneseNeural } from '../services/api';

interface DariAwalExamPanelProps {
  title: string;
  subtitle: string;
  questions: DariAwalExamQuestion[];
  passPercent: number;
  isStageExam: boolean;
  stageNumber?: number;
  nextStageTitle?: string;
  onComplete: (result: { correct: number; total: number; passed: boolean }) => void;
  onRetry: () => void;
  onExit: () => void;
  onGoNextStage?: () => void;
}

export const DariAwalExamPanel: React.FC<DariAwalExamPanelProps> = ({
  title,
  subtitle,
  questions,
  passPercent,
  isStageExam,
  stageNumber,
  nextStageTitle,
  onComplete,
  onRetry,
  onExit,
  onGoNextStage,
}) => {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const current = questions[idx];

  // Reset when question set regenerates
  useEffect(() => {
    setIdx(0);
    setSelected(null);
    setCorrectCount(0);
    setFinished(false);
  }, [questions]);

  const playAudio = async (text: string) => {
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

  // Auto-play audio for dedicated listening questions
  useEffect(() => {
    if (!finished && current?.audioText && current.prompt.startsWith('🔊')) {
      playAudio(current.audioText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, finished, current?.id]);

  if (!current && !finished) {
    return null;
  }

  const handleSelect = (option: string) => {
    if (selected !== null || !current) return;
    setSelected(option);
    if (option === current.answer) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setSelected(null);
    } else {
      const total = questions.length;
      const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      const passed = pct >= passPercent;
      setFinished(true);
      onComplete({ correct: correctCount, total, passed });
    }
  };

  if (finished) {
    const total = questions.length;
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const passed = pct >= passPercent;

    return (
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6 sm:p-8 text-center space-y-5">
        <div
          className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center border-2 ${
            passed
              ? 'bg-[#EAF3EE] text-[#2F5B46] border-[#BFD8CA]'
              : 'bg-[#FBECEB] text-[#A8322C] border-[#ECC1BE]'
          }`}
        >
          {passed ? <Trophy className="w-8 h-8" /> : <RotateCcw className="w-8 h-8" />}
        </div>

        <div>
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
              passed
                ? 'bg-[#EAF3EE] text-[#2F5B46]'
                : 'bg-[#FBECEB] text-[#A8322C]'
            }`}
          >
            {passed ? (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                {isStageExam ? 'Lulus! Tahap Berikutnya Terbuka!' : 'Latihan Selesai dengan Baik!'}
              </>
            ) : (
              <>Belum Mencapai Target {passPercent}%</>
            )}
          </div>

          <h3 className="text-2xl font-extrabold text-[#18263A] mt-3">
            Skor Kamu: {correctCount} / {total} ({pct}%)
          </h3>

          <p className="text-sm text-[#5A544A] mt-1.5 max-w-md mx-auto">
            {passed
              ? isStageExam && nextStageTitle
                ? `Keren! Kamu resmi lulus Tahap ${stageNumber} dan membuka akses ke ${nextStageTitle}.`
                : 'Pemahaman kamu sudah mantap! Kamu bisa lanjut ke materi atau ujian naik tahap.'
              : `Butuh minimal ${Math.ceil((passPercent / 100) * total)} jawaban benar (${passPercent}%) untuk membuka tahap selanjutnya. Yuk coba lagi, soalnya langsung diacak baru!`}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {passed && isStageExam && onGoNextStage && nextStageTitle && (
            <button
              type="button"
              onClick={onGoNextStage}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2F5B46] hover:bg-[#244A38] text-white text-sm font-extrabold shadow-sm cursor-pointer"
            >
              <span>Lanjut ke {nextStageTitle}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C83E37] hover:bg-[#B2342E] text-white text-sm font-extrabold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {passed ? 'Ulangi untuk Nilai 100%' : 'Coba Ujian Lagi'}
          </button>

          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-[#F6F2EA] text-[#18263A] border border-[#DFD7C5] text-sm font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Materi
          </button>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((idx + (selected ? 1 : 0)) / questions.length) * 100);
  const isRight = selected === current.answer;

  return (
    <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#C83E37]">
            <ShieldCheck className="w-3.5 h-3.5" />
            {title}
          </div>
          <p className="text-xs text-[#6E675A] mt-0.5">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#DFD7C5] text-xs font-bold text-[#5A544A] hover:text-[#18263A] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Keluar
        </button>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-[#18263A]">
            Soal {idx + 1} dari {questions.length}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[#2F5B46]">Benar: {correctCount}</span>
            <span className="text-[#8E6528] bg-[#F7F0E2] px-2 py-0.5 rounded-md text-[11px]">
              Syarat Lulus ≥ {passPercent}%
            </span>
          </div>
        </div>
        <div className="w-full h-2.5 rounded-full bg-[#ECE5D5] overflow-hidden">
          <div
            className="h-full bg-[#C83E37] rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl bg-[#F9F6EE] border border-[#E5DEC9] p-5 sm:p-6 text-center space-y-3">
        <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#DFD7C5] text-[#6E675A]">
          {current.badge}
        </span>

        <div
          className={`font-extrabold text-[#18263A] font-jp ${
            current.isLargeKana ? 'text-5xl sm:text-6xl py-2' : 'text-xl sm:text-2xl'
          }`}
        >
          {current.prompt}
        </div>

        {current.subPrompt && (
          <p className="text-xs sm:text-sm text-[#5A544A] max-w-lg mx-auto">{current.subPrompt}</p>
        )}

        {current.audioText && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => playAudio(current.audioText!)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] text-xs font-bold cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#D8A85B]" />
              {speaking ? 'Memutar Suara...' : 'Putar Audio Jepang'}
            </button>
          </div>
        )}
      </div>

      {/* 4 Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {current.options.map((opt) => {
          const isPicked = selected === opt;
          const isAnswer = opt === current.answer;
          let cls =
            'bg-white text-[#18263A] border-[#DFD7C5] hover:border-[#18263A]/50 hover:bg-[#F9F6EE]';

          if (selected !== null) {
            if (isAnswer) {
              cls = 'bg-[#EAF3EE] text-[#274F3D] border-[#2F5B46] ring-2 ring-[#2F5B46]/20';
            } else if (isPicked && !isAnswer) {
              cls = 'bg-[#FBECEB] text-[#A8322C] border-[#C83E37]';
            } else {
              cls = 'bg-white/60 text-[#8C8474] border-[#E5DEC9] opacity-65';
            }
          }

          return (
            <button
              key={opt}
              type="button"
              disabled={selected !== null}
              onClick={() => handleSelect(opt)}
              className={`p-4 rounded-xl border-2 text-left font-bold text-sm sm:text-base font-jp transition-all flex items-center justify-between gap-2 ${cls} ${
                selected === null ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              <span>{opt}</span>
              {selected !== null && isAnswer && (
                <CheckCircle2 className="w-5 h-5 text-[#2F5B46] shrink-0" />
              )}
              {selected !== null && isPicked && !isAnswer && (
                <XCircle className="w-5 h-5 text-[#C83E37] shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation & Next Button */}
      {selected !== null && (
        <div
          className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isRight
              ? 'bg-[#EAF3EE] border-[#BFD8CA] text-[#274F3D]'
              : 'bg-[#FBECEB] border-[#ECC1BE] text-[#9B2C26]'
          }`}
        >
          <div className="text-xs sm:text-sm space-y-0.5">
            <p className="font-extrabold">
              {isRight ? 'Benar sekali! すごい！' : `Kurang tepat — jawaban benar: ${current.answer}`}
            </p>
            <p className="opacity-90 leading-relaxed">{current.explanation}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] text-xs sm:text-sm font-extrabold shrink-0 cursor-pointer"
          >
            <span>{idx + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Hasil Ujian'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
