import React, { useMemo } from 'react';
import { RefreshCw, Languages, Sparkles, Puzzle, Zap, Layers, PenTool, Calculator } from 'lucide-react';
import { FlashcardSrsPanel } from './FlashcardSrsPanel';
import { KanjiStudioPanel } from './KanjiStudioPanel';
import { HenkanQuizPanel } from './HenkanQuizPanel';
import { KotobaQuizPanel } from './KotobaQuizPanel';
import { ParticleQuizPanel } from './ParticleQuizPanel';
import { NumberLabPanel } from './NumberLabPanel';
import { SusunKalimatView } from './SusunKalimatView';
import { SessionRecord, WeakWordEntry } from '../data/types';
import { getFlatKotobaList } from '../data/kotobaExtractor';
import { getSrsSummary, loadSrsStore } from '../services/srsStore';

export type DrillSubTab = 'flashcard' | 'kanji' | 'henkan' | 'kotoba' | 'partikel' | 'angka' | 'susun';

interface DrillsHubViewProps {
  activeSubTab: DrillSubTab;
  onChangeSubTab: (tab: DrillSubTab) => void;
  fromBab: number;
  toBab: number;
  onChangeBab: (from: number, to: number) => void;
  apiKey: string;
  chatModel: string;
  weakWords: WeakWordEntry[];
  kotobaWeakTrigger: number;
  onSaveSession: (record: Omit<SessionRecord, 'id' | 'timestamp'>) => void;
  onRecordWordAttempt: (params: {
    word: string;
    reading: string;
    meaning: string;
    bab: number;
    category: 'kotoba' | 'henkan' | 'partikel' | 'kanji';
    isCorrect: boolean;
  }) => void;
  onOpenSettings: () => void;
}

