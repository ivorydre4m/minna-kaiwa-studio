import React, { useEffect, useState } from 'react';
import {
  Mic,
  MessageSquare,
  Briefcase,
  BookMarked,
  BookOpenText,
  Zap,
  Flame,
  Settings,
  HelpCircle,
  KeyRound,
  CheckCircle2,
  Compass,
  Sun,
  Moon,
  Download,
  Smartphone,
  GraduationCap,
} from 'lucide-react';
import { DariAwalView } from './components/DariAwalView';
import { VoiceKaiwaView } from './components/VoiceKaiwaView';
import { ChatRoleplayView } from './components/ChatRoleplayView';
import { MensetsuView } from './components/MensetsuView';
import { DrillsHubView, DrillSubTab } from './components/DrillsHubView';
import { GrammarGuideView } from './components/GrammarGuideView';
import { VocabBankView } from './components/VocabBankView';
import { DownloadApkView } from './components/DownloadApkView';
import { SettingsModal } from './components/SettingsModal';
import { HelpModal } from './components/HelpModal';
import { SessionRecord, VocabItem, WeakWordEntry } from './data/types';
import { StageMissionTarget } from './data/dariAwalData';
import { checkServerHealth } from './services/api';
import {
  clearSessionHistory,
  computeDailyStreak,
  loadSessionHistory,
  saveSessionRecord,
} from './services/progressStore';
import {
  clearWeakWords,
  loadWeakWords,
  recordWordAttempt,
  removeWeakWord,
} from './services/weakWordsStore';

