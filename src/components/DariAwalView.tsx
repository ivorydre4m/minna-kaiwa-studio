import React, { useMemo, useState } from 'react';
import {
  Lock,
  CheckCircle2,
  Sparkles,
  Trophy,
  Volume2,
  ArrowRight,
  GraduationCap,
  PenTool,
  BookOpen,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  User,
  Clock,
  Calendar,
  Hash,
  ExternalLink,
  CheckSquare,
  Square,
  PlayCircle,
} from 'lucide-react';
import {
  AISATSU_LIST,
  BASIC_NUMBERS,
  DARI_AWAL_STAGES,
  DAYS_OF_WEEK,
  HIRAGANA_BASIC,
  HIRAGANA_DAKUTEN,
  HIRAGANA_YOON,
  HOURS_TRAPS,
  KANA_ROW_META,
  KATAKANA_BASIC,
  KATAKANA_DAKUTEN,
  KATAKANA_LOOKALIKES,
  KATAKANA_YOON,
  KanaRowId,
  StageMissionTarget,
} from '../data/dariAwalData';
import {
  DariAwalExamQuestion,
  generateKanaMiniQuiz,
  generateStageExam,
} from '../data/dariAwalExam';
import {
  DariAwalProgress,
  loadDariAwalProgress,
  markKanaPracticed,
  recordStagePass,
  resetDariAwalProgress,
  toggleMissionComplete,
} from '../services/dariAwalStore';
import { SessionRecord } from '../data/types';
import { speakJapaneseNeural } from '../services/api';
import { KanaStrokePad } from './KanaStrokePad';
import { DariAwalExamPanel } from './DariAwalExamPanel';

interface DariAwalViewProps {
  onNavigateTarget: (target: StageMissionTarget) => void;
  onSaveSession: (record: Omit<SessionRecord, 'id' | 'timestamp'>) => void;
}

type KanaInnerTab = 'chart' | 'combos';
type Stage3InnerTab = 'aisatsu' | 'jikoshoukai' | 'numbers';

interface ActiveExamState {
  title: string;
  subtitle: string;
  questions: DariAwalExamQuestion[];
  passPercent: number;
  isStageExam: boolean;
  stageNumber?: number;
  miniScript?: 'hiragana' | 'katakana';
  miniRows?: KanaRowId[];
}

