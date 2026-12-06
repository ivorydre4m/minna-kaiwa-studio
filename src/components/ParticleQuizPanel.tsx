import React, { useMemo, useState } from 'react';
import {
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  Lightbulb,
  Flame,
  BookOpen,
} from 'lucide-react';
import { FuriganaText } from './FuriganaText';
import { PARTICLE_CLOZE_QUIZ, ParticleClozeItem } from '../data/particleQuizData';
import { SessionRecord } from '../data/types';
import { speakJapanese } from '../services/api';

interface ParticleQuizPanelProps {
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

type LevelFilter = 'all' | 'N5' | 'N4';

interface PreparedCloze {
  item: ParticleClozeItem;
  shuffledOptions: string[];
}

interface ReviewEntry {
  item: ParticleClozeItem;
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

export const ParticleQuizPanel: React.FC<ParticleQuizPanelProps> = ({
  onSaveSession,
  onRecordWordAttempt,
}) => {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [count, setCount] = useState<number>(10);
  const [showHint, setShowHint] = useState<boolean>(true);
  const [showFurigana, setShowFurigana] = useState<boolean>(true);

  const [questions, setQuestions] = useState<PreparedCloze[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [finished, setFinished] = useState<boolean>(false);

  const filteredPool = useMemo(() => {
    if (levelFilter === 'all') return PARTICLE_CLOZE_QUIZ;
    return PARTICLE_CLOZE_QUIZ.filter((q) => q.level === levelFilter);
  }, [levelFilter]);

  const current = questions[currentIdx];

  const startQuiz = () => {
    const picked = shuffle(filteredPool).slice(0, Math.min(count, filteredPool.length));
    const prepared: PreparedCloze[] = picked.map((item) => ({
      item,
      shuffledOptions: shuffle(item.options),
    }));
    setQuestions(prepared);
    setCurrentIdx(0);
    setSelected(null);
    setStreak(0);
    setBestStreak(0);
    setReviews([]);
    setFinished(false);
  };

  const handleChoose = (opt: string) => {
    if (!current || selected !== null) return;
    const ok = opt === current.item.answer;
    setSelected(opt);

    if (ok) {
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }

    setReviews((prev) => [...prev, { item: current.item, chosen: opt, isCorrect: ok }]);

    onRecordWordAttempt({
      word: `Partikel ${current.item.answer}`,
      reading: current.item.answer,
      meaning: current.item.functionHint,
      bab: current.item.bab,
      category: 'partikel',
      isCorrect: ok,
    });
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      const correctTotal = reviews.filter((r) => r.isCorrect).length;
      const pct = Math.round((correctTotal / questions.length) * 100);
      const lvlLabel = levelFilter === 'all' ? 'N5–N4' : levelFilter;

      onSaveSession({
        type: 'partikel',
        score: pct,
        subLabel: `Partikel Cloze · ${lvlLabel} (${questions.length} soal)`,
        summary: `Benar ${correctTotal}/${questions.length} partikel · Best Streak ${bestStreak}.`,
      });
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelected(null);
    }
  };

  const resetToSetup = () => {
    setQuestions([]);
    setFinished(false);
    setSelected(null);
    setReviews([]);
  };

  // ==================== SETUP ====================
  if (questions.length === 0) {
    const n5Count = PARTICLE_CLOZE_QUIZ.filter((q) => q.level === 'N5').length;
    const n4Count = PARTICLE_CLOZE_QUIZ.filter((q) => q.level === 'N4').length;

    return (
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 space-y-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#C83E37]">
            Isian Partikel Kontekstual (助詞クイズ)
          </span>
          <h3 className="text-lg font-extrabold text-[#18263A] mt-0.5">
            Latih Ketepatan Partikel は / が / を / に / で / へ / ので / しか
          </h3>
          <p className="text-xs text-[#6E675A] mt-1 leading-relaxed">
            Lengkapi bagian rumpang pada kalimat bahasa Jepang alami lengkap dengan petunjuk fungsi,
            Furigana, audio pelafalan 0-kuota, dan penjelasan instan.
          </p>
        </div>

        {/* Level Picker */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-2">
            1. Pilih Level Soal
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'all' as LevelFilter, label: `Semua Level (${PARTICLE_CLOZE_QUIZ.length})`, sub: 'Campuran N5 & N4' },
              { id: 'N5' as LevelFilter, label: `Khusus N5 (${n5Count})`, sub: 'Bab 1–25 · Partikel Inti' },
              { id: 'N4' as LevelFilter, label: `Khusus N4 (${n4Count})`, sub: 'Bab 26–50 · しか, ので, のに' },
            ].map((lvl) => {
              const active = levelFilter === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setLevelFilter(lvl.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                      : 'bg-white text-[#18263A] border-[#E0D8C5] hover:border-[#18263A]/40'
                  }`}
                >
                  <div className="text-xs font-extrabold">{lvl.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      active ? 'text-[#D8A85B]' : 'text-[#6E675A]'
                    }`}
                  >
                    {lvl.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Count & Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#ECE5D5]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#6E675A]">Jumlah Soal:</span>
            {[10, 15, 20, 40].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCount(n)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  count === n
                    ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                    : 'bg-white text-[#414B59] border-[#E0D8C5]'
                }`}
              >
                {n === 40 ? 'Semua' : `${n} Soal`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4C5564] cursor-pointer">
              <input
                type="checkbox"
                checked={showHint}
                onChange={(e) => setShowHint(e.target.checked)}
                className="rounded border-[#DDD5C3] text-[#18263A]"
              />
              Petunjuk Fungsi (💡)
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4C5564] cursor-pointer">
              <input
                type="checkbox"
                checked={showFurigana}
                onChange={(e) => setShowFurigana(e.target.checked)}
                className="rounded border-[#DDD5C3] text-[#18263A]"
              />
              Furigana
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={startQuiz}
            className="px-6 py-3 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] font-bold text-sm inline-flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#D8A85B]" />
            Mulai Latihan Partikel ({Math.min(count, filteredPool.length)} Soal)
          </button>
        </div>
      </div>
    );
  }

  // ==================== RESULT ====================
  if (finished) {
    const correctTotal = reviews.filter((r) => r.isCorrect).length;
    const pct = Math.round((correctTotal / questions.length) * 100);
    const missed = reviews.filter((r) => !r.isCorrect);

    return (
      <div className="space-y-5">
        <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF3EE] text-[#2F5B46] text-xs font-bold mb-3">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Latihan Partikel Selesai · 0 Kuota API
          </div>
          <div className="text-5xl font-extrabold text-[#18263A] font-serif-jp">
            {pct}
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
              className="px-5 py-2.5 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ulangi Latihan
            </button>
            <button
              type="button"
              onClick={resetToSetup}
              className="px-5 py-2.5 rounded-xl bg-white border border-[#DDD5C3] text-[#18263A] text-xs font-bold cursor-pointer"
            >
              Ubah Level / Pengaturan
            </button>
          </div>
        </div>

        {missed.length > 0 && (
          <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
            <h4 className="text-sm font-extrabold text-[#18263A] mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#C83E37]" />
              Review Partikel yang Salah ({missed.length})
            </h4>
            <div className="space-y-3">
              {missed.map((m, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-white border border-[#E5DEC9] flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-base font-bold text-[#18263A]">
                      <FuriganaText text={m.item.fullSentence} showFurigana={showFurigana} />
                    </div>
                    <p className="text-xs text-[#6E675A]">{m.item.indonesian}</p>
                    <p className="text-xs text-[#4C5564]">
                      Kamu pilih <span className="text-[#C83E37] font-bold">{m.chosen}</span> ·
                      Benar: <span className="text-[#2F5B46] font-extrabold">{m.item.answer}</span> —{' '}
                      {m.item.explanation}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(m.item.fullSentence, 0.9, true)}
                    className="p-2 rounded-lg bg-[#F6F2EA] text-[#18263A] cursor-pointer shrink-0"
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

  // ==================== ACTIVE CLOZE ====================
  const progressPct = Math.round(((currentIdx + (selected ? 1 : 0)) / questions.length) * 100);
  const parts = current.item.sentenceWithBlank.split('___');
  const isRight = selected === current.item.answer;

  return (
    <div className="space-y-4">
      {/* Progress */}
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-extrabold text-[#18263A]">
              Soal {currentIdx + 1} / {questions.length}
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

      {/* Question Card */}
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F6F2EA] border border-[#E5DEC9] text-[#4C5564]">
              Bab {current.item.bab} · {current.item.level}
            </span>
          </div>

          {showHint && (
            <span className="text-xs font-semibold px-3 py-1 rounded-lg bg-[#F7F0E2] border border-[#E6D5B4] text-[#7A541C] inline-flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5" />
              Fungsi: {current.item.functionHint}
            </span>
          )}
        </div>

        {/* Sentence with blank slot */}
        <div className="text-center py-5">
          <div className="text-2xl sm:text-3xl font-extrabold text-[#18263A] leading-relaxed">
            <FuriganaText text={parts[0] || ''} showFurigana={showFurigana} />
            <span
              className={`inline-flex items-center justify-center min-w-[3.2rem] mx-1.5 px-3 py-0.5 rounded-xl border-2 font-jp align-baseline transition-all ${
                selected === null
                  ? 'border-dashed border-[#C83E37] bg-[#FBECEB]/50 text-[#C83E37]'
                  : isRight
                  ? 'border-[#2F5B46] bg-[#EAF3EE] text-[#224737]'
                  : 'border-[#2F5B46] bg-[#EAF3EE] text-[#224737]'
              }`}
            >
              {selected === null ? '？' : current.item.answer}
            </span>
            <FuriganaText text={parts[1] || ''} showFurigana={showFurigana} />
          </div>

          <p className="text-sm text-[#5A544A] mt-3 font-medium">
            “{current.item.indonesian}”
          </p>
        </div>

        {/* 4 Particle Options */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          {current.shuffledOptions.map((opt) => {
            const isChosen = selected === opt;
            const isOptRight = opt === current.item.answer;
            let style =
              'bg-white border-[#DDD5C3] text-[#18263A] hover:border-[#18263A] hover:bg-[#F9F6EE]';

            if (selected !== null) {
              if (isOptRight) {
                style = 'bg-[#EAF3EE] border-[#2F5B46] text-[#224737] ring-1 ring-[#2F5B46]';
              } else if (isChosen) {
                style = 'bg-[#FBECEB] border-[#C83E37] text-[#9B2C26]';
              } else {
                style = 'bg-white border-[#E5DEC9] text-[#8C8474] opacity-55';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={selected !== null}
                onClick={() => handleChoose(opt)}
                className={`py-4 px-3 rounded-xl border text-2xl font-extrabold font-jp transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-default ${style}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* Feedback */}
        {selected !== null && (
          <div
            className={`mt-5 p-4 rounded-xl border ${
              isRight ? 'bg-[#EAF3EE] border-[#BFD8CA]' : 'bg-[#FBECEB] border-[#ECC1BE]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {isRight ? (
                  <CheckCircle2 className="w-5 h-5 text-[#2F5B46]" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#C83E37]" />
                )}
                <span
                  className={`text-sm font-extrabold ${
                    isRight ? 'text-[#224737]' : 'text-[#9B2C26]'
                  }`}
                >
                  {isRight
                    ? `Tepat! Partikel 「${current.item.answer}」`
                    : `Kurang Tepat — Partikel yang benar adalah 「${current.item.answer}」`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => speakJapanese(current.item.fullSentence, 0.9, true)}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#DDD5C3] text-xs font-bold text-[#18263A] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#C83E37]" />
                Dengar Kalimat
              </button>
            </div>

            <p className="text-xs text-[#5A544A] italic mt-2">{current.item.romaji}</p>
            <p className="text-xs text-[#374151] mt-1 leading-relaxed">
              <strong>Penjelasan:</strong> {current.item.explanation}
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
