import React, { useEffect, useMemo, useState } from 'react';
import {
  ShoppingBag,
  Clock,
  Calendar,
  Boxes,
  Volume2,
  Turtle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Trophy,
  Sparkles,
  Delete,
  Keyboard,
  ListChecks,
  AlertTriangle,
  Receipt,
} from 'lucide-react';
import {
  COUNTER_GROUPS,
  CashierQuestion,
  CashierTier,
  HOURS_LIST,
  JAPANESE_DATES,
  JAPANESE_DAYS_OF_WEEK,
  JAPANESE_MONTHS,
  MINUTE_UNIT_TRAPS,
  NumberLabQuizQuestion,
  RELATIVE_DAYS,
  generateCashierQuestion,
  generateCounterQuiz,
  generateDateQuiz,
  generateTimeQuiz,
  timeToJapanese,
} from '../data/numberLabData';
import { SessionRecord } from '../data/types';
import { speakJapaneseNeural } from '../services/api';

interface NumberLabPanelProps {
  onSaveSession: (record: Omit<SessionRecord, 'id' | 'timestamp'>) => void;
}

type LabTab = 'cashier' | 'time' | 'date' | 'counters';

const CASHIER_SESSION_LEN = 8;

const AnalogClockSvg: React.FC<{ hour: number; minute: number; size?: number }> = ({
  hour,
  minute,
  size = 132,
}) => {
  const minAngle = minute * 6;
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className="mx-auto drop-shadow-2xs"
      aria-label={`Jam ${hour}:${String(minute).padStart(2, '0')}`}
    >
      <circle cx="60" cy="60" r="54" fill="#FCFBF7" stroke="#18263A" strokeWidth="3.5" />
      {Array.from({ length: 12 }).map((_, i) => {
        const deg = i * 30;
        const isCardinal = i % 3 === 0;
        return (
          <line
            key={i}
            x1="60"
            y1={isCardinal ? '11' : '13'}
            x2="60"
            y2={isCardinal ? '20' : '17'}
            stroke={isCardinal ? '#C83E37' : '#8C8474'}
            strokeWidth={isCardinal ? '2.6' : '1.4'}
            strokeLinecap="round"
            transform={`rotate(${deg} 60 60)`}
          />
        );
      })}
      {/* Hour Hand */}
      <line
        x1="60"
        y1="60"
        x2="60"
        y2="31"
        stroke="#18263A"
        strokeWidth="4.2"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 60 60)`}
      />
      {/* Minute Hand */}
      <line
        x1="60"
        y1="60"
        x2="60"
        y2="20"
        stroke="#C83E37"
        strokeWidth="2.8"
        strokeLinecap="round"
        transform={`rotate(${minAngle} 60 60)`}
      />
      <circle cx="60" cy="60" r="4.2" fill="#18263A" />
    </svg>
  );
};

export const NumberLabPanel: React.FC<NumberLabPanelProps> = ({ onSaveSession }) => {
  const [labTab, setLabTab] = useState<LabTab>('cashier');
  const [voiceGender, setVoiceGender] = useState<'female' | 'male'>('female');
  const [slowSpeed, setSlowSpeed] = useState<boolean>(false);
  const [speaking, setSpeaking] = useState<boolean>(false);

  // =====================================================================
  // TAB 1: KONBINI CASHIER STATE
  // =====================================================================
  const [cashierTier, setCashierTier] = useState<CashierTier>('thousands');
  const [inputMode, setInputMode] = useState<'keypad' | 'mcq'>('keypad');
  const [fullPhrase, setFullPhrase] = useState<boolean>(true);
  const [cashierQueue, setCashierQueue] = useState<CashierQuestion[]>(() =>
    Array.from({ length: CASHIER_SESSION_LEN }, (_, i) => generateCashierQuestion('thousands', i))
  );
  const [cashierIdx, setCashierIdx] = useState<number>(0);
  const [typedAmount, setTypedAmount] = useState<string>('');
  const [cashierSubmitted, setCashierSubmitted] = useState<number | null>(null);
  const [cashierCorrect, setCashierCorrect] = useState<number>(0);
  const [cashierFinished, setCashierFinished] = useState<boolean>(false);

  const currentCashier = cashierQueue[cashierIdx];

  const speak = async (text: string, forceSlow?: boolean) => {
    if (speaking) return;
    setSpeaking(true);
    try {
      const rate = (forceSlow ?? slowSpeed) ? 0.78 : 1.0;
      await speakJapaneseNeural(text, rate, voiceGender);
    } catch {
      // ignore
    } finally {
      setSpeaking(false);
    }
  };

  const resetCashierSession = (tier: CashierTier = cashierTier) => {
    setCashierTier(tier);
    setCashierQueue(
      Array.from({ length: CASHIER_SESSION_LEN }, (_, i) => generateCashierQuestion(tier, i))
    );
    setCashierIdx(0);
    setTypedAmount('');
    setCashierSubmitted(null);
    setCashierCorrect(0);
    setCashierFinished(false);
  };

  const submitCashierAnswer = (val: number) => {
    if (cashierSubmitted !== null || !currentCashier) return;
    setCashierSubmitted(val);
    if (val === currentCashier.price) {
      setCashierCorrect((c) => c + 1);
    }
  };

  const nextCashierStep = () => {
    if (cashierIdx + 1 < cashierQueue.length) {
      setCashierIdx((i) => i + 1);
      setTypedAmount('');
      setCashierSubmitted(null);
    } else {
      setCashierFinished(true);
      const pct = Math.round((cashierCorrect / cashierQueue.length) * 100);
      const tierLabel =
        cashierTier === 'hundreds'
          ? 'Ratusan (¥100–990)'
          : cashierTier === 'thousands'
          ? 'Ribuan Konbini'
          : 'Puluhan Ribu (万)';
      onSaveSession({
        type: 'angka',
        score: pct,
        subLabel: `Kasir Konbini · ${tierLabel}`,
        summary: `${cashierCorrect}/${cashierQueue.length} transaksi benar (${pct}%)`,
      });
    }
  };

  // Keyboard support for Cashier Keypad
  useEffect(() => {
    if (labTab !== 'cashier' || inputMode !== 'keypad' || cashierFinished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (cashierSubmitted !== null) {
        if (e.key === 'Enter') {
          e.preventDefault();
          nextCashierStep();
        }
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        setTypedAmount((prev) => (prev.length < 6 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        setTypedAmount((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter' && typedAmount.length > 0) {
        e.preventDefault();
        submitCashierAnswer(Number(typedAmount));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [labTab, inputMode, cashierFinished, cashierSubmitted, typedAmount, cashierIdx, cashierCorrect]);

  // =====================================================================
  // TAB 2 (TIME), TAB 3 (DATE), TAB 4 (COUNTERS) EXPLORER + QUIZ STATE
  // =====================================================================
  const [exploreHour, setExploreHour] = useState<number>(4);
  const [exploreMinute, setExploreMinute] = useState<number>(30);
  const [explorePreferHan, setExplorePreferHan] = useState<boolean>(true);

  const [exploreMonth, setExploreMonth] = useState<number>(4);
  const [exploreDay, setExploreDay] = useState<number>(8);
  const [exploreWeekday, setExploreWeekday] = useState<number>(2); // 水曜日 (Rabu)

  const [selectedCounterId, setSelectedCounterId] = useState<string>('hon');

  // Shared Quiz state for Time / Date / Counters
  const [activeQuizKind, setActiveQuizKind] = useState<'time' | 'date' | 'counters' | null>(null);
  const [quizList, setQuizList] = useState<NumberLabQuizQuestion[]>([]);
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizCorrect, setQuizCorrect] = useState<number>(0);
  const [quizDone, setQuizDone] = useState<boolean>(false);

  const startLabQuiz = (kind: 'time' | 'date' | 'counters') => {
    const qs =
      kind === 'time'
        ? generateTimeQuiz(10)
        : kind === 'date'
        ? generateDateQuiz(10)
        : generateCounterQuiz(10);
    setActiveQuizKind(kind);
    setQuizList(qs);
    setQuizIdx(0);
    setQuizSelected(null);
    setQuizCorrect(0);
    setQuizDone(false);
  };

  const currentQuiz = quizList[quizIdx];

  const handleQuizPick = (opt: string) => {
    if (quizSelected !== null || !currentQuiz) return;
    setQuizSelected(opt);
    if (opt === currentQuiz.answer) {
      setQuizCorrect((c) => c + 1);
    }
  };

  const handleQuizNext = () => {
    if (quizIdx + 1 < quizList.length) {
      setQuizIdx((i) => i + 1);
      setQuizSelected(null);
    } else {
      setQuizDone(true);
      const pct = Math.round((quizCorrect / quizList.length) * 100);
      const label =
        activeQuizKind === 'time'
          ? 'Kuis Jam & Menit'
          : activeQuizKind === 'date'
          ? 'Kuis Tanggal, Bulan & Hari'
          : 'Kuis Counters (助数詞)';
      onSaveSession({
        type: 'angka',
        score: pct,
        subLabel: label,
        summary: `${quizCorrect}/${quizList.length} benar (${pct}%)`,
      });
    }
  };

  const exploredTime = useMemo(
    () => timeToJapanese(exploreHour, exploreMinute, explorePreferHan),
    [exploreHour, exploreMinute, explorePreferHan]
  );

  const exploredMonthObj = JAPANESE_MONTHS.find((m) => m.num === exploreMonth) || JAPANESE_MONTHS[0];
  const exploredDayObj = JAPANESE_DATES.find((d) => d.day === exploreDay) || JAPANESE_DATES[0];
  const exploredWeekdayObj =
    JAPANESE_DAYS_OF_WEEK.find((w) => w.id === exploreWeekday) || JAPANESE_DAYS_OF_WEEK[0];
  const activeCounterGroup =
    COUNTER_GROUPS.find((g) => g.id === selectedCounterId) || COUNTER_GROUPS[0];

  const renderSharedQuiz = () => {
    if (!activeQuizKind) return null;

    if (quizDone) {
      const pct = Math.round((quizCorrect / quizList.length) * 100);
      return (
        <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6 sm:p-8 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EAF3EE] text-[#2F5B46] border border-[#BFD8CA] flex items-center justify-center">
            <Trophy className="w-7 h-7" />
          </div>
          <h3 className="text-2xl font-extrabold text-[#18263A]">
            Skor Kamu: {quizCorrect} / {quizList.length} ({pct}%)
          </h3>
          <p className="text-sm text-[#5A544A]">
            {pct >= 80
              ? 'Mantap! Refleks angka & jebakan bacaan kamu sudah sangat tajam.'
              : 'Bagus! Ulangi sekali lagi untuk mengunci pola perubahan bunyi jebakannya.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => startLabQuiz(activeQuizKind)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C83E37] hover:bg-[#B2342E] text-white text-xs font-extrabold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Main Lagi (Soal Baru)
            </button>
            <button
              type="button"
              onClick={() => setActiveQuizKind(null)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#DFD7C5] text-[#18263A] text-xs font-bold cursor-pointer"
            >
              Kembali ke Tabel Interaktif
            </button>
          </div>
        </div>
      );
    }

    if (!currentQuiz) return null;
    const isRight = quizSelected === currentQuiz.answer;

    return (
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-extrabold text-[#18263A]">
            Soal {quizIdx + 1} / {quizList.length} ·{' '}
            <span className="text-[#2F5B46]">Benar: {quizCorrect}</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveQuizKind(null)}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#DFD7C5] text-xs font-bold text-[#5A544A] hover:text-[#18263A] cursor-pointer"
          >
            Kembali ke Eksplor
          </button>
        </div>

        <div className="w-full h-2 rounded-full bg-[#ECE5D5] overflow-hidden">
          <div
            className="h-full bg-[#C83E37] transition-all"
            style={{ width: `${Math.round(((quizIdx + (quizSelected ? 1 : 0)) / quizList.length) * 100)}%` }}
          />
        </div>

        <div className="rounded-2xl bg-[#F9F6EE] border border-[#E5DEC9] p-5 text-center space-y-3">
          <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#DFD7C5] text-[#6E675A]">
            {currentQuiz.badge}
          </span>

          {currentQuiz.clockTime && (
            <AnalogClockSvg
              hour={currentQuiz.clockTime.hour}
              minute={currentQuiz.clockTime.minute}
              size={120}
            />
          )}

          <div className="text-2xl sm:text-3xl font-extrabold font-jp text-[#18263A]">
            {currentQuiz.prompt}
          </div>
          {currentQuiz.subPrompt && (
            <p className="text-xs sm:text-sm text-[#5A544A]">{currentQuiz.subPrompt}</p>
          )}

          <div className="flex justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => speak(currentQuiz.audioText, false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] text-xs font-bold cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#D8A85B]" />
              Putar Suara
            </button>
            <button
              type="button"
              onClick={() => speak(currentQuiz.audioText, true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#DFD7C5] text-[#18263A] text-xs font-bold cursor-pointer"
            >
              <Turtle className="w-4 h-4 text-[#2F5B46]" />
              Pelan
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQuiz.options.map((opt) => {
            const picked = quizSelected === opt;
            const correct = opt === currentQuiz.answer;
            let cls =
              'bg-white text-[#18263A] border-[#DFD7C5] hover:border-[#18263A]/50 hover:bg-[#F9F6EE]';
            if (quizSelected !== null) {
              if (correct) cls = 'bg-[#EAF3EE] text-[#274F3D] border-[#2F5B46]';
              else if (picked) cls = 'bg-[#FBECEB] text-[#A8322C] border-[#C83E37]';
              else cls = 'bg-white/60 text-[#8C8474] border-[#E5DEC9] opacity-65';
            }
            return (
              <button
                key={opt}
                type="button"
                disabled={quizSelected !== null}
                onClick={() => handleQuizPick(opt)}
                className={`p-4 rounded-xl border-2 text-left font-bold font-jp text-sm sm:text-base flex items-center justify-between gap-2 transition-all ${cls} ${
                  quizSelected === null ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <span>{opt}</span>
                {quizSelected !== null && correct && <CheckCircle2 className="w-5 h-5 text-[#2F5B46] shrink-0" />}
                {quizSelected !== null && picked && !correct && <XCircle className="w-5 h-5 text-[#C83E37] shrink-0" />}
              </button>
            );
          })}
        </div>

        {quizSelected !== null && (
          <div
            className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              isRight
                ? 'bg-[#EAF3EE] border-[#BFD8CA] text-[#274F3D]'
                : 'bg-[#FBECEB] border-[#ECC1BE] text-[#9B2C26]'
            }`}
          >
            <div className="text-xs sm:text-sm">
              <p className="font-extrabold">
                {isRight ? 'Tepat sekali! 正解！' : `Jawaban yang benar: ${currentQuiz.answer}`}
              </p>
              <p className="mt-0.5 opacity-90">{currentQuiz.explanation}</p>
            </div>
            <button
              type="button"
              onClick={handleQuizNext}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-extrabold shrink-0 cursor-pointer"
            >
              <span>{quizIdx + 1 < quizList.length ? 'Lanjut' : 'Lihat Skor'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* LAB HEADER & SUB-TABS */}
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-[#C83E37]">
              <Sparkles className="w-3.5 h-3.5" />
              Lab Angka & Survival Jepang · 数字ラボ (0-Kuota)
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#18263A] mt-0.5">
              Listening Kasir Konbini, Jam, Tanggal, Hari &amp; Counters (助数詞)
            </h3>
            <p className="text-xs text-[#6E675A] mt-0.5">
              Latih refleks telinga terhadap harga yen (さんびゃく・ろっぴゃく・はっせん), jam &amp;
              menit jebakan (よじ・いっぷん), tanggal 1–31, 7 hari (月〜日), dan 8 counters wajib.
            </p>
          </div>

          {/* Voice & Speed Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setVoiceGender((g) => (g === 'female' ? 'male' : 'female'))}
              className="px-3 py-1.5 rounded-lg bg-[#F9F6EE] border border-[#E5DEC9] text-[11px] font-bold text-[#18263A] cursor-pointer"
              title="Ganti suara Neural Jepang"
            >
              Suara: {voiceGender === 'female' ? 'Nanami ♀' : 'Keita ♂'}
            </button>
            <button
              type="button"
              onClick={() => setSlowSpeed((s) => !s)}
              className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                slowSpeed
                  ? 'bg-[#EAF3EE] text-[#2F5B46] border-[#BFD8CA]'
                  : 'bg-[#F9F6EE] text-[#5A544A] border-[#E5DEC9]'
              }`}
            >
              <Turtle className="w-3.5 h-3.5" />
              {slowSpeed ? 'Pelan 0.78x' : 'Normal 1x'}
            </button>
          </div>
        </div>

        {/* 4 Lab Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              { id: 'cashier', label: 'Kasir Konbini', jp: 'レジ聞き取り', icon: <ShoppingBag className="w-4 h-4" /> },
              { id: 'time', label: 'Jam & Menit', jp: '時間・ふん/ぷん', icon: <Clock className="w-4 h-4" /> },
              { id: 'date', label: 'Tanggal & Hari', jp: '日付・月〜日', icon: <Calendar className="w-4 h-4" /> },
              { id: 'counters', label: 'Counters (助数詞)', jp: 'つ・人・本・枚・匹', icon: <Boxes className="w-4 h-4" /> },
            ] as const
          ).map((t) => {
            const active = labTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setLabTab(t.id);
                  setActiveQuizKind(null);
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A] shadow-sm'
                    : 'bg-white text-[#18263A] border-[#DFD7C5] hover:bg-[#F9F6EE]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={active ? 'text-[#D8A85B]' : 'text-[#C83E37]'}>{t.icon}</span>
                  <span className="text-xs font-extrabold truncate">{t.label}</span>
                </div>
                <div
                  className={`text-[10px] font-jp mt-1 truncate ${
                    active ? 'text-[#A8B8CD]' : 'text-[#7A6F5D]'
                  }`}
                >
                  {t.jp}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* =================================================================
          MODULE 1: KONBINI CASHIER LISTENING SIMULATOR
         ================================================================= */}
      {labTab === 'cashier' && (
        <div className="space-y-4">
          {/* Controls Strip */}
          <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'hundreds', label: 'Ratusan (¥100–990)' },
                  { id: 'thousands', label: 'Konbini (¥1.000–9.990)' },
                  { id: 'man', label: 'Besar (¥10.000–99.900)' },
                ] as const
              ).map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => resetCashierSession(lv.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                    cashierTier === lv.id
                      ? 'bg-[#C83E37] text-white border-[#C83E37]'
                      : 'bg-white text-[#18263A] border-[#DFD7C5] hover:bg-[#F9F6EE]'
                  }`}
                >
                  {lv.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFullPhrase((f) => !f)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  fullPhrase
                    ? 'bg-[#EAF3EE] text-[#2F5B46] border-[#BFD8CA]'
                    : 'bg-white text-[#5A544A] border-[#DFD7C5]'
                }`}
              >
                {fullPhrase ? 'Kalimat Kasir Asli: ON' : 'Harga Saja'}
              </button>

              <div className="inline-flex bg-[#ECE5D5] p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setInputMode('keypad')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                    inputMode === 'keypad' ? 'bg-[#18263A] text-white' : 'text-[#5A544A]'
                  }`}
                >
                  <Keyboard className="w-3 h-3" />
                  Keypad
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('mcq')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                    inputMode === 'mcq' ? 'bg-[#18263A] text-white' : 'text-[#5A544A]'
                  }`}
                >
                  <ListChecks className="w-3 h-3" />
                  Pilihan Ganda
                </button>
              </div>
            </div>
          </div>

          {cashierFinished ? (
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-8 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#EAF3EE] text-[#2F5B46] border border-[#BFD8CA] flex items-center justify-center">
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-extrabold text-[#18263A]">
                Shift Kasir Selesai: {cashierCorrect} / {cashierQueue.length} (
                {Math.round((cashierCorrect / cashierQueue.length) * 100)}%)
              </h3>
              <p className="text-sm text-[#5A544A] max-w-md mx-auto">
                {cashierCorrect >= 7
                  ? 'Hebat! Kamu siap belanja di Konbini Jepang tanpa panik mendengar total harga!'
                  : 'Terus latih telingamu terhadap perubahan bunyi さんびゃく, ろっぴゃく, はっぴゃく, さんぜん, dan はっせん!'}
              </p>
              <button
                type="button"
                onClick={() => resetCashierSession(cashierTier)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C83E37] hover:bg-[#B2342E] text-white text-sm font-extrabold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Mulai 8 Transaksi Baru
              </button>
            </div>
          ) : (
            currentCashier && (
              <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-4 items-start">
                {/* Left: Konbini POS Screen + Audio Player */}
                <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#18263A]">
                      Transaksi {cashierIdx + 1} / {cashierQueue.length}
                    </span>
                    <span className="text-[#2F5B46]">Benar: {cashierCorrect}</span>
                  </div>

                  {/* POS Digital Register Display */}
                  <div className="rounded-2xl bg-[#18263A] text-[#FCFBF7] p-5 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#9FB2CC] font-bold">
                      <span className="inline-flex items-center gap-1.5">
                        <Receipt className="w-3.5 h-3.5 text-[#D8A85B]" />
                        MINNA KONBINI · レジ
                      </span>
                      <span>JPY (円)</span>
                    </div>

                    {/* Items being scanned */}
                    <div className="space-y-1.5 border-y border-white/10 py-3 text-xs">
                      {currentCashier.items.map((it, idx) => (
                        <div key={idx} className="flex items-center justify-between text-[#CBD6E6]">
                          <span>
                            <span className="font-jp font-bold text-[#FCFBF7]">{it.nameJp}</span>{' '}
                            <span className="text-[11px] text-[#9FB2CC]">({it.nameId})</span>
                          </span>
                          <span className="font-mono font-bold text-[#D8A85B]">
                            {cashierSubmitted !== null
                              ? `¥${it.price.toLocaleString('id-ID')}`
                              : '¥ ???'}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Total Screen */}
                    <div className="flex items-end justify-between">
                      <span className="text-xs font-bold text-[#9FB2CC]">TOTAL HARGA</span>
                      <div className="font-mono text-3xl sm:text-4xl font-extrabold tracking-tight text-[#FCFBF7]">
                        {cashierSubmitted !== null
                          ? `¥${currentCashier.price.toLocaleString('id-ID')}`
                          : typedAmount
                          ? `¥${Number(typedAmount).toLocaleString('id-ID')}`
                          : '¥ ____'}
                      </div>
                    </div>

                    {/* Big Play Audio Buttons */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          speak(
                            fullPhrase
                              ? currentCashier.fullCashierKana
                              : currentCashier.kanaPrice,
                            false
                          )
                        }
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#C83E37] hover:bg-[#DC4B43] text-white text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
                      >
                        <Volume2 className="w-4 h-4" />
                        {speaking ? 'Kasir Berbicara...' : 'Dengar Harga dari Kasir'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          speak(
                            fullPhrase
                              ? currentCashier.fullCashierKana
                              : currentCashier.kanaPrice,
                            true
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl bg-white/12 hover:bg-white/20 text-[#FCFBF7] text-xs font-bold cursor-pointer"
                        title="Putar ulang pelan (0.78x)"
                      >
                        <Turtle className="w-4 h-4 text-[#D8A85B]" />
                        Pelan
                      </button>
                    </div>
                  </div>

                  {/* Answer Feedback + Rendaku Breakdown */}
                  {cashierSubmitted !== null && (
                    <div
                      className={`rounded-xl border p-4 space-y-3 ${
                        cashierSubmitted === currentCashier.price
                          ? 'bg-[#EAF3EE] border-[#BFD8CA] text-[#274F3D]'
                          : 'bg-[#FBECEB] border-[#ECC1BE] text-[#9B2C26]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-extrabold">
                            {cashierSubmitted === currentCashier.price
                              ? 'Tepat! ありがとうございます！'
                              : `Kamu menjawab ¥${cashierSubmitted.toLocaleString('id-ID')} — Total sebenarnya ¥${currentCashier.price.toLocaleString('id-ID')}`}
                          </p>
                          <p className="font-jp text-xs font-bold mt-1">
                            {currentCashier.fullCashierDisplay}
                          </p>
                          <p className="font-jp text-xs opacity-90">
                            ({currentCashier.kanaPrice} · {currentCashier.romajiPrice})
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={nextCashierStep}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-extrabold shrink-0 cursor-pointer"
                        >
                          <span>{cashierIdx + 1 < cashierQueue.length ? 'Berikutnya' : 'Selesai'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Digit-by-digit Japanese Reading Breakdown */}
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-black/10">
                        {currentCashier.breakdown.map((b, i) => (
                          <div
                            key={i}
                            className={`px-2.5 py-1.5 rounded-lg text-xs border ${
                              b.isTrap
                                ? 'bg-[#C83E37] text-white border-[#C83E37]'
                                : 'bg-white text-[#18263A] border-[#DFD7C5]'
                            }`}
                          >
                            <div className="text-[10px] font-bold opacity-80">
                              {b.value} {b.isTrap ? '⚠️' : ''}
                            </div>
                            <div className="font-jp font-extrabold">{b.kana}</div>
                            <div className="text-[10px] opacity-85">{b.romaji}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: Keypad OR Multiple Choice */}
                <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-3">
                  {inputMode === 'keypad' ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#18263A]">
                          Ketik Total Harga (¥)
                        </span>
                        <span className="text-[11px] text-[#7A6F5D]">Bisa ketik di keyboard</span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '00'].map((digit) => (
                          <button
                            key={digit}
                            type="button"
                            disabled={cashierSubmitted !== null}
                            onClick={() =>
                              setTypedAmount((prev) =>
                                prev.length + digit.length <= 6 ? prev + digit : prev
                              )
                            }
                            className="py-3.5 rounded-xl bg-white hover:bg-[#F9F6EE] active:scale-95 border border-[#DFD7C5] text-lg font-extrabold text-[#18263A] font-mono cursor-pointer disabled:opacity-50"
                          >
                            {digit}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={cashierSubmitted !== null}
                          onClick={() => setTypedAmount((prev) => prev.slice(0, -1))}
                          className="py-3.5 rounded-xl bg-[#F1EAE0] hover:bg-[#E6DEC9] border border-[#DFD7C5] text-[#18263A] flex items-center justify-center cursor-pointer disabled:opacity-50"
                          title="Hapus 1 digit"
                        >
                          <Delete className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-[1fr_2fr] gap-2 pt-1">
                        <button
                          type="button"
                          disabled={cashierSubmitted !== null}
                          onClick={() => setTypedAmount('')}
                          className="py-3 rounded-xl bg-white border border-[#DFD7C5] text-xs font-extrabold text-[#5A544A] cursor-pointer disabled:opacity-50"
                        >
                          Reset
                        </button>
                        <button
                          type="button"
                          disabled={cashierSubmitted !== null || typedAmount.length === 0}
                          onClick={() => submitCashierAnswer(Number(typedAmount))}
                          className="py-3 rounded-xl bg-[#2F5B46] hover:bg-[#244A38] text-white text-sm font-extrabold cursor-pointer disabled:opacity-40"
                        >
                          Cek Jawaban ✓
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="text-xs font-extrabold text-[#18263A] block">
                        Pilih Total Harga yang Didengar:
                      </span>
                      <div className="grid grid-cols-1 gap-2.5">
                        {currentCashier.options.map((opt) => {
                          const isPicked = cashierSubmitted === opt;
                          const isCorrect = opt === currentCashier.price;
                          let cls =
                            'bg-white text-[#18263A] border-[#DFD7C5] hover:border-[#18263A] hover:bg-[#F9F6EE]';
                          if (cashierSubmitted !== null) {
                            if (isCorrect) cls = 'bg-[#EAF3EE] text-[#274F3D] border-[#2F5B46]';
                            else if (isPicked) cls = 'bg-[#FBECEB] text-[#A8322C] border-[#C83E37]';
                            else cls = 'bg-white/60 text-[#8C8474] border-[#E5DEC9] opacity-60';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={cashierSubmitted !== null}
                              onClick={() => submitCashierAnswer(opt)}
                              className={`p-4 rounded-xl border-2 font-mono text-xl font-extrabold flex items-center justify-between cursor-pointer ${cls}`}
                            >
                              <span>¥{opt.toLocaleString('id-ID')}</span>
                              {cashierSubmitted !== null && isCorrect && (
                                <CheckCircle2 className="w-5 h-5 text-[#2F5B46]" />
                              )}
                              {cashierSubmitted !== null && isPicked && !isCorrect && (
                                <XCircle className="w-5 h-5 text-[#C83E37]" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {/* Quick Rendaku Cheat Card */}
                  <div className="rounded-xl bg-[#F7F0E2] border border-[#E6D5B4] p-3 text-[11px] text-[#7A541C] space-y-1">
                    <div className="font-extrabold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Jebakan Harga Paling Sering Keluar:
                    </div>
                    <p className="font-jp leading-relaxed">
                      <strong>300</strong> さんびゃく · <strong>600</strong> ろっぴゃく ·{' '}
                      <strong>800</strong> はっぴゃく · <strong>3.000</strong> さんぜん ·{' '}
                      <strong>8.000</strong> はっせん · <strong>10.000</strong> いちまん
                    </p>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* =================================================================
          MODULE 2: JAM & MENIT JEBAKAN (CLOCK EXPLORER + QUIZ)
         ================================================================= */}
      {labTab === 'time' &&
        (activeQuizKind === 'time' ? (
          renderSharedQuiz()
        ) : (
          <div className="space-y-4">
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 flex flex-col md:flex-row items-center gap-6">
              <div className="shrink-0">
                <AnalogClockSvg hour={exploreHour} minute={exploreMinute} size={148} />
              </div>

              <div className="flex-1 w-full space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-3xl font-extrabold text-[#18263A]">
                      {exploredTime.display}
                    </div>
                    <div className="font-jp text-lg font-extrabold text-[#C83E37]">
                      {exploredTime.kana}
                    </div>
                    <div className="text-xs font-semibold text-[#6E675A]">
                      {exploredTime.romaji}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => speak(exploredTime.kana)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-extrabold cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 text-[#D8A85B]" />
                      Dengar Jam Ini
                    </button>
                    <button
                      type="button"
                      onClick={() => startLabQuiz('time')}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C83E37] hover:bg-[#B2342E] text-white text-xs font-extrabold cursor-pointer"
                    >
                      <Trophy className="w-4 h-4" />
                      Kuis Jam & Menit (10 Soal)
                    </button>
                  </div>
                </div>

                {exploredTime.trapNote && (
                  <div className="rounded-lg bg-[#FBECEB] border border-[#ECC1BE] px-3 py-2 text-xs font-bold text-[#A8322C]">
                    ⚠️ Jebakan Bacaan: {exploredTime.trapNote}
                  </div>
                )}

                {/* Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <label className="block bg-[#F9F6EE] p-3 rounded-xl border border-[#E5DEC9]">
                    <div className="flex justify-between text-xs font-bold text-[#18263A]">
                      <span>Jam (1–12)</span>
                      <span>{exploreHour}時</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={12}
                      value={exploreHour}
                      onChange={(e) => setExploreHour(Number(e.target.value))}
                      className="w-full mt-2 accent-[#C83E37]"
                    />
                  </label>
                  <label className="block bg-[#F9F6EE] p-3 rounded-xl border border-[#E5DEC9]">
                    <div className="flex justify-between text-xs font-bold text-[#18263A]">
                      <span>Menit (0–59)</span>
                      <span>{exploreMinute}分</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={59}
                      value={exploreMinute}
                      onChange={(e) => setExploreMinute(Number(e.target.value))}
                      className="w-full mt-2 accent-[#2F5B46]"
                    />
                  </label>
                </div>

                {exploreMinute === 30 && (
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#5A544A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={explorePreferHan}
                      onChange={(e) => setExplorePreferHan(e.target.checked)}
                      className="accent-[#18263A]"
                    />
                    Gunakan はん (han = setengah) untuk menit ke-30
                  </label>
                )}
              </div>
            </div>

            {/* Hours & Minutes Reference Grids */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
                <h4 className="text-sm font-extrabold text-[#18263A] mb-3">
                  Tabel Jam (1時〜12時) — Merah = Jebakan!
                </h4>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {HOURS_LIST.map((h) => (
                    <button
                      key={h.hour}
                      type="button"
                      onClick={() => {
                        setExploreHour(h.hour);
                        speak(h.kana);
                      }}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                        h.isTrap
                          ? 'bg-[#FBECEB] border-[#ECC1BE]'
                          : 'bg-white border-[#E0D8C5] hover:border-[#18263A]'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-[#18263A]">{h.hour}時</div>
                      <div className="font-jp text-xs font-bold text-[#C83E37]">{h.kana}</div>
                      <div className="text-[10px] text-[#6E675A]">{h.romaji}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
                <h4 className="text-sm font-extrabold text-[#18263A] mb-3">
                  Pola Menit (ふん vs ぷん) — Merah = Pakai ぷん!
                </h4>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {MINUTE_UNIT_TRAPS.map((m) => (
                    <button
                      key={m.min}
                      type="button"
                      onClick={() => {
                        setExploreMinute(m.min);
                        speak(m.kana.split(' ')[0]);
                      }}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                        m.isTrap
                          ? 'bg-[#FBECEB] border-[#ECC1BE]'
                          : 'bg-white border-[#E0D8C5] hover:border-[#18263A]'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-[#18263A]">{m.min}分</div>
                      <div className="font-jp text-xs font-bold text-[#C83E37]">
                        {m.kana.split(' ')[0]}
                      </div>
                      <div className="text-[10px] text-[#6E675A] truncate">{m.romaji}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}

      {/* =================================================================
          MODULE 3: TANGGAL 1–31 & 12 BULAN (CALENDAR + QUIZ)
         ================================================================= */}
      {labTab === 'date' &&
        (activeQuizKind === 'date' ? (
          renderSharedQuiz()
        ) : (
          <div className="space-y-4">
            {/* Live Selected Month + Day + Weekday Audio Bar */}
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C83E37]">
                  Kombinasi Bulan + Tanggal + Hari Dipilih
                </span>
                <div className="flex flex-wrap items-baseline gap-2.5 mt-1">
                  <span className="font-jp text-2xl font-extrabold text-[#18263A]">
                    {exploredMonthObj.kanji} {exploredDayObj.kanji} ({exploredWeekdayObj.shortKanji})
                  </span>
                  <span className="font-jp text-lg font-extrabold text-[#C83E37]">
                    {exploredMonthObj.kana} {exploredDayObj.kana} {exploredWeekdayObj.kana}
                  </span>
                </div>
                <p className="text-xs text-[#6E675A] mt-0.5">
                  Hari {exploredWeekdayObj.meaning} · ({exploredMonthObj.romaji}{' '}
                  {exploredDayObj.romaji} {exploredWeekdayObj.romaji})
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speak(`${exploredMonthObj.kana}${exploredDayObj.kana}、${exploredWeekdayObj.kana}`)
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-extrabold cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#D8A85B]" />
                  Putar Lengkap
                </button>
                <button
                  type="button"
                  onClick={() => startLabQuiz('date')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C83E37] hover:bg-[#B2342E] text-white text-xs font-extrabold cursor-pointer"
                >
                  <Trophy className="w-4 h-4" />
                  Kuis Tanggal &amp; Hari (10 Soal)
                </button>
              </div>
            </div>

            {/* 7 Days of Week (曜日) */}
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-extrabold text-[#18263A]">
                  7 Nama Hari (月〜日 · 曜日) — Klik untuk Dengar &amp; Gabungkan
                </h4>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EAF3EE] text-[#2F5B46] border border-[#BFD8CA]">
                  Hafalkan Elemen: Bulan · Api · Air · Pohon · Emas · Tanah · Matahari
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {JAPANESE_DAYS_OF_WEEK.map((w) => {
                  const selected = exploreWeekday === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        setExploreWeekday(w.id);
                        speak(w.kana);
                      }}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        selected
                          ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A] shadow-xs'
                          : 'bg-white border-[#E0D8C5] text-[#18263A] hover:border-[#C83E37] hover:bg-[#F9F6EE]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold">{w.meaning}</span>
                        <span
                          className={`font-jp text-xs font-extrabold px-1.5 py-0.5 rounded ${
                            selected
                              ? 'bg-[#C83E37] text-white'
                              : 'bg-[#F7F0E2] text-[#8E6528]'
                          }`}
                        >
                          {w.shortKanji}
                        </span>
                      </div>
                      <div
                        className={`font-jp text-xs font-extrabold mt-1.5 ${
                          selected ? 'text-[#D8A85B]' : 'text-[#C83E37]'
                        }`}
                      >
                        {w.kana}
                      </div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          selected ? 'text-[#A8B8CD]' : 'text-[#6E675A]'
                        }`}
                      >
                        {w.element}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Relative Days & Weeks Strip */}
              <div className="pt-3 border-t border-[#EFE9DC]">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#7A6F5D] mb-2">
                  Kata Hari &amp; Minggu Sehari-hari (Klik untuk Dengar)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {RELATIVE_DAYS.map((rel) => (
                    <button
                      key={rel.kana}
                      type="button"
                      onClick={() => speak(rel.kana)}
                      className="px-3 py-2 rounded-xl bg-[#F9F6EE] hover:bg-[#EFE9DC] border border-[#E5DEC9] text-left flex items-center justify-between gap-2 cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="font-jp text-xs font-extrabold text-[#18263A] truncate">
                          {rel.kana}{' '}
                          <span className="font-normal text-[#7A6F5D]">({rel.kanji})</span>
                        </div>
                        <div className="text-[11px] font-bold text-[#2F5B46] truncate">
                          {rel.meaning}
                        </div>
                      </div>
                      <Volume2 className="w-3.5 h-3.5 text-[#C83E37] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 12 Months */}
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
              <h4 className="text-sm font-extrabold text-[#18263A] mb-3">
                12 Bulan (1月〜12月) — Merah = Jebakan (しがつ・しちがつ・くがつ)
              </h4>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {JAPANESE_MONTHS.map((m) => (
                  <button
                    key={m.num}
                    type="button"
                    onClick={() => {
                      setExploreMonth(m.num);
                      speak(m.kana);
                    }}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                      exploreMonth === m.num
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : m.isTrap
                        ? 'bg-[#FBECEB] border-[#ECC1BE] text-[#18263A]'
                        : 'bg-white border-[#E0D8C5] text-[#18263A] hover:bg-[#F9F6EE]'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{m.kanji}</div>
                    <div
                      className={`font-jp text-xs font-bold ${
                        exploreMonth === m.num ? 'text-[#D8A85B]' : 'text-[#C83E37]'
                      }`}
                    >
                      {m.kana}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 31 Days Calendar Grid */}
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h4 className="text-sm font-extrabold text-[#18263A]">
                  Kalender 1日〜31日 (Klik Tanggal untuk Dengar)
                </h4>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FBECEB] text-[#A8322C] border border-[#ECC1BE]">
                  Merah = Bacaan Khusus (1–10, 14, 20, 24)
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-2">
                {JAPANESE_DATES.map((d) => (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => {
                      setExploreDay(d.day);
                      speak(d.kana);
                    }}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                      exploreDay === d.day
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : d.isTrap
                        ? 'bg-[#FBECEB] border-[#ECC1BE] text-[#18263A]'
                        : 'bg-white border-[#E0D8C5] text-[#18263A] hover:bg-[#F9F6EE]'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{d.kanji}</div>
                    <div
                      className={`font-jp text-[11px] font-bold truncate ${
                        exploreDay === d.day ? 'text-[#D8A85B]' : 'text-[#C83E37]'
                      }`}
                    >
                      {d.kana}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        exploreDay === d.day ? 'text-[#A8B8CD]' : 'text-[#7A6F5D]'
                      }`}
                    >
                      {d.romaji}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}

      {/* =================================================================
          MODULE 4: COUNTERS (JOSUUSHI — 8 CORE COUNTERS + QUIZ)
         ================================================================= */}
      {labTab === 'counters' &&
        (activeQuizKind === 'counters' ? (
          renderSharedQuiz()
        ) : (
          <div className="space-y-4">
            {/* Counter Selector Pills + Quiz CTA */}
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {COUNTER_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedCounterId(g.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
                      selectedCounterId === g.id
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : 'bg-white text-[#18263A] border-[#DFD7C5] hover:bg-[#F9F6EE]'
                    }`}
                  >
                    <span className="font-jp">{g.suffixKanji}</span>{' '}
                    <span className="opacity-80 font-semibold">({g.title.split(' ')[0]})</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => startLabQuiz('counters')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C83E37] hover:bg-[#B2342E] text-white text-xs font-extrabold cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                Kuis Counters (10 Soal)
              </button>
            </div>

            {/* Active Counter Card */}
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-jp text-2xl font-extrabold text-[#C83E37]">
                      {activeCounterGroup.suffixKanji}
                    </span>
                    <h4 className="text-lg font-extrabold text-[#18263A]">
                      {activeCounterGroup.title}
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5A544A] mt-1">
                    <strong>Dipakai untuk:</strong> {activeCounterGroup.usedFor}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {activeCounterGroup.examples.map((ex) => (
                      <span
                        key={ex.itemJp}
                        className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F9F6EE] border border-[#E5DEC9] text-[#18263A] font-jp"
                      >
                        {ex.itemJp} ({ex.itemId})
                      </span>
                    ))}
                  </div>
                </div>

                {/* Question Word Button */}
                <button
                  type="button"
                  onClick={() => speak(activeCounterGroup.questionWord.kana)}
                  className="px-3.5 py-2 rounded-xl bg-[#EAF3EE] border border-[#BFD8CA] text-left cursor-pointer shrink-0"
                >
                  <div className="text-[10px] font-extrabold uppercase text-[#2F5B46]">
                    Kata Tanya ("Berapa...?")
                  </div>
                  <div className="font-jp text-sm font-extrabold text-[#18263A] flex items-center gap-1.5 mt-0.5">
                    {activeCounterGroup.questionWord.kanji} ({activeCounterGroup.questionWord.kana})
                    <Volume2 className="w-3.5 h-3.5 text-[#2F5B46]" />
                  </div>
                </button>
              </div>

              {/* Rule Tip */}
              <div className="rounded-xl bg-[#F7F0E2] border border-[#E6D5B4] px-4 py-2.5 text-xs font-bold text-[#7A541C]">
                💡 {activeCounterGroup.ruleTip}
              </div>

              {/* 1..10 Clickable Audio Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {activeCounterGroup.rows.map((r) => (
                  <button
                    key={r.count}
                    type="button"
                    onClick={() => speak(r.kana.split('/')[0].trim())}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all hover:scale-[1.02] ${
                      r.isTrap
                        ? 'bg-[#FBECEB] border-[#ECC1BE]'
                        : 'bg-white border-[#E0D8C5] hover:border-[#18263A]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-jp text-base font-extrabold text-[#18263A]">
                        {r.kanji}
                      </span>
                      {r.isTrap && (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-[#C83E37] text-white">
                          JEBAKAN
                        </span>
                      )}
                    </div>
                    <div className="font-jp text-sm font-extrabold text-[#C83E37] mt-1">
                      {r.kana}
                    </div>
                    <div className="text-[10px] text-[#6E675A]">{r.romaji}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
    </div>
  );
};