export const DariAwalView: React.FC<DariAwalViewProps> = ({
  onNavigateTarget,
  onSaveSession,
}) => {
  const [progress, setProgress] = useState<DariAwalProgress>(() => loadDariAwalProgress());
  const [selectedStage, setSelectedStage] = useState<number>(() =>
    Math.min(8, Math.max(1, loadDariAwalProgress().unlockedStage))
  );
  const [lockedNotice, setLockedNotice] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Stage 1 & 2 (Kana) UI state
  const [kanaInnerTab, setKanaInnerTab] = useState<KanaInnerTab>('chart');
  const [kanaRowFilter, setKanaRowFilter] = useState<'all' | KanaRowId>('all');
  const [selectedHiraChar, setSelectedHiraChar] = useState<string>('あ');
  const [selectedKataChar, setSelectedKataChar] = useState<string>('ア');

  // Stage 3 (Aisatsu / Jikoshoukai / Numbers) UI state
  const [stage3Tab, setStage3Tab] = useState<Stage3InnerTab>('aisatsu');
  const [userName, setUserName] = useState<string>('Budi');
  const [userCity, setUserCity] = useState<string>('Indonesia');
  const [userRole, setUserRole] = useState<string>('がくせい (pelajar)');

  // Active Exam / Quiz Runner
  const [activeExam, setActiveExam] = useState<ActiveExamState | null>(null);

  const stageMeta = useMemo(
    () => DARI_AWAL_STAGES.find((s) => s.stage === selectedStage) || DARI_AWAL_STAGES[0],
    [selectedStage]
  );

  const passedCount = Object.keys(progress.passedStages).length;
  const overallPercent = Math.round((passedCount / 7) * 100);

  const playSound = (text: string) => {
    speakJapaneseNeural(text, 0.95, 'female').catch(() => {});
  };

  const handleSelectStage = (stageNum: number) => {
    if (stageNum > progress.unlockedStage) {
      setLockedNotice(stageNum);
      return;
    }
    setLockedNotice(null);
    setActiveExam(null);
    setSelectedStage(stageNum);
    setKanaRowFilter('all');
    setKanaInnerTab('chart');
  };

  const startStageExam = (stageNum: number) => {
    const meta = DARI_AWAL_STAGES.find((s) => s.stage === stageNum);
    if (!meta || !meta.examTitle) return;
    const questions = generateStageExam(stageNum);
    setActiveExam({
      title: meta.examTitle,
      subtitle: `Jawab minimal ${meta.passPercent || 80}% benar untuk membuka Tahap ${stageNum + 1}. 0-Kuota API!`,
      questions,
      passPercent: meta.passPercent || 80,
      isStageExam: true,
      stageNumber: stageNum,
    });
  };

  const startKanaRowMiniQuiz = (script: 'hiragana' | 'katakana') => {
    const rows: KanaRowId[] = kanaRowFilter === 'all' ? [] : [kanaRowFilter];
    const rowLabel =
      kanaRowFilter === 'all'
        ? 'Semua 46 Huruf'
        : KANA_ROW_META.find((r) => r.id === kanaRowFilter)?.label || '';
    const questions = generateKanaMiniQuiz(script, rows, kanaRowFilter === 'all' ? 10 : 8);
    setActiveExam({
      title: `Latihan Kilat ${script === 'hiragana' ? 'Hiragana' : 'Katakana'} (${rowLabel})`,
      subtitle: 'Latihan baca & dengar suara untuk menguatkan hafalan baris yang dipilih.',
      questions,
      passPercent: 75,
      isStageExam: false,
      miniScript: script,
      miniRows: rows,
    });
  };

  const handleExamComplete = (result: { correct: number; total: number; passed: boolean }) => {
    if (!activeExam) return;
    const pct = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;

    onSaveSession({
      type: 'dari-awal',
      score: pct,
      subLabel: activeExam.isStageExam
        ? `Ujian Tahap ${activeExam.stageNumber}`
        : activeExam.title,
      summary: `${result.correct}/${result.total} benar (${pct}%)${
        activeExam.isStageExam && result.passed ? ` · Lulus Tahap ${activeExam.stageNumber}!` : ''
      }`,
    });

    if (activeExam.isStageExam && activeExam.stageNumber && result.passed) {
      setProgress((prev) =>
        recordStagePass(prev, activeExam.stageNumber!, result.correct, result.total)
      );
    }
  };

  const handleExamRetry = () => {
    if (!activeExam) return;
    if (activeExam.isStageExam && activeExam.stageNumber) {
      startStageExam(activeExam.stageNumber);
    } else if (activeExam.miniScript) {
      const questions = generateKanaMiniQuiz(
        activeExam.miniScript,
        activeExam.miniRows || [],
        (activeExam.miniRows || []).length === 0 ? 10 : 8
      );
      setActiveExam({ ...activeExam, questions });
    }
  };

  // Current Kana Workspace Helpers (for Stage 1 & 2)
  const isKanaStage = selectedStage === 1 || selectedStage === 2;
  const activeScript: 'hiragana' | 'katakana' = selectedStage === 1 ? 'hiragana' : 'katakana';
  const kanaList = activeScript === 'hiragana' ? HIRAGANA_BASIC : KATAKANA_BASIC;
  const filteredKana =
    kanaRowFilter === 'all' ? kanaList : kanaList.filter((k) => k.row === kanaRowFilter);
  const currentChar = activeScript === 'hiragana' ? selectedHiraChar : selectedKataChar;
  const setCurrentChar = activeScript === 'hiragana' ? setSelectedHiraChar : setSelectedKataChar;
  const activeKanaEntry = kanaList.find((k) => k.char === currentChar) || kanaList[0];
  const practicedInScript = kanaList.filter((k) => progress.practicedKana.includes(k.char)).length;

  const moveKana = (delta: number) => {
    const idx = kanaList.findIndex((k) => k.char === activeKanaEntry.char);
    const nextIdx = (idx + delta + kanaList.length) % kanaList.length;
    setCurrentChar(kanaList[nextIdx].char);
  };

  // Role kana helper for Jikoshoukai
  const roleKanaOnly = userRole.split(' ')[0] || 'がくせい';
  const jikoshoukaiLines = [
    {
      jp: 'はじめまして。',
      romaji: 'Hajimemashite.',
      id: 'Salam kenal (pertama kali bertemu).',
    },
    {
      jp: `わたしは ${userName.trim() || 'Budi'} です。`,
      romaji: `Watashi wa ${userName.trim() || 'Budi'} desu.`,
      id: `Saya ${userName.trim() || 'Budi'}.`,
    },
    {
      jp: `${userCity.trim() || 'Indonesia'} から きました。`,
      romaji: `${userCity.trim() || 'Indonesia'} kara kimashita.`,
      id: `Saya berasal dari ${userCity.trim() || 'Indonesia'}.`,
    },
    {
      jp: `${roleKanaOnly} です。よろしく おねがいします。`,
      romaji: `${roleKanaOnly} desu. Yoroshiku onegaishimasu.`,
      id: `Saya seorang ${userRole}. Mohon bimbingannya!`,
    },
  ];

  const nextStageMeta = DARI_AWAL_STAGES.find((s) => s.stage === selectedStage + 1);

  return (
    <div className="space-y-6">
      {/* HERO & OVERALL JOURNEY PROGRESS */}
      <section className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#C83E37] mb-1">
              <GraduationCap className="w-4 h-4" />
              Jalur Terstruktur Dari Nol · ゼロから日本語
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#18263A] tracking-tight">
              Belajar Bahasa Jepang Dari Awal (Tahap 1 → 8)
            </h1>
            <p className="text-xs sm:text-sm text-[#5A544A] mt-1 leading-relaxed">
              Ikuti urutan belajar terpadu dari <strong>Hiragana</strong>, <strong>Katakana</strong>,{' '}
              <strong>Salam & Angka</strong>, <strong>N5–N4 Minna</strong>, hingga{' '}
              <strong>Mensetsu</strong>. Lulus ujian tiap tahap (≥ 80%, <strong>0-Kuota API</strong>)
              untuk membuka tahap berikutnya!
            </p>
          </div>
          <span className="hanko-stamp px-2.5 py-1.5 rounded text-sm font-bold shrink-0">
            入門
          </span>
        </div>

        {/* Overall Progress Strip */}
        <div className="mt-5 rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#18263A]">
                Progres Jalur Kamu: <strong className="text-[#C83E37]">{overallPercent}%</strong>{' '}
                <span className="text-[#6E675A] font-semibold">
                  ({passedCount}/7 ujian lulus · Terbuka sampai Tahap {progress.unlockedStage})
                </span>
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#ECE5D5] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#C83E37] to-[#2F5B46] rounded-full transition-all duration-500"
                style={{ width: `${Math.max(4, overallPercent)}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {selectedStage !== progress.unlockedStage && (
              <button
                type="button"
                onClick={() => handleSelectStage(progress.unlockedStage)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C83E37] hover:bg-[#B2342E] text-white text-xs font-extrabold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Lanjut Tahap {progress.unlockedStage}
              </button>
            )}
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-[#DFD7C5] text-[#6E675A] hover:text-[#18263A] text-[11px] font-bold cursor-pointer"
                title="Ulangi progres jalur dari Tahap 1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-[#FBECEB] border border-[#ECC1BE] px-2.5 py-1.5 rounded-xl">
                <span className="text-[11px] font-bold text-[#A8322C]">Ulang dari Tahap 1?</span>
                <button
                  type="button"
                  onClick={() => {
                    const fresh = resetDariAwalProgress();
                    setProgress(fresh);
                    setSelectedStage(1);
                    setActiveExam(null);
                    setConfirmReset(false);
                  }}
                  className="px-2 py-0.5 rounded-md bg-[#C83E37] text-white text-[11px] font-bold cursor-pointer"
                >
                  Ya
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-0.5 rounded-md bg-white text-[#5A544A] text-[11px] font-bold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 8-STAGE DUOLINGO-STYLE PATH GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5">
          {DARI_AWAL_STAGES.map((st) => {
            const isUnlocked = st.stage <= progress.unlockedStage;
            const passRec = progress.passedStages[st.stage];
            const isPassed = Boolean(passRec) || (st.stage === 8 && progress.unlockedStage >= 8);
            const isSelected = selectedStage === st.stage;
            const isFrontier = st.stage === progress.unlockedStage && !passRec && st.stage < 8;

            return (
              <button
                key={st.stage}
                type="button"
                onClick={() => handleSelectStage(st.stage)}
                className={`relative p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A] shadow-md'
                    : !isUnlocked
                    ? 'bg-[#F6F2EA] text-[#8C8474] border-[#E5DEC9] opacity-75 hover:opacity-95'
                    : isPassed
                    ? 'bg-[#EAF3EE]/60 text-[#18263A] border-[#BFD8CA] hover:border-[#2F5B46]'
                    : 'bg-white text-[#18263A] border-[#C83E37]/50 hover:border-[#C83E37]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider ${
                      isSelected
                        ? 'text-[#D8A85B]'
                        : !isUnlocked
                        ? 'text-[#8C8474]'
                        : isPassed
                        ? 'text-[#2F5B46]'
                        : 'text-[#C83E37]'
                    }`}
                  >
                    {st.code}
                  </span>

                  {!isUnlocked ? (
                    <Lock className="w-3.5 h-3.5 text-[#8C8474]" />
                  ) : isPassed ? (
                    <span
                      className={`inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-[#3A6B54] text-white'
                          : 'bg-[#EAF3EE] text-[#2F5B46]'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {passRec ? `${passRec.bestScore}%` : 'Siap'}
                    </span>
                  ) : isFrontier ? (
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-[#C83E37] text-white'
                          : 'bg-[#FBECEB] text-[#A8322C]'
                      }`}
                    >
                      Aktif
                    </span>
                  ) : null}
                </div>

                <div className="text-xs font-extrabold mt-1.5 leading-snug line-clamp-2">
                  {st.title}
                </div>
                <div
                  className={`text-[10px] font-jp mt-1 truncate ${
                    isSelected ? 'text-[#A8B8CD]' : 'text-[#7A6F5D]'
                  }`}
                >
                  {st.jp}
                </div>
              </button>
            );
          })}
        </div>

        {/* Locked Stage Toast Notice */}
        {lockedNotice !== null && (
          <div className="mt-4 rounded-xl bg-[#F7F0E2] border border-[#E6D5B4] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A541C]">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0 text-[#8E6528]" />
              <span>
                <strong>Tahap {lockedNotice} masih terkunci!</strong> Lulus dulu{' '}
                <strong>Ujian Naik Tahap {progress.unlockedStage}</strong> (minimal 80%) agar alur
                belajarmu tertata kuat.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setLockedNotice(null);
                setSelectedStage(progress.unlockedStage);
                startStageExam(progress.unlockedStage);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#18263A] text-[#FCFBF7] text-[11px] font-extrabold cursor-pointer"
            >
              Ambil Ujian Tahap {progress.unlockedStage} →
            </button>
          </div>
        )}
      </section>

      {/* ACTIVE EXAM PANEL (replaces stage body while taking an exam or mini-quiz) */}
      {activeExam ? (
        <DariAwalExamPanel
          title={activeExam.title}
          subtitle={activeExam.subtitle}
          questions={activeExam.questions}
          passPercent={activeExam.passPercent}
          isStageExam={activeExam.isStageExam}
          stageNumber={activeExam.stageNumber}
          nextStageTitle={nextStageMeta ? `${nextStageMeta.code}: ${nextStageMeta.title}` : undefined}
          onComplete={handleExamComplete}
          onRetry={handleExamRetry}
          onExit={() => setActiveExam(null)}
          onGoNextStage={
            nextStageMeta
              ? () => {
                  setActiveExam(null);
                  setSelectedStage(nextStageMeta.stage);
                }
              : undefined
          }
        />
      ) : (
        /* ACTIVE STAGE CONTENT */
        <section className="space-y-5">
          {/* Stage Detail Header + Exam Launch Button */}
          <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-md bg-[#18263A] text-[#FCFBF7]">
                  {stageMeta.code}
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F7F0E2] text-[#8E6528] border border-[#E6D5B4]">
                  {stageMeta.levelTag}
                </span>
                {progress.passedStages[stageMeta.stage] && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#EAF3EE] text-[#2F5B46] border border-[#BFD8CA]">
                    <Trophy className="w-3 h-3" />
                    Lulus · Terbaik {progress.passedStages[stageMeta.stage].bestScore}%
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#18263A] mt-2">
                {stageMeta.title}{' '}
                <span className="font-jp text-base font-bold text-[#C83E37] ml-1">
                  {stageMeta.jp}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-[#5A544A] mt-1 max-w-2xl leading-relaxed">
                {stageMeta.summary}
              </p>
            </div>

            {stageMeta.examTitle && (
              <button
                type="button"
                onClick={() => startStageExam(stageMeta.stage)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C83E37] hover:bg-[#B2342E] text-white text-xs sm:text-sm font-extrabold shadow-md shadow-[#C83E37]/20 shrink-0 cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                <span>
                  {progress.passedStages[stageMeta.stage]
                    ? `Ulangi Ujian Tahap ${stageMeta.stage}`
                    : `Ujian Naik Tahap ${stageMeta.stage} (${stageMeta.examQuestionCount} Soal)`}
                </span>
              </button>
            )}
          </div>

          {/* ==========================================================
              STAGE 1 (HIRAGANA) & STAGE 2 (KATAKANA) INTERACTIVE STUDIO
             ========================================================== */}
          {isKanaStage && (
            <div className="space-y-4">
              {/* Inner Tabs + Practice Mini-Quiz CTA */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex bg-[#ECE5D5] p-1 rounded-xl gap-1">
                  <button
                    type="button"
                    onClick={() => setKanaInnerTab('chart')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      kanaInnerTab === 'chart'
                        ? 'bg-[#18263A] text-[#FCFBF7] shadow-2xs'
                        : 'text-[#5A544A] hover:text-[#18263A]'
                    }`}
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    46 Huruf & Papan Tulis ({practicedInScript}/46)
                  </button>
                  <button
                    type="button"
                    onClick={() => setKanaInnerTab('combos')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      kanaInnerTab === 'combos'
                        ? 'bg-[#18263A] text-[#FCFBF7] shadow-2xs'
                        : 'text-[#5A544A] hover:text-[#18263A]'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    {activeScript === 'hiragana'
                      ? 'Dakuten, Yoon & Aturan っ'
                      : 'Dakuten, Yoon & Huruf Mirip'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => startKanaRowMiniQuiz(activeScript)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2F5B46] hover:bg-[#244A38] text-white text-xs font-extrabold cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4" />
                  Latihan Kilat{' '}
                  {kanaRowFilter === 'all'
                    ? 'Semua Huruf'
                    : KANA_ROW_META.find((r) => r.id === kanaRowFilter)?.label}
                </button>
              </div>

              {kanaInnerTab === 'chart' ? (
                <div className="space-y-4">
                  {/* Row Filter Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setKanaRowFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        kanaRowFilter === 'all'
                          ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                          : 'bg-[#FCFBF7] text-[#5A544A] border-[#DFD7C5] hover:border-[#18263A]/40'
                      }`}
                    >
                      Semua (46)
                    </button>
                    {KANA_ROW_META.map((row) => (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => {
                          setKanaRowFilter(row.id);
                          const first = kanaList.find((k) => k.row === row.id);
                          if (first) setCurrentChar(first.char);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          kanaRowFilter === row.id
                            ? 'bg-[#C83E37] text-white border-[#C83E37]'
                            : 'bg-[#FCFBF7] text-[#18263A] border-[#DFD7C5] hover:bg-[#F9F6EE]'
                        }`}
                      >
                        <span>{row.label}</span>{' '}
                        <span className="font-jp opacity-80">
                          ({activeScript === 'hiragana' ? row.hira : row.kata})
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Interactive Kana Selector Grid */}
                  <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4">
                    <p className="text-[11px] font-bold text-[#6E675A] mb-3">
                      Klik huruf mana saja untuk mendengarkan pelafalan, melihat tips ingat, dan
                      latihan urutan goresan di papan tulis bawah:
                    </p>
                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                      {filteredKana.map((k) => {
                        const isPicked = activeKanaEntry.char === k.char;
                        const isDone = progress.practicedKana.includes(k.char);
                        return (
                          <button
                            key={k.char}
                            type="button"
                            onClick={() => {
                              setCurrentChar(k.char);
                              playSound(k.char);
                            }}
                            className={`relative py-2.5 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                              isPicked
                                ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A] shadow-sm scale-[1.03]'
                                : isDone
                                ? 'bg-[#EAF3EE]/70 text-[#18263A] border-[#BFD8CA] hover:border-[#2F5B46]'
                                : 'bg-white text-[#18263A] border-[#E0D8C5] hover:border-[#C83E37]/60 hover:bg-[#F9F6EE]'
                            }`}
                          >
                            {isDone && (
                              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#2F5B46]" />
                            )}
                            <div className="font-jp text-xl sm:text-2xl font-bold leading-none">
                              {k.char}
                            </div>
                            <div
                              className={`text-[10px] font-bold mt-1 ${
                                isPicked ? 'text-[#D8A85B]' : 'text-[#6E675A]'
                              }`}
                            >
                              {k.romaji}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step-by-step KanjiVG Whiteboard */}
                  <KanaStrokePad
                    script={activeScript}
                    entry={activeKanaEntry}
                    isPracticed={progress.practicedKana.includes(activeKanaEntry.char)}
                    onMarkPracticed={(ch) => setProgress((prev) => markKanaPracticed(prev, ch))}
                    onPrev={() => moveKana(-1)}
                    onNext={() => moveKana(1)}
                  />
                </div>
              ) : (
                /* DAKUTEN, YOON & SPECIAL RULES / LOOKALIKES */
                <div className="space-y-4">
                  {/* Katakana Lookalikes Warning (Stage 2) OR Hiragana Sokuon/Chouon/Particles (Stage 1) */}
                  {activeScript === 'katakana' ? (
                    <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#C83E37]">
                        <AlertTriangle className="w-4 h-4" />
                        Awas Tertukar! Trik Membedakan Huruf Katakana Kembar
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {KATAKANA_LOOKALIKES.map((group, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-4 space-y-2.5"
                          >
                            <div className="flex flex-wrap gap-2">
                              {group.pair.map((p) => (
                                <button
                                  key={p.char}
                                  type="button"
                                  onClick={() => playSound(p.char)}
                                  className="flex-1 min-w-[110px] rounded-xl bg-white border border-[#DFD7C5] p-2.5 text-left hover:border-[#C83E37] cursor-pointer"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-jp text-2xl font-extrabold text-[#18263A]">
                                      {p.char}
                                    </span>
                                    <span className="text-xs font-extrabold uppercase px-2 py-0.5 rounded bg-[#FBECEB] text-[#A8322C]">
                                      {p.romaji}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-[#5A544A] mt-1.5 leading-snug">
                                    {p.tip}
                                  </p>
                                </button>
                              ))}
                            </div>
                            <p className="text-xs font-bold text-[#2F5B46] bg-[#EAF3EE] px-3 py-2 rounded-lg">
                              Trik: {group.trick}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#C83E37]">
                        <Sparkles className="w-4 h-4" />
                        3 Aturan Wajib Baca Hiragana (Klik untuk Dengar Beda Bunyinya!)
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-4 space-y-2">
                          <h3 className="text-xs font-extrabold text-[#18263A]">
                            1. Huruf Kecil っ (Sokuon / Konsonan Ganda)
                          </h3>
                          <p className="text-xs text-[#5A544A]">
                            Memberi jeda 1 ketukan singkat sebelum konsonan berikutnya:
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => playSound('きて')}
                              className="flex-1 p-2 rounded-lg bg-white border border-[#DFD7C5] text-xs font-bold text-[#18263A] cursor-pointer"
                            >
                              きて (kite) = datang
                            </button>
                            <button
                              type="button"
                              onClick={() => playSound('きって')}
                              className="flex-1 p-2 rounded-lg bg-[#FBECEB] border border-[#ECC1BE] text-xs font-bold text-[#A8322C] cursor-pointer"
                            >
                              きって (kitte) = perangko
                            </button>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-4 space-y-2">
                          <h3 className="text-xs font-extrabold text-[#18263A]">
                            2. Bunyi Vokal Panjang (Chouon)
                          </h3>
                          <p className="text-xs text-[#5A544A]">
                            Panjang/pendek vokal bisa mengubah arti kata secara total:
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => playSound('おばさん')}
                              className="flex-1 p-2 rounded-lg bg-white border border-[#DFD7C5] text-xs font-bold text-[#18263A] cursor-pointer"
                            >
                              おばさん = tante
                            </button>
                            <button
                              type="button"
                              onClick={() => playSound('おばあさん')}
                              className="flex-1 p-2 rounded-lg bg-[#FBECEB] border border-[#ECC1BE] text-xs font-bold text-[#A8322C] cursor-pointer"
                            >
                              おばあさん = nenek
                            </button>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-4 space-y-2">
                          <h3 className="text-xs font-extrabold text-[#18263A]">
                            3. Bacaan Khusus Partikel
                          </h3>
                          <p className="text-xs text-[#5A544A] leading-relaxed">
                            Saat berfungsi sebagai <strong>partikel</strong> kalimat:
                            <br />• <strong>は</strong> dibaca <strong>wa</strong> (bukan ha)
                            <br />• <strong>へ</strong> dibaca <strong>e</strong> (bukan he)
                            <br />• <strong>を</strong> dibaca <strong>o</strong> (penanda objek)
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Dakuten & Handakuten Grid */}
                  <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
                    <h3 className="text-sm font-extrabold text-[#18263A]">
                      Dakuten (゛) & Handakuten (゜) — Klik untuk Dengar
                    </h3>
                    <p className="text-xs text-[#6E675A] mt-0.5 mb-3">
                      Tanda dua titik (゛) mengubah bunyi K→G, S→Z, T→D, H→B. Lingkaran kecil (゜)
                      mengubah H→P.
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                      {(activeScript === 'hiragana' ? HIRAGANA_DAKUTEN : KATAKANA_DAKUTEN).map(
                        (d) => (
                          <button
                            key={d.char}
                            type="button"
                            onClick={() => playSound(d.char)}
                            className="p-2.5 rounded-xl bg-white border border-[#E0D8C5] hover:border-[#C83E37] text-center cursor-pointer transition-colors"
                          >
                            <div className="font-jp text-xl font-bold text-[#18263A]">{d.char}</div>
                            <div className="text-xs font-extrabold text-[#C83E37]">{d.romaji}</div>
                            <div className="text-[10px] text-[#7A6F5D]">{d.baseHint}</div>
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* Yoon Grid */}
                  <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
                    <h3 className="text-sm font-extrabold text-[#18263A]">
                      Bunyi Gabungan (Yoon) — Klik untuk Dengar
                    </h3>
                    <p className="text-xs text-[#6E675A] mt-0.5 mb-3">
                      Huruf berakhiran "-i" digabung dengan ゃ/ゅ/ょ kecil membentuk satu suku kata
                      padat.
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {(activeScript === 'hiragana' ? HIRAGANA_YOON : KATAKANA_YOON).map((y) => (
                        <button
                          key={y.char}
                          type="button"
                          onClick={() => playSound(y.char)}
                          className="p-2.5 rounded-xl bg-white border border-[#E0D8C5] hover:border-[#2F5B46] text-center cursor-pointer transition-colors"
                        >
                          <div className="font-jp text-lg font-bold text-[#18263A]">{y.char}</div>
                          <div className="text-xs font-extrabold text-[#2F5B46]">{y.romaji}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==========================================================
              STAGE 3: SALAM (AISATSU), PERKENALAN DIRI & ANGKA/JAM/HARI
             ========================================================== */}
          {selectedStage === 3 && (
            <div className="space-y-4">
              <div className="inline-flex flex-wrap bg-[#ECE5D5] p-1 rounded-xl gap-1">
                {(
                  [
                    { id: 'aisatsu', label: '16 Salam Wajib (Aisatsu)', icon: <Volume2 className="w-3.5 h-3.5" /> },
                    { id: 'jikoshoukai', label: 'Perkenalan Diri (Jikoshoukai)', icon: <User className="w-3.5 h-3.5" /> },
                    { id: 'numbers', label: 'Angka, Jam & Hari', icon: <Hash className="w-3.5 h-3.5" /> },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setStage3Tab(t.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      stage3Tab === t.id
                        ? 'bg-[#18263A] text-[#FCFBF7] shadow-2xs'
                        : 'text-[#5A544A] hover:text-[#18263A]'
                    }`}
                  >
                    {t.icon}
                    {t.label}
                  </button>
                ))}
              </div>

              {stage3Tab === 'aisatsu' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {AISATSU_LIST.map((item) => (
                    <button
                      key={item.jp}
                      type="button"
                      onClick={() => playSound(item.jp)}
                      className="bg-[#FCFBF7] rounded-xl border border-[#E5DEC9] hover:border-[#C83E37] p-4 text-left flex items-start justify-between gap-3 transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="font-jp text-base font-extrabold text-[#18263A]">
                          {item.jp}
                        </div>
                        <div className="text-xs font-bold text-[#C83E37] mt-0.5">{item.romaji}</div>
                        <div className="text-xs font-extrabold text-[#2F5B46] mt-1">
                          {item.meaning}
                        </div>
                        <p className="text-[11px] text-[#6E675A] mt-0.5">{item.situation}</p>
                      </div>
                      <span className="p-2 rounded-lg bg-[#F9F6EE] border border-[#E5DEC9] text-[#C83E37] shrink-0">
                        <Volume2 className="w-4 h-4" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {stage3Tab === 'jikoshoukai' && (
                <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 space-y-5">
                  <div>
                    <h3 className="text-base font-extrabold text-[#18263A]">
                      Susun Perkenalan Diri (自己紹介) Versimu Sendiri!
                    </h3>
                    <p className="text-xs text-[#6E675A] mt-0.5">
                      Isi data di bawah, lalu dengarkan pelafalan bahasa Jepangnya dan tirukan dengan
                      suara keras.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block">
                      <span className="text-[11px] font-bold text-[#5A544A]">Nama Panggilan</span>
                      <input
                        type="text"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="Misal: Andi"
                        className="mt-1 w-full px-3 py-2 rounded-xl bg-white border border-[#DFD7C5] text-sm font-bold text-[#18263A]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-bold text-[#5A544A]">Asal Negara / Kota</span>
                      <input
                        type="text"
                        value={userCity}
                        onChange={(e) => setUserCity(e.target.value)}
                        placeholder="Misal: Indonesia / Bandung"
                        className="mt-1 w-full px-3 py-2 rounded-xl bg-white border border-[#DFD7C5] text-sm font-bold text-[#18263A]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-bold text-[#5A544A]">Status / Profesi</span>
                      <select
                        value={userRole}
                        onChange={(e) => setUserRole(e.target.value)}
                        className="mt-1 w-full px-3 py-2 rounded-xl bg-white border border-[#DFD7C5] text-sm font-bold text-[#18263A]"
                      >
                        <option value="がくせい (pelajar)">がくせい (Pelajar / Mahasiswa)</option>
                        <option value="かいしゃいん (karyawan)">かいしゃいん (Karyawan)</option>
                        <option value="エンジニア (engineer)">エンジニア (Engineer / IT)</option>
                        <option value="けんしゅうせい (peserta magang)">けんしゅうせい (Peserta Magang)</option>
                      </select>
                    </label>
                  </div>

                  <div className="space-y-2.5">
                    {jikoshoukaiLines.map((line, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-3.5 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-jp text-base font-extrabold text-[#18263A]">
                            {i + 1}. {line.jp}
                          </div>
                          <div className="text-xs font-semibold text-[#C83E37] mt-0.5">
                            {line.romaji}
                          </div>
                          <div className="text-xs text-[#5A544A] mt-0.5">{line.id}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => playSound(line.jp)}
                          className="p-2 rounded-xl bg-white border border-[#DFD7C5] text-[#C83E37] hover:bg-[#EFE9DC] shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      playSound(jikoshoukaiLines.map((l) => l.jp).join(' '))
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] text-xs font-extrabold cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-[#D8A85B]" />
                    Putar Seluruh Perkenalan Diri (4 Kalimat)
                  </button>
                </div>
              )}

              {stage3Tab === 'numbers' && (
                <div className="space-y-4">
                  {/* Basic Numbers */}
                  <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
                    <h3 className="text-sm font-extrabold text-[#18263A] mb-3 flex items-center gap-2">
                      <Hash className="w-4 h-4 text-[#C83E37]" />
                      Angka Dasar 0 – 10.000 (Klik untuk Dengar)
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                      {BASIC_NUMBERS.map((n) => (
                        <button
                          key={n.num}
                          type="button"
                          onClick={() => playSound(n.jp.split('/')[0].trim())}
                          className="p-3 rounded-xl bg-white border border-[#E0D8C5] hover:border-[#C83E37] text-left cursor-pointer"
                        >
                          <div className="text-lg font-extrabold text-[#C83E37]">{n.num}</div>
                          <div className="font-jp text-sm font-extrabold text-[#18263A] mt-0.5">
                            {n.jp}
                          </div>
                          <div className="text-[11px] font-semibold text-[#6E675A]">{n.romaji}</div>
                          {n.note && (
                            <div className="text-[10px] text-[#8E6528] mt-1 leading-tight">
                              {n.note}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Jam Jebakan & Days of Week */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
                      <h3 className="text-sm font-extrabold text-[#18263A] mb-3 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#C83E37]" />
                        Jam & 3 Angka Jebakan (Wajib Hafal!)
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        {HOURS_TRAPS.map((h) => (
                          <button
                            key={h.label}
                            type="button"
                            onClick={() => playSound(h.kana)}
                            className={`p-3 rounded-xl border text-left cursor-pointer ${
                              h.trap
                                ? 'bg-[#FBECEB] border-[#ECC1BE]'
                                : 'bg-white border-[#E0D8C5]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-extrabold text-[#18263A]">
                                {h.label}
                              </span>
                              {h.trap && (
                                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-[#C83E37] text-white">
                                  JEBAKAN!
                                </span>
                              )}
                            </div>
                            <div className="font-jp text-base font-extrabold text-[#18263A] mt-1">
                              {h.kana}
                            </div>
                            <div className="text-[11px] text-[#6E675A]">{h.romaji}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
                      <h3 className="text-sm font-extrabold text-[#18263A] mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#2F5B46]" />
                        7 Nama Hari (月〜日)
                      </h3>
                      <div className="space-y-1.5">
                        {DAYS_OF_WEEK.map((d) => (
                          <button
                            key={d.kana}
                            type="button"
                            onClick={() => playSound(d.kana)}
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E0D8C5] hover:border-[#2F5B46] flex items-center justify-between text-left cursor-pointer"
                          >
                            <div>
                              <span className="font-jp text-sm font-extrabold text-[#18263A]">
                                {d.kanji}
                              </span>{' '}
                              <span className="font-jp text-xs text-[#C83E37] font-bold">
                                ({d.kana})
                              </span>
                            </div>
                            <span className="text-xs font-bold text-[#2F5B46]">{d.meaning}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Direct Link to Full Number & Cashier Lab */}
                  <div className="rounded-2xl bg-[#EAF3EE] border border-[#BFD8CA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-[#274F3D]">
                      <p className="font-extrabold text-[#224737]">
                        Mau latihan lebih dalam? Coba Lab Angka, Kasir Konbini, Tanggal 1–31 &amp; Counters!
                      </p>
                      <p className="mt-0.5">
                        Simulasi mendengar total harga di kasir Jepang (¥3.850), jam/menit jebakan
                        (いっぷん・ろっぷん), dan 8 kata bantu bilangan wajib (〜つ・〜人・〜本・〜枚).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateTarget({ kind: 'drills', subTab: 'angka' })}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F5B46] hover:bg-[#244A38] text-white text-xs font-extrabold shrink-0 cursor-pointer"
                    >
                      <span>Buka Lab Angka &amp; Kasir</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==========================================================
              STAGES 4..8: GUIDED MISSION CARDS LINKING TO FULL STUDIO
             ========================================================== */}
          {stageMeta.missions && stageMeta.missions.length > 0 && (
            <div className="space-y-4">
              {selectedStage === 8 && (
                <div className="rounded-2xl bg-[#EAF3EE] border border-[#BFD8CA] p-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#2F5B46] text-white flex items-center justify-center shrink-0">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#224737]">
                      Selamat! Kamu Telah Menuntaskan Jalur N5–N4 Dari Awal!
                    </h3>
                    <p className="text-xs sm:text-sm text-[#274F3D] mt-0.5">
                      Sekarang saatnya mempraktikkan seluruh ilmu kamu lewat simulasi percakapan
                      nyata dan 50 soal Wawancara Mensetsu kerja Jepang di bawah ini.
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#C83E37]">
                      Urutan Latihan Disarankan
                    </p>
                    <h3 className="text-base font-extrabold text-[#18263A]">
                      Checklist Misi {stageMeta.code}
                    </h3>
                  </div>
                  {stageMeta.babRange && (
                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F9F6EE] border border-[#E5DEC9] text-[#5A544A]">
                      Target: Bab {stageMeta.babRange[0]}–{stageMeta.babRange[1]}
                    </span>
                  )}
                </div>

                <div className="space-y-2.5">
                  {stageMeta.missions.map((m, idx) => {
                    const checked = Boolean(progress.completedMissions[m.id]);
                    return (
                      <div
                        key={m.id}
                        className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                          checked
                            ? 'bg-[#EAF3EE]/50 border-[#BFD8CA]'
                            : 'bg-white border-[#E0D8C5]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setProgress((prev) => toggleMissionComplete(prev, m.id))
                            }
                            className="mt-0.5 text-[#2F5B46] hover:opacity-80 cursor-pointer shrink-0"
                            title="Tandai misi selesai"
                          >
                            {checked ? (
                              <CheckSquare className="w-5 h-5" />
                            ) : (
                              <Square className="w-5 h-5 text-[#8C8474]" />
                            )}
                          </button>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#F1EAE0] text-[#5A544A]">
                                Langkah {idx + 1}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F7F0E2] text-[#8E6528]">
                                {m.badge}
                              </span>
                            </div>
                            <h4
                              className={`text-sm font-extrabold mt-1 ${
                                checked ? 'text-[#2F5B46] line-through' : 'text-[#18263A]'
                              }`}
                            >
                              {m.title}
                            </h4>
                            <p className="text-xs text-[#6E675A] mt-0.5">{m.subtitle}</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setProgress((prev) => toggleMissionComplete(prev, m.id, true));
                            onNavigateTarget(m.target);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] text-xs font-extrabold shrink-0 cursor-pointer"
                        >
                          <span>Buka Modul</span>
                          <ExternalLink className="w-3.5 h-3.5 text-[#D8A85B]" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Exam Prompt for Stages 4-7 */}
                {stageMeta.examTitle && (
                  <div className="mt-4 pt-4 border-t border-[#EFE9DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 text-xs text-[#5A544A]">
                      <ShieldCheck className="w-4 h-4 text-[#C83E37] shrink-0 mt-0.5" />
                      <span>
                        Sudah menyelesaikan latihan di atas? Ambil{' '}
                        <strong>{stageMeta.examTitle}</strong> ({stageMeta.examQuestionCount} soal,
                        target ≥ {stageMeta.passPercent}%) untuk membuka{' '}
                        <strong>Tahap {stageMeta.stage + 1}</strong>!
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => startStageExam(stageMeta.stage)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#C83E37] hover:bg-[#B2342E] text-white text-xs font-extrabold shrink-0 cursor-pointer"
                    >
                      <span>Mulai Ujian Tahap {stageMeta.stage}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