type ActiveTab = 'start' | 'voice' | 'chat' | 'mensetsu' | 'drills' | 'grammar' | 'vocab' | 'apk';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(() => {
    try {
      const param = new URLSearchParams(window.location.search).get('tab');
      if (
        param &&
        ['start', 'voice', 'chat', 'mensetsu', 'drills', 'grammar', 'vocab', 'apk'].includes(param)
      ) {
        return param as ActiveTab;
      }
      // Brand-new visitors with no prior sessions start cleanly on "Dari Awal"
      const hasSessions = Boolean(localStorage.getItem('minnakaiwa_sessions'));
      if (!hasSessions) return 'start';
    } catch {
      // ignore
    }
    return 'voice';
  });
  const [grammarTargetBab, setGrammarTargetBab] = useState<number>(1);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [drillSubTab, setDrillSubTab] = useState<DrillSubTab>('flashcard');
  const [kotobaWeakTrigger, setKotobaWeakTrigger] = useState<number>(0);
  const [fromBab, setFromBab] = useState<number>(1);
  const [toBab, setToBab] = useState<number>(5);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('minnakaiwa_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('minnakaiwa_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem('minnakaiwa_api_key') || '');
  const [hasServerKey, setHasServerKey] = useState<boolean>(false);
  const [voiceName, setVoiceName] = useState<string>(
    () => localStorage.getItem('minnakaiwa_voice') || 'Aoede'
  );
  const [chatModel, setChatModel] = useState<string>(() => {
    const saved = localStorage.getItem('minnakaiwa_chat_model');
    if (!saved || saved.startsWith('gemini-2.5-')) return 'gemini-3.5-flash';
    return saved;
  });
  const [liveModel, setLiveModel] = useState<string>(() => {
    const saved = localStorage.getItem('minnakaiwa_live_model');
    if (!saved || saved === 'gemini-2.5-flash-native-audio-latest') {
      return 'gemini-3.1-flash-live-preview';
    }
    return saved;
  });

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const [vocabList, setVocabList] = useState<VocabItem[]>(() => {
    try {
      const saved = localStorage.getItem('minnakaiwa_vocab');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  const [sessionHistory, setSessionHistory] = useState<SessionRecord[]>(() =>
    loadSessionHistory()
  );

  const [weakWords, setWeakWords] = useState<WeakWordEntry[]>(() => loadWeakWords());

  const dailyStreak = computeDailyStreak(sessionHistory);

  const handleSaveSession = (record: Omit<SessionRecord, 'id' | 'timestamp'>) => {
    setSessionHistory(saveSessionRecord(record));
  };

  const handleClearHistory = () => {
    clearSessionHistory();
    setSessionHistory([]);
  };

  const handleRecordWordAttempt = (params: {
    word: string;
    reading: string;
    meaning: string;
    bab: number;
    category: 'kotoba' | 'henkan' | 'partikel' | 'kanji';
    isCorrect: boolean;
  }) => {
    setWeakWords(recordWordAttempt(params));
  };

  const handleRemoveWeakWord = (id: string) => {
    setWeakWords(removeWeakWord(id));
  };

  const handleClearWeakWords = () => {
    clearWeakWords();
    setWeakWords([]);
  };

  const handlePracticeWeakWords = () => {
    setDrillSubTab('kotoba');
    setKotobaWeakTrigger((n) => n + 1);
    setActiveTab('drills');
  };

  const handleStartParticleQuiz = () => {
    setDrillSubTab('partikel');
    setActiveTab('drills');
  };

  const handleNavigateFromDariAwal = (target: StageMissionTarget) => {
    if (target.kind === 'grammar') {
      if (target.bab) setGrammarTargetBab(target.bab);
      setActiveTab('grammar');
      return;
    }
    if (target.kind === 'drills') {
      if (target.fromBab !== undefined && target.toBab !== undefined) {
        setFromBab(target.fromBab);
        setToBab(target.toBab);
      }
      setDrillSubTab(target.subTab);
      setActiveTab('drills');
      return;
    }
    if (target.kind === 'voice') {
      setFromBab(target.fromBab);
      setToBab(target.toBab);
      setActiveTab('voice');
      return;
    }
    if (target.kind === 'chat') {
      setFromBab(target.fromBab);
      setToBab(target.toBab);
      setActiveTab('chat');
      return;
    }
    if (target.kind === 'mensetsu') {
      setActiveTab('mensetsu');
    }
  };

  useEffect(() => {
    checkServerHealth().then((h) => {
      setHasServerKey(h.hasServerKey);
    });

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const isApiReady = Boolean(apiKey || hasServerKey);

  const persistVocab = (next: VocabItem[]) => {
    setVocabList(next);
    localStorage.setItem('minnakaiwa_vocab', JSON.stringify(next));
  };

  const handleAddVocab = (items: Omit<VocabItem, 'id' | 'addedAt'>[]) => {
    setVocabList((prev) => {
      const existingWords = new Set(prev.map((v) => v.word));
      const fresh: VocabItem[] = items
        .filter((item) => item.word && !existingWords.has(item.word))
        .map((item) => ({
          ...item,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          addedAt: Date.now(),
          mastered: false,
        }));
      const next = [...fresh, ...prev];
      localStorage.setItem('minnakaiwa_vocab', JSON.stringify(next));
      return next;
    });
  };

  const handleToggleMastered = (id: string) => {
    persistVocab(vocabList.map((v) => (v.id === id ? { ...v, mastered: !v.mastered } : v)));
  };

  const handleDeleteVocab = (id: string) => {
    persistVocab(vocabList.filter((v) => v.id !== id));
  };

  const handleSaveSettings = (
    newKey: string,
    newVoice: string,
    newModel: string,
    newLiveModel: string
  ) => {
    setApiKey(newKey);
    setVoiceName(newVoice);
    setChatModel(newModel);
    setLiveModel(newLiveModel);
    localStorage.setItem('minnakaiwa_api_key', newKey);
    localStorage.setItem('minnakaiwa_voice', newVoice);
    localStorage.setItem('minnakaiwa_chat_model', newModel);
    localStorage.setItem('minnakaiwa_live_model', newLiveModel);
  };

  const NAV_ITEMS: {
    id: ActiveTab;
    label: string;
    shortLabel: string;
    kanji: string;
    desc: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'start',
      label: 'Dari Awal',
      shortLabel: 'Awal',
      kanji: '入門',
      desc: 'Alur 0 → Hiragana → N4',
      icon: <GraduationCap className="w-4 h-4" />,
    },
    {
      id: 'voice',
      label: 'Studio Kaiwa',
      shortLabel: 'Kaiwa',
      kanji: '会話',
      desc: 'Suara real-time per bab',
      icon: <Mic className="w-4 h-4" />,
    },
    {
      id: 'chat',
      label: 'Chat Roleplay',
      shortLabel: 'Chat',
      kanji: '対話',
      desc: 'Skenario & koreksi teks',
      icon: <MessageSquare className="w-4 h-4" />,
    },
    {
      id: 'mensetsu',
      label: 'Wawancara Mensetsu',
      shortLabel: 'Mensetsu',
      kanji: '面接',
      desc: '50 soal kerja Jepang',
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      id: 'drills',
      label: 'Latihan & Kuis',
      shortLabel: 'Latihan',
      kanji: '特訓',
      desc: 'Flashcard SRS, Kanji, Henkan & Kuis',
      icon: <Zap className="w-4 h-4" />,
      badge: weakWords.length > 0 ? weakWords.length : undefined,
    },
    {
      id: 'grammar',
      label: 'Bunpou & Partikel',
      shortLabel: 'Bunpou',
      kanji: '文法',
      desc: 'Penjelasan Bab 1–50 & 22 partikel',
      icon: <BookOpenText className="w-4 h-4" />,
    },
    {
      id: 'vocab',
      label: 'Progres & Kosakata',
      shortLabel: 'Progres',
      kanji: '記録',
      desc: 'Grafik, kata & Bab 1–50',
      icon: <BookMarked className="w-4 h-4" />,
      badge: vocabList.length > 0 ? vocabList.length : undefined,
    },
    {
      id: 'apk',
      label: 'Unduh Versi APK',
      shortLabel: 'APK',
      kanji: '携帯',
      desc: 'Aplikasi Android full-screen',
      icon: <Smartphone className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* DESKTOP LEFT STUDIO SIDEBAR — Deep Aizome Indigo */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:fixed lg:inset-y-0 lg:left-0 bg-[#18263A] text-[#F6F2EA] border-r border-[#243651] z-30">
        {/* Brand Header with Hanko Stamp */}
        <div className="px-5 pt-6 pb-5 border-b border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('voice')}
            className="flex items-center gap-3 w-full text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-[#C83E37] text-[#FCFBF7] font-serif-jp font-bold text-sm flex items-center justify-center shadow-md shadow-black/20 tracking-tighter border border-[#E26A63]/50 group-hover:scale-105 transition-transform">
              会話
            </div>
            <div>
              <span className="block text-base font-extrabold tracking-tight text-[#FCFBF7] leading-tight">
                MinnaKaiwa
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9FB2CC] mt-0.5">
                Kyoto Voice Studio
              </span>
            </div>
          </button>
        </div>

        {/* Active Minna Range & Daily Streak Chips */}
        <div className="px-4 pt-4 space-y-2">
          <div className="rounded-xl bg-[#21334D] border border-white/10 px-3.5 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-[#D8A85B]" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#9FB2CC] font-semibold">
                  Rentang Aktif
                </p>
                <p className="text-xs font-bold text-[#FCFBF7]">
                  Bab {fromBab} – Bab {toBab}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#C83E37]/25 text-[#F6B3AE] border border-[#C83E37]/40">
              {toBab <= 25 ? 'N5' : fromBab >= 26 ? 'N4' : 'N5–N4'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('vocab')}
            className="w-full rounded-xl bg-[#21334D]/70 hover:bg-[#273C5B] border border-white/10 px-3.5 py-2 flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FCFBF7]">
              <Flame className="w-3.5 h-3.5 text-[#E56B65]" />
              Streak: {dailyStreak} Hari
            </span>
            <span className="text-[10px] font-semibold text-[#9FB2CC]">
              {sessionHistory.length} sesi →
            </span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#7E95B4] mb-2">
            Ruang Latihan
          </p>
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative w-full text-left px-3.5 py-3 rounded-xl flex items-center gap-3 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FCFBF7] text-[#18263A] shadow-lg shadow-black/15'
                    : 'text-[#CBD6E6] hover:bg-white/8 hover:text-white'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#C83E37]" />
                )}
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-[#18263A] text-[#FCFBF7]'
                      : 'bg-white/8 text-[#D8A85B]'
                  }`}
                >
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold truncate">{item.label}</span>
                    {item.badge !== undefined ? (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                          isActive
                            ? 'bg-[#C83E37] text-white'
                            : 'bg-white/15 text-[#FCFBF7]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : (
                      <span
                        className={`text-[11px] font-serif-jp ${
                          isActive ? 'text-[#C83E37]' : 'text-white/30'
                        }`}
                      >
                        {item.kanji}
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[10px] truncate mt-0.5 ${
                      isActive ? 'text-[#5D6B7D]' : 'text-[#8EA3BF]'
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Bottom Status & Tools */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between border transition-colors cursor-pointer ${
              isApiReady
                ? 'bg-[#3A6B54]/25 border-[#59A07E]/40 text-[#BCE7D2] hover:bg-[#3A6B54]/35'
                : 'bg-[#C83E37]/20 border-[#C83E37]/50 text-[#F7C0BC] hover:bg-[#C83E37]/30'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {isApiReady ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#7AD0A6]" />
              ) : (
                <KeyRound className="w-3.5 h-3.5 text-[#F28B84]" />
              )}
              {isApiReady ? 'API Siap' : 'Atur API Key'}
            </span>
            <Settings className="w-3.5 h-3.5 opacity-75" />
          </button>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="w-full px-3.5 py-2 rounded-xl bg-white/6 hover:bg-white/12 text-[#CBD6E6] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#D8A85B]" />
            Panduan Penggunaan
          </button>

          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallApp}
              className="w-full px-3.5 py-2 rounded-xl bg-[#C83E37] hover:bg-[#DC4B43] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              Install Aplikasi (HP/PC)
            </button>
          )}
        </div>
      </aside>

      {/* MOBILE TOP BAR (<lg) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#FCFBF7]/95 backdrop-blur-md border-b border-[#E5DEC9]">
        <div className="px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('voice')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#C83E37] text-[#FCFBF7] font-serif-jp font-bold text-xs flex items-center justify-center">
              会話
            </div>
            <div className="text-left">
              <span className="block text-sm font-extrabold text-[#18263A] leading-none">
                MinnaKaiwa
              </span>
              <span className="block text-[10px] font-semibold text-[#7A6F5D] mt-0.5">
                Bab {fromBab}–{toBab} · Studio
              </span>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('apk')}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 border cursor-pointer ${
                activeTab === 'apk'
                  ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                  : 'bg-[#FCFBF7] text-[#18263A] border-[#E0D8C5] hover:bg-[#EFE9DC]'
              }`}
              title="Unduh Versi APK Android"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#C83E37]" />
              APK
            </button>
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallApp}
                className="px-2 py-1.5 rounded-lg bg-[#C83E37] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                title="Install Aplikasi di HP"
              >
                <Download className="w-3.5 h-3.5" />
                Install
              </button>
            )}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 border cursor-pointer ${
                isApiReady
                  ? 'bg-[#EAF3EE] text-[#2F5B46] border-[#BBD6C8]'
                  : 'bg-[#FBECEB] text-[#A8322C] border-[#ECC1BE]'
              }`}
            >
              {isApiReady ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  API Siap
                </>
              ) : (
                <>
                  <KeyRound className="w-3.5 h-3.5" />
                  API Key
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="p-2 rounded-lg text-[#5C6675] hover:bg-[#EFE9DC] cursor-pointer"
              title="Bantuan"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-lg text-[#5C6675] hover:bg-[#EFE9DC] cursor-pointer"
              title="Pengaturan"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-[#FCFBF7] border border-[#E0D8C5] text-[#18263A] hover:bg-[#EFE9DC] transition-colors cursor-pointer"
              title={theme === 'dark' ? 'Beralih ke Tema Terang' : 'Beralih ke Tema Gelap'}
              aria-label="Toggle tema gelap atau terang"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#D8A85B]" />
              ) : (
                <Moon className="w-4 h-4 text-[#18263A]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN STUDIO WORKSPACE */}
      <main className="flex-1 lg:pl-68 min-w-0">
        {/* DESKTOP TOP-RIGHT UTILITY BAR (Theme Toggle like minnanihongo.id) */}
        <div className="hidden lg:flex sticky top-0 z-20 items-center justify-between px-8 h-14 bg-[#F6F2EA]/90 backdrop-blur-md border-b border-[#E5DEC9]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#6E675A]">
            <span className="font-serif-jp text-[#C83E37] font-bold">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.kanji}
            </span>
            <span>·</span>
            <span className="text-[#18263A] font-bold">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </span>
            <span className="text-[#968D7E]">/</span>
            <span>Silabus Minna Bab {fromBab}–{toBab}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FCFBF7] border border-[#DDD5C3] hover:border-[#18263A]/50 text-xs font-bold text-[#18263A] shadow-2xs transition-all cursor-pointer"
              title={theme === 'dark' ? 'Beralih ke Tema Terang (Washi)' : 'Beralih ke Tema Gelap (Sumi-Night)'}
              aria-label="Toggle tema gelap atau terang"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#D8A85B]" />
                  <span>Tema Terang</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#18263A]" />
                  <span>Tema Gelap</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-7 pb-28 lg:pb-12">
          {activeTab === 'start' && (
            <DariAwalView
              onNavigateTarget={handleNavigateFromDariAwal}
              onSaveSession={handleSaveSession}
            />
          )}

          {activeTab === 'voice' && (
            <VoiceKaiwaView
              fromBab={fromBab}
              toBab={toBab}
              onChangeBab={(f, t) => {
                setFromBab(f);
                setToBab(t);
              }}
              apiKey={apiKey}
              voiceName={voiceName}
              liveModel={liveModel}
              chatModel={chatModel}
              onAddVocab={handleAddVocab}
              onSaveSession={handleSaveSession}
              onOpenSettings={() => setSettingsOpen(true)}
              onSwitchToChat={() => setActiveTab('chat')}
            />
          )}

          {activeTab === 'chat' && (
            <ChatRoleplayView
              fromBab={fromBab}
              toBab={toBab}
              onChangeBab={(f, t) => {
                setFromBab(f);
                setToBab(t);
              }}
              apiKey={apiKey}
              chatModel={chatModel}
              onAddVocab={handleAddVocab}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}

          {activeTab === 'mensetsu' && (
            <MensetsuView
              apiKey={apiKey}
              voiceName={voiceName}
              chatModel={chatModel}
              liveModel={liveModel}
              onAddVocab={handleAddVocab}
              onSaveSession={handleSaveSession}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}

          {activeTab === 'drills' && (
            <DrillsHubView
              activeSubTab={drillSubTab}
              onChangeSubTab={setDrillSubTab}
              fromBab={fromBab}
              toBab={toBab}
              onChangeBab={(f, t) => {
                setFromBab(f);
                setToBab(t);
              }}
              apiKey={apiKey}
              chatModel={chatModel}
              weakWords={weakWords}
              kotobaWeakTrigger={kotobaWeakTrigger}
              onSaveSession={handleSaveSession}
              onRecordWordAttempt={handleRecordWordAttempt}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}

          {activeTab === 'grammar' && (
            <GrammarGuideView
              key={`grammar-${grammarTargetBab}`}
              apiKey={apiKey}
              chatModel={chatModel}
              onOpenSettings={() => setSettingsOpen(true)}
              onStartParticleQuiz={handleStartParticleQuiz}
              initialBab={grammarTargetBab}
            />
          )}

          {activeTab === 'vocab' && (
            <VocabBankView
              vocabList={vocabList}
              sessionHistory={sessionHistory}
              weakWords={weakWords}
              onToggleMastered={handleToggleMastered}
              onDeleteVocab={handleDeleteVocab}
              onAddVocab={handleAddVocab}
              onClearHistory={handleClearHistory}
              onRemoveWeakWord={handleRemoveWeakWord}
              onClearWeakWords={handleClearWeakWords}
              onPracticeWeakWords={handlePracticeWeakWords}
            />
          )}

          {activeTab === 'apk' && (
            <DownloadApkView
              canInstallPwa={Boolean(installPrompt)}
              onInstallPwa={handleInstallApp}
            />
          )}
        </div>
      </main>

      {/* MOBILE FLOATING DARK INDIGO DOCK (<lg) — 7 core study spaces, APK is in mobile header */}
      <div className="lg:hidden fixed bottom-3 inset-x-2 z-30 pointer-events-none">
        <nav className="pointer-events-auto max-w-lg mx-auto bg-[#18263A]/95 backdrop-blur-md border border-white/15 rounded-2xl shadow-xl shadow-black/20 p-1">
          <div className="grid grid-cols-7 gap-0.5">
            {NAV_ITEMS.filter((item) => item.id !== 'apk').map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex flex-col items-center justify-center py-2 px-0.5 rounded-xl text-[9px] sm:text-[10px] font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FCFBF7] text-[#18263A]'
                      : 'text-[#B2C2D8] hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span className="mt-0.5 truncate max-w-full">{item.shortLabel}</span>
                  {item.badge !== undefined && (
                    <span className="absolute top-0.5 right-1 px-1 rounded-full bg-[#C83E37] text-white text-[8px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Modals */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={apiKey}
        hasServerKey={hasServerKey}
        voiceName={voiceName}
        chatModel={chatModel}
        liveModel={liveModel}
        onSave={handleSaveSettings}
      />

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}

export default App;
