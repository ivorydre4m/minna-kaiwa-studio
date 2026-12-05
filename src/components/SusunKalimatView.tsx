import React, { useMemo, useState } from 'react';
import {
  Puzzle,
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
  AlertCircle,
  Sparkles,
  ArrowLeftRight,
} from 'lucide-react';
import { ChapterRangeSelector } from './ChapterRangeSelector';
import { FuriganaText, stripFurigana } from './FuriganaText';
import { getChaptersInRange } from '../data/minnaSyllabus';
import { SessionRecord, SusunDirection, SusunQuestion } from '../data/types';
import { generateSusunQuestions, speakJapanese } from '../services/api';

interface SusunKalimatViewProps {
  fromBab: number;
  toBab: number;
  onChangeBab: (from: number, to: number) => void;
  apiKey: string;
  chatModel: string;
  onSaveSession: (record: Omit<SessionRecord, 'id' | 'timestamp'>) => void;
  onOpenSettings: () => void;
}

interface TileItem {
  uid: string;
  text: string;
}

function shuffleTiles(tokens: string[]): TileItem[] {
  const items = tokens.map((text, idx) => ({ uid: `${idx}-${text}`, text }));
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  if (items.length > 1 && items.every((it, i) => it.text === tokens[i])) {
    [items[0], items[1]] = [items[1], items[0]];
  }
  return items;
}