export const DrillsHubView: React.FC<DrillsHubViewProps> = ({
  activeSubTab,
  onChangeSubTab,
  fromBab,
  toBab,
  onChangeBab,
  apiKey,
  chatModel,
  weakWords,
  kotobaWeakTrigger,
  onSaveSession,
  onRecordWordAttempt,
  onOpenSettings,
}) => {
  const weakKotobaCount = weakWords.filter((w) => w.category === 'kotoba').length;
  const dueSrsCount = useMemo(() => {
    const kotobaIds = getFlatKotobaList().map((k) => k.id);
    return getSrsSummary(loadSrsStore(), kotobaIds).dueCount;
  }, [activeSubTab]);

  const tabs: {
    id: DrillSubTab;
    label: string;
    jp: string;
    badge: string;
    isOffline: boolean;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'flashcard',
      label: 'Flashcard SRS',
      jp: '暗記カード',
      badge: dueSrsCount > 0 ? `${dueSrsCount} Due` : '0-Kuota',
      isOffline: true,
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'kanji',
      label: 'Kanji & Tulis',
      jp: '漢字練習',
      badge: '0-Kuota',
      isOffline: true,
      icon: <PenTool className="w-4 h-4" />,
    },
    {
      id: 'henkan',
      label: 'Henkan',
      jp: '変換',
      badge: '0-Kuota',
      isOffline: true,
      icon: <RefreshCw className="w-4 h-4" />,
    },
    {
      id: 'kotoba',
      label: 'Kotoba & Suara',
      jp: '言葉',
      badge: weakKotobaCount > 0 ? `${weakKotobaCount} Sulit` : '0-Kuota',
      isOffline: true,
      icon: <Languages className="w-4 h-4" />,
    },
    {
      id: 'partikel',
      label: 'Partikel Cloze',
      jp: '助詞',
      badge: '0-Kuota',
      isOffline: true,
      icon: <Zap className="w-4 h-4" />,
    },
    {
      id: 'angka',
      label: 'Angka & Kasir',
      jp: '数字・レジ',
      badge: '0-Kuota',
      isOffline: true,
      icon: <Calculator className="w-4 h-4" />,
    },
    {
      id: 'susun',
      label: 'Susun Kalimat',
      jp: '作文',
      badge: 'AI 2-Arah',
      isOffline: false,
      icon: <Puzzle className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Studio Editorial Header */}
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#C83E37] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Pusat Latihan Terpadu · 特訓スタジオ
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#18263A]">
              Latihan, Flashcard SRS & Kanji Studio
            </h2>
            <p className="text-xs sm:text-sm text-[#6E675A] mt-1">
              Hafalan jangka panjang ala Anki (<strong>Flashcard SRS</strong>),{' '}
              <strong>Kanji N5–N4 + Papan Tulis</strong>, <strong>Henkan</strong>,{' '}
              <strong>Kotoba</strong>, dan <strong>Partikel Cloze</strong>{' '}
              <strong className="text-[#2F5B46]">100% bebas kuota API</strong>, plus Susun Kalimat 2 arah.
            </p>
          </div>
          <span className="hanko-stamp px-2.5 py-1.5 rounded text-sm font-bold shrink-0">
            特訓
          </span>
        </div>

        {/* 7 Drill Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mt-5">
          {tabs.map((t) => {
            const active = activeSubTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeSubTab(t.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A] shadow-sm'
                    : 'bg-white text-[#18263A] border-[#E0D8C5] hover:border-[#18263A]/40 hover:bg-[#F9F6EE]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={active ? 'text-[#D8A85B]' : 'text-[#C83E37]'}>{t.icon}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-white/15 text-[#D8A85B]'
                        : t.isOffline
                        ? 'bg-[#EAF3EE] text-[#2F5B46]'
                        : 'bg-[#F7F0E2] text-[#8E6528]'
                    }`}
                  >
                    {t.badge}
                  </span>
                </div>
                <div className="text-xs font-extrabold mt-2 leading-tight truncate">{t.label}</div>
                <div
                  className={`text-[10px] font-jp mt-0.5 ${
                    active ? 'text-[#A8B8CD]' : 'text-[#8C8474]'
                  }`}
                >
                  {t.jp}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-view Body */}
      {activeSubTab === 'flashcard' && (
        <FlashcardSrsPanel
          fromBab={fromBab}
          toBab={toBab}
          onChangeBab={onChangeBab}
          weakWords={weakWords}
          onSaveSession={onSaveSession}
          onRecordWordAttempt={onRecordWordAttempt}
        />
      )}

      {activeSubTab === 'kanji' && (
        <KanjiStudioPanel
          onSaveSession={onSaveSession}
          onRecordWordAttempt={onRecordWordAttempt}
        />
      )}

      {activeSubTab === 'henkan' && (
        <HenkanQuizPanel
          fromBab={fromBab}
          toBab={toBab}
          onChangeBab={onChangeBab}
          onSaveSession={onSaveSession}
          onRecordWordAttempt={onRecordWordAttempt}
        />
      )}

      {activeSubTab === 'kotoba' && (
        <KotobaQuizPanel
          fromBab={fromBab}
          toBab={toBab}
          onChangeBab={onChangeBab}
          weakWords={weakWords}
          weakModeTrigger={kotobaWeakTrigger}
          onSaveSession={onSaveSession}
          onRecordWordAttempt={onRecordWordAttempt}
        />
      )}

      {activeSubTab === 'partikel' && (
        <ParticleQuizPanel
          onSaveSession={onSaveSession}
          onRecordWordAttempt={onRecordWordAttempt}
        />
      )}

      {activeSubTab === 'angka' && (
        <NumberLabPanel onSaveSession={onSaveSession} />
      )}

      {activeSubTab === 'susun' && (
        <SusunKalimatView
          fromBab={fromBab}
          toBab={toBab}
          onChangeBab={onChangeBab}
          apiKey={apiKey}
          chatModel={chatModel}
          onSaveSession={onSaveSession}
          onOpenSettings={onOpenSettings}
        />
      )}
    </div>
  );
};