function normalizeIndonesian(str: string): string {
  return str
    .toLowerCase()
    .replace(/[.,!?'"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const SusunKalimatView: React.FC<SusunKalimatViewProps> = ({
  fromBab,
  toBab,
  onChangeBab,
  apiKey,
  chatModel,
  onSaveSession,
  onOpenSettings,
}) => {
  const [direction, setDirection] = useState<SusunDirection>('id-to-jp');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [showFurigana, setShowFurigana] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const [questions, setQuestions] = useState<SusunQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedTiles, setSelectedTiles] = useState<TileItem[]>([]);
  const [checkedStatus, setCheckedStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [finished, setFinished] = useState<boolean>(false);

  const currentQuestion = questions[currentIdx];

  const shuffledPool = useMemo(() => {
    if (!currentQuestion) return [];
    return shuffleTiles(currentQuestion.correctTokens);
  }, [currentQuestion]);

  const remainingPool = useMemo(() => {
    const usedIds = new Set(selectedTiles.map((t) => t.uid));
    return shuffledPool.filter((t) => !usedIds.has(t.uid));
  }, [shuffledPool, selectedTiles]);

  const startQuiz = async () => {
    setLoading(true);
    setError('');
    setFinished(false);
    setCorrectCount(0);
    setCurrentIdx(0);
    setSelectedTiles([]);
    setCheckedStatus('idle');

    try {
      const chapters = getChaptersInRange(fromBab, toBab);
      const focus = chapters.slice(-6);
      const syllabusSummary = focus
        .map(
          (c) =>
            `Bab ${c.chapter} (${c.title}): Bunpou: ${c.bunpou.join(' | ')}; Kotoba: ${c.kotoba
              .slice(0, 8)
              .map((k) => `${k.kanji ? `${k.kanji}(${k.kana})` : k.kana}=${k.meaning}`)
              .join(', ')}`
        )
        .join('\n');

      const generated = await generateSusunQuestions({
        fromBab,
        toBab,
        count: questionCount,
        direction,
        syllabusSummary,
        apiKey,
        model: chatModel,
      });

      if (generated.length === 0) {
        throw new Error('Tidak ada soal yang dihasilkan. Silakan coba lagi.');
      }

      setQuestions(generated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat kuis susun kalimat.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheck = () => {
    if (!currentQuestion || selectedTiles.length === 0 || checkedStatus !== 'idle') return;

    let isMatch = false;
    if (currentQuestion.direction === 'id-to-jp') {
      const userBuilt = stripFurigana(selectedTiles.map((t) => t.text).join('')).replace(/\s+/g, '');
      const expected = stripFurigana(currentQuestion.correctTokens.join('')).replace(/\s+/g, '');
      isMatch = userBuilt === expected;
    } else {
      const userBuilt = normalizeIndonesian(selectedTiles.map((t) => t.text).join(' '));
      const expected = normalizeIndonesian(currentQuestion.correctTokens.join(' '));
      isMatch = userBuilt === expected;
    }

    if (isMatch) {
      setCheckedStatus('correct');
      setCorrectCount((c) => c + 1);
    } else {
      setCheckedStatus('wrong');
    }
    speakJapanese(currentQuestion.japaneseSentence, 0.95);
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      const finalScore = Math.round((correctCount / questions.length) * 100);
      const dirLabel = direction === 'id-to-jp' ? 'ID→JP' : 'JP→ID';
      setFinished(true);
      onSaveSession({
        type: 'susun',
        score: finalScore,
        subLabel: `Susun ${dirLabel} · Bab ${fromBab}–${toBab} (${questions.length} soal)`,
        summary: `Menjawab benar ${correctCount} dari ${questions.length} soal (${dirLabel}) bunpou Bab ${fromBab}–${toBab}.`,
      });
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedTiles([]);
      setCheckedStatus('idle');
    }
  };

  const resetToSetup = () => {
    setQuestions([]);
    setFinished(false);
    setSelectedTiles([]);
    setCheckedStatus('idle');
    setError('');
  };

  // FINISHED SUMMARY SCREEN
  if (finished && questions.length > 0) {
    const score = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="max-w-2xl mx-auto bg-[#FCFBF7] rounded-2xl border-2 border-[#18263A] p-6 sm:p-8 text-center space-y-5 shadow-md">
        <div className="inline-block hanko-stamp px-5 py-3 rounded-xl bg-[#FBECEB]/60">
          <span className="block text-3xl font-extrabold leading-none">{score}点</span>
          <span className="block text-[10px] font-bold uppercase tracking-wider mt-1">
            Skor Akhir
          </span>
        </div>
        <div>
          <h3 className="font-serif-jp text-2xl font-extrabold text-[#18263A]">
            Latihan Susun Kalimat Selesai!
          </h3>
          <p className="text-sm text-[#5A544A] mt-1">
            Mode{' '}
            <strong>
              {direction === 'id-to-jp' ? 'Indonesia → Jepang' : 'Jepang → Indonesia'}
            </strong>
            : benar <strong className="text-[#3A6B54]">{correctCount}</strong> dari{' '}
            <strong>{questions.length}</strong> soal (Bab {fromBab}–{toBab}).
          </p>
          <p className="text-xs text-[#7E7668] mt-1">
            Skor telah otomatis dicatat ke <strong>Progres & Grafik</strong>.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={startQuiz}
            className="px-5 py-2.5 rounded-xl bg-[#C83E37] hover:bg-[#B2322C] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Buat Soal Baru
          </button>
          <button
            type="button"
            onClick={resetToSetup}
            className="px-5 py-2.5 rounded-xl bg-[#18263A] hover:bg-[#233652] text-[#FCFBF7] text-xs font-bold cursor-pointer"
          >
            Ganti Mode / Bab
          </button>
        </div>
      </div>
    );
  }

  // ACTIVE QUIZ SCREEN
  if (questions.length > 0 && currentQuestion) {
    const isIdToJp = currentQuestion.direction === 'id-to-jp';
    const progressPct = Math.round(
      ((currentIdx + (checkedStatus !== 'idle' ? 1 : 0)) / questions.length) * 100
    );

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Quiz Top Bar */}
        <div className="bg-[#18263A] text-[#FCFBF7] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#D8A85B]">
              Soal {currentIdx + 1} dari {questions.length} · Minna Bab {currentQuestion.bab} ·{' '}
              {isIdToJp ? 'ID → JP' : 'JP → ID'}
            </p>
            <p className="text-xs text-[#CBD6E6] mt-0.5 font-jp">
              Target Bunpou: <strong className="text-white">{currentQuestion.bunpouPattern}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFurigana((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                showFurigana
                  ? 'bg-[#C83E37] text-white border-transparent'
                  : 'bg-white/10 text-[#B6C6DC] border-white/15'
              }`}
            >
              Furigana
            </button>
            <button
              type="button"
              onClick={resetToSetup}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 rounded-full bg-[#E5DEC9] overflow-hidden">
          <div
            className="h-full bg-[#3A6B54] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Prompt Card */}
        <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#7E7668]">
                {isIdToJp
                  ? 'Susun dalam Bahasa Jepang:'
                  : 'Susun Terjemahan Bahasa Indonesianya:'}
              </span>
              {isIdToJp ? (
                <h3 className="text-lg sm:text-xl font-extrabold text-[#18263A]">
                  &ldquo;{currentQuestion.promptText}&rdquo;
                </h3>
              ) : (
                <h3 className="text-xl sm:text-2xl font-bold text-[#18263A] pt-1">
                  <FuriganaText text={currentQuestion.promptText} showFurigana={showFurigana} />
                </h3>
              )}
            </div>
            <button
              type="button"
              onClick={() => speakJapanese(currentQuestion.japaneseSentence, 0.88)}
              className="px-3 py-2 rounded-xl bg-[#F7F0E2] border border-[#E6D5B4] text-[#8E6528] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#EFE3CA] cursor-pointer shrink-0"
              title="Dengar pelafalan kalimat Jepang"
            >
              <Volume2 className="w-3.5 h-3.5" />
              {isIdToJp ? 'Bantuan Suara' : 'Dengar Kalimat'}
            </button>
          </div>

          {/* Drop Zone */}
          <div className="min-h-[82px] rounded-2xl bg-white border-2 border-dashed border-[#D5CCB8] p-3.5 flex flex-wrap items-center gap-2">
            {selectedTiles.length === 0 ? (
              <span className="text-xs text-[#968D7E] m-auto">
                {isIdToJp
                  ? 'Klik potongan kata Jepang di bawah untuk menyusun kalimat...'
                  : 'Klik potongan kata Indonesia di bawah untuk menyusun terjemahan...'}
              </span>
            ) : (
              selectedTiles.map((tile) => (
                <button
                  key={tile.uid}
                  type="button"
                  disabled={checkedStatus !== 'idle'}
                  onClick={() =>
                    setSelectedTiles((prev) => prev.filter((t) => t.uid !== tile.uid))
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#18263A] text-[#FCFBF7] text-sm font-semibold shadow-xs hover:bg-[#C83E37] transition-colors cursor-pointer disabled:cursor-default"
                >
                  {isIdToJp ? (
                    <FuriganaText
                      text={tile.text}
                      showFurigana={showFurigana}
                      className="[&_rt]:text-[#F4DCAC]"
                    />
                  ) : (
                    tile.text
                  )}
                </button>
              ))
            )}
          </div>

          {/* Scrambled Word Tile Bank */}
          <div className="flex flex-wrap gap-2 pt-1">
            {remainingPool.map((tile) => (
              <button
                key={tile.uid}
                type="button"
                disabled={checkedStatus !== 'idle'}
                onClick={() => setSelectedTiles((prev) => [...prev, tile])}
                className="px-3.5 py-2 rounded-xl bg-white border border-[#DDD5C3] hover:border-[#18263A] hover:bg-[#F6F2EA] text-[#18263A] text-sm font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-40"
              >
                {isIdToJp ? (
                  <FuriganaText text={tile.text} showFurigana={showFurigana} />
                ) : (
                  tile.text
                )}
              </button>
            ))}
          </div>

          {/* Feedback Panel */}
          {checkedStatus !== 'idle' && (
            <div
              className={`rounded-2xl p-4 border space-y-2 ${
                checkedStatus === 'correct'
                  ? 'bg-[#EAF3EE] border-[#BFD8CA] text-[#224737]'
                  : 'bg-[#FBECEB] border-[#ECC1BE] text-[#8F2822]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-extrabold flex items-center gap-1.5">
                  {checkedStatus === 'correct' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#3A6B54]" />
                      Benar! Susunan kalimat tepat!
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-[#C83E37]" />
                      Belum tepat — ini susunan yang benar:
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => speakJapanese(currentQuestion.japaneseSentence, 0.9)}
                  className="px-2.5 py-1 rounded-lg bg-white/80 text-[#18263A] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#C83E37]" /> Dengar
                </button>
              </div>
              <p className="text-base font-bold text-[#18263A]">
                <FuriganaText text={currentQuestion.japaneseSentence} showFurigana />
              </p>
              <p className="text-xs text-[#C83E37] font-medium">{currentQuestion.romaji}</p>
              <p className="text-xs font-bold text-[#18263A]">
                Arti: {currentQuestion.indonesianSentence}
              </p>
              <p className="text-xs text-[#4C5564] pt-1 border-t border-black/10">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          {/* Action Row */}
          <div className="flex items-center justify-between pt-2 border-t border-[#ECE5D5]">
            <button
              type="button"
              disabled={checkedStatus !== 'idle' || selectedTiles.length === 0}
              onClick={() => setSelectedTiles([])}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#6E675A] hover:bg-[#EFE9DC] disabled:opacity-40 cursor-pointer"
            >
              Reset Susunan
            </button>

            {checkedStatus === 'idle' ? (
              <button
                type="button"
                disabled={selectedTiles.length === 0}
                onClick={handleCheck}
                className="px-6 py-2.5 rounded-xl bg-[#C83E37] hover:bg-[#B2322C] text-white text-xs font-extrabold disabled:opacity-40 cursor-pointer"
              >
                Periksa Jawaban
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-[#18263A] hover:bg-[#233652] text-[#FCFBF7] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {currentIdx + 1 >= questions.length ? 'Lihat Skor Akhir' : 'Soal Berikutnya'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // SETUP SCREEN
  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#E5DEC9]">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="hanko-stamp text-[11px] font-bold px-1.5 py-0.5 rounded-xs">
            文組
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7E7668]">
            Bunpou Builder · 2 Arah Latihan + Furigana
          </span>
        </div>
        <h2 className="font-serif-jp text-2xl sm:text-3xl font-extrabold text-[#18263A]">
          Kuis Susun Kalimat per Bab
        </h2>
        <p className="text-sm text-[#5F594E] mt-1 max-w-2xl">
          Pilih arah penyusunan (**Indonesia → Jepang** atau **Jepang → Indonesia**) untuk melatih
          partikel, bunpou, dan pemahaman bacaan sesuai Bab 1–50 pilihanmu.
        </p>
      </div>

      {/* Mode Direction Selector (2 Choices) */}
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 sm:p-5 space-y-3">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#18263A] flex items-center gap-1.5">
          <ArrowLeftRight className="w-4 h-4 text-[#C83E37]" />
          1. Pilih Arah Penyusunan Kalimat
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setDirection('id-to-jp')}
            className={`text-left rounded-xl p-4 border transition-all flex items-start gap-3 cursor-pointer ${
              direction === 'id-to-jp'
                ? 'bg-[#18263A] border-[#18263A] text-[#FCFBF7] shadow-sm'
                : 'bg-white border-[#E5DEC9] hover:border-[#18263A]/40 text-[#18263A]'
            }`}
          >
            <span
              className={`w-9 h-9 rounded-lg font-serif-jp font-bold text-xs flex items-center justify-center shrink-0 ${
                direction === 'id-to-jp'
                  ? 'bg-[#C83E37] text-white'
                  : 'bg-[#F6F2EA] text-[#18263A]'
              }`}
            >
              日作
            </span>
            <div>
              <p className="text-sm font-extrabold">Indonesia → Jepang</p>
              <p
                className={`text-xs mt-0.5 ${
                  direction === 'id-to-jp' ? 'text-[#B6C6DC]' : 'text-[#6E675A]'
                }`}
              >
                Baca soal Indonesia, lalu susun potongan kata & partikel Jepang ber-furigana.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setDirection('jp-to-id')}
            className={`text-left rounded-xl p-4 border transition-all flex items-start gap-3 cursor-pointer ${
              direction === 'jp-to-id'
                ? 'bg-[#18263A] border-[#18263A] text-[#FCFBF7] shadow-sm'
                : 'bg-white border-[#E5DEC9] hover:border-[#18263A]/40 text-[#18263A]'
            }`}
          >
            <span
              className={`w-9 h-9 rounded-lg font-serif-jp font-bold text-xs flex items-center justify-center shrink-0 ${
                direction === 'jp-to-id'
                  ? 'bg-[#3A6B54] text-white'
                  : 'bg-[#F6F2EA] text-[#18263A]'
              }`}
            >
              和訳
            </span>
            <div>
              <p className="text-sm font-extrabold">Jepang → Indonesia</p>
              <p
                className={`text-xs mt-0.5 ${
                  direction === 'jp-to-id' ? 'text-[#B6C6DC]' : 'text-[#6E675A]'
                }`}
              >
                Baca & dengar kalimat Jepang ber-furigana, lalu susun terjemahan Indonesianya.
              </p>
            </div>
          </button>
        </div>
      </div>

      <ChapterRangeSelector fromBab={fromBab} toBab={toBab} onChange={onChangeBab} />

      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#18263A] flex items-center gap-1.5">
            <Puzzle className="w-4 h-4 text-[#C83E37]" />
            Jumlah Soal per Sesi
          </p>
          <div className="flex gap-2">
            {[5, 10, 15].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setQuestionCount(n)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  questionCount === n
                    ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                    : 'bg-white text-[#5A544A] border-[#E0D8C5] hover:border-[#18263A]/40'
                }`}
              >
                {n} Soal
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={startQuiz}
          className="px-6 py-3 rounded-xl bg-[#C83E37] hover:bg-[#B2322C] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Menyusun Soal ({direction === 'id-to-jp' ? 'ID→JP' : 'JP→ID'})...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Mulai Kuis ({direction === 'id-to-jp' ? 'ID→JP' : 'JP→ID'} · {questionCount} Soal)
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FBECEB] border border-[#ECC1BE] p-3.5 flex items-center justify-between text-xs text-[#9B2C26]">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#C83E37] shrink-0" />
            <span>{error}</span>
          </div>
          {!apiKey && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="underline font-bold ml-2 shrink-0"
            >
              Atur API Key
            </button>
          )}
        </div>
      )}
    </div>
  );
};
