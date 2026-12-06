import React, { useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Circle,
  Search,
  Trash2,
  Volume2,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { SessionRecord, VocabItem, WeakWordEntry } from '../data/types';
import { MINNA_SYLLABUS } from '../data/minnaSyllabus';
import { speakJapanese } from '../services/api';
import { ProgressTrackerPanel } from './ProgressTrackerPanel';

interface VocabBankViewProps {
  vocabList: VocabItem[];
  sessionHistory: SessionRecord[];
  weakWords: WeakWordEntry[];
  initialSubTab?: 'progress' | 'collected' | 'minna';
  onToggleMastered: (id: string) => void;
  onDeleteVocab: (id: string) => void;
  onAddVocab: (items: Omit<VocabItem, 'id' | 'addedAt'>[]) => void;
  onClearHistory: () => void;
  onRemoveWeakWord: (id: string) => void;
  onClearWeakWords: () => void;
  onPracticeWeakWords: () => void;
}

export const VocabBankView: React.FC<VocabBankViewProps> = ({
  vocabList,
  sessionHistory,
  weakWords,
  initialSubTab = 'progress',
  onToggleMastered,
  onDeleteVocab,
  onAddVocab,
  onClearHistory,
  onRemoveWeakWord,
  onClearWeakWords,
  onPracticeWeakWords,
}) => {
  const [subTab, setSubTab] = useState<'progress' | 'collected' | 'minna'>(initialSubTab);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'learning' | 'mastered'>('all');
  const [selectedBab, setSelectedBab] = useState<number>(1);
  const [babSearch, setBabSearch] = useState('');

  const masteredCount = vocabList.filter((v) => v.mastered).length;
  const masteryPct =
    vocabList.length > 0 ? Math.round((masteredCount / vocabList.length) * 100) : 0;

  const filteredCollected = vocabList.filter((v) => {
    const matchSearch =
      !search.trim() ||
      v.word.toLowerCase().includes(search.toLowerCase()) ||
      v.reading.toLowerCase().includes(search.toLowerCase()) ||
      v.meaning.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === 'all' ||
      (statusFilter === 'mastered' && v.mastered) ||
      (statusFilter === 'learning' && !v.mastered);
    return matchSearch && matchStatus;
  });

  const filteredChapters = MINNA_SYLLABUS.filter((c) => {
    if (!babSearch.trim()) return true;
    const q = babSearch.toLowerCase();
    return (
      `bab ${c.chapter}`.includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.level.toLowerCase().includes(q)
    );
  });

  const activeChapter = MINNA_SYLLABUS.find((c) => c.chapter === selectedBab) || MINNA_SYLLABUS[0];

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="pb-4 border-b border-[#E5DEC9] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="hanko-stamp text-[11px] font-bold px-1.5 py-0.5 rounded-xs">
              語彙
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7E7668]">
              Tango-cho & Silabus Minna Bab 1–50
            </span>
          </div>
          <h2 className="font-serif-jp text-2xl sm:text-3xl font-extrabold text-[#18263A]">
            Progres, Kosakata & Silabus
          </h2>
        </div>

        {/* Sub-tab Switcher */}
        <div className="inline-flex flex-wrap bg-[#ECE5D5] p-1 rounded-xl self-start sm:self-auto gap-0.5">
          <button
            type="button"
            onClick={() => setSubTab('progress')}
            className={`px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              subTab === 'progress'
                ? 'bg-[#18263A] text-[#FCFBF7] shadow-xs'
                : 'text-[#5A544A] hover:text-[#18263A]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Progres ({sessionHistory.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('collected')}
            className={`px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              subTab === 'collected'
                ? 'bg-[#18263A] text-[#FCFBF7] shadow-xs'
                : 'text-[#5A544A] hover:text-[#18263A]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Kosakata ({vocabList.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('minna')}
            className={`px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              subTab === 'minna'
                ? 'bg-[#18263A] text-[#FCFBF7] shadow-xs'
                : 'text-[#5A544A] hover:text-[#18263A]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Silabus 1–50
          </button>
        </div>
      </div>

      {subTab === 'progress' ? (
        <ProgressTrackerPanel
          records={sessionHistory}
          weakWords={weakWords}
          onClearHistory={onClearHistory}
          onRemoveWeakWord={onRemoveWeakWord}
          onClearWeakWords={onClearWeakWords}
          onPracticeWeakWords={onPracticeWeakWords}
        />
      ) : subTab === 'collected' ? (
        <div className="space-y-4">
          {/* Mastery Progress & Search Ribbon */}
          <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="min-w-[160px]">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#18263A]">Progres Hafalan</span>
                  <span className="font-extrabold text-[#3A6B54]">
                    {masteredCount}/{vocabList.length} ({masteryPct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#ECE5D5] overflow-hidden">
                  <div
                    className="h-full bg-[#3A6B54] transition-all duration-300"
                    style={{ width: `${masteryPct}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-1">
                {(['all', 'learning', 'mastered'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      statusFilter === st
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : 'bg-white text-[#5A544A] border-[#E5DEC9]'
                    }`}
                  >
                    {st === 'all' ? 'Semua' : st === 'learning' ? 'Belum Hafal' : 'Sudah Hafal'}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-[#7E7668] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kata, bacaan, atau arti..."
                className="w-full rounded-xl border border-[#DDD5C3] bg-white pl-8 pr-3 py-2 text-xs text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
              />
            </div>
          </div>

          {filteredCollected.length === 0 ? (
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-12 text-center space-y-2">
              <span className="inline-block font-serif-jp text-3xl text-[#C83E37]/40">語彙</span>
              <p className="text-sm font-extrabold text-[#18263A]">Belum ada kosakata terkumpul</p>
              <p className="text-xs text-[#6E675A] max-w-md mx-auto">
                Mulai sesi <strong>Studio Kaiwa</strong>, <strong>Chat Roleplay</strong>, atau{' '}
                <strong>Wawancara Mensetsu</strong> — kosakata baru akan otomatis tercatat di buku
                ini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredCollected.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 flex items-start justify-between gap-3 transition-colors ${
                    item.mastered
                      ? 'bg-[#EAF3EE]/60 border-[#BFD8CA]'
                      : 'bg-[#FCFBF7] border-[#E5DEC9]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-base font-bold text-[#18263A] font-jp">
                        {item.word}
                      </span>
                      <span className="text-xs font-medium text-[#C83E37]">{item.reading}</span>
                    </div>
                    <p className="text-xs text-[#3F4855] font-medium">{item.meaning}</p>
                    <p className="text-[10px] uppercase tracking-wider font-semibold text-[#8A8273]">
                      {item.source}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakJapanese(item.word, 0.9)}
                      className="p-1.5 rounded-lg hover:bg-white text-[#5A544A] hover:text-[#C83E37] cursor-pointer"
                      title="Dengar"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleMastered(item.id)}
                      className={`p-1.5 rounded-lg hover:bg-white cursor-pointer ${
                        item.mastered ? 'text-[#3A6B54]' : 'text-[#A09788]'
                      }`}
                      title={item.mastered ? 'Tandai belum hafal' : 'Tandai sudah hafal'}
                    >
                      {item.mastered ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteVocab(item.id)}
                      className="p-1.5 rounded-lg hover:bg-[#FBECEB] text-[#A09788] hover:text-[#C83E37] cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* 2-Pane Editorial Silabus Explorer (Bab 1-50) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 4 Cols: Chapter Index */}
          <div className="lg:col-span-4 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] overflow-hidden">
            <div className="p-3 bg-[#F9F6EE] border-b border-[#ECE5D5]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7E7668] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={babSearch}
                  onChange={(e) => setBabSearch(e.target.value)}
                  placeholder="Cari bab / topik (mis. Bab 14, N4)..."
                  className="w-full rounded-xl border border-[#DDD5C3] bg-white pl-8 pr-3 py-1.5 text-xs text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
                />
              </div>
            </div>
            <div className="max-h-[520px] overflow-y-auto divide-y divide-[#EFE9DC]">
              {filteredChapters.map((ch) => {
                const isSelected = selectedBab === ch.chapter;
                return (
                  <button
                    key={ch.chapter}
                    type="button"
                    onClick={() => setSelectedBab(ch.chapter)}
                    className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#18263A] text-[#FCFBF7]'
                        : 'hover:bg-[#F6F2EA] text-[#1C2431]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider ${
                          isSelected ? 'text-[#D8A85B]' : 'text-[#C83E37]'
                        }`}
                      >
                        Bab {ch.chapter}
                      </span>
                      <p className="text-xs font-bold truncate">{ch.title}</p>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                        isSelected
                          ? 'bg-white/15 text-white'
                          : ch.level === 'N5'
                          ? 'bg-[#EAF3EE] text-[#2F5B46]'
                          : 'bg-[#F7F0E2] text-[#8E6528]'
                      }`}
                    >
                      {ch.level}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 8 Cols: Active Chapter Study Sheet */}
          <div className="lg:col-span-8 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#ECE5D5]">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#C83E37]">
                    Minna no Nihongo · 第{activeChapter.chapter}課
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#EAF3EE] text-[#2F5B46] text-[10px] font-bold">
                    JLPT {activeChapter.level}
                  </span>
                </div>
                <h3 className="font-serif-jp text-xl font-extrabold text-[#18263A]">
                  Bab {activeChapter.chapter}: {activeChapter.title}
                </h3>
                <p className="text-xs text-[#6E675A] mt-0.5">
                  {activeChapter.bunpou.length} Pola Bunpou · {activeChapter.kotoba.length} Kelompok
                  Kotoba Inti
                </p>
              </div>
            </div>

            {/* Bunpou Section */}
            <div>
              <h4 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#8E6528] mb-2.5">
                Pola Kalimat (文法 · Bunpou)
              </h4>
              <div className="space-y-2">
                {activeChapter.bunpou.map((b, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-white border border-[#E5DEC9] border-l-3 border-l-[#18263A] px-3.5 py-2.5 text-xs text-[#18263A] font-jp font-medium"
                  >
                    {b}
                  </div>
                ))}
              </div>
            </div>

            {/* Kotoba Section */}
            <div>
              <h4 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#3A6B54] mb-2.5">
                Kosakata Inti (言葉 · Kotoba dari PDF)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeChapter.kotoba.map((k, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#E5DEC9] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#18263A] font-jp">
                        {k.kanji ? (
                          <ruby>
                            {k.kanji}
                            <rp>(</rp>
                            <rt className="text-[10px] font-normal text-[#C83E37]">{k.kana}</rt>
                            <rp>)</rp>
                          </ruby>
                        ) : (
                          k.kana
                        )}
                      </p>
                      <p className="text-[11px] text-[#5A544A] mt-0.5">{k.meaning}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakJapanese(k.kana.split('/')[0].trim(), 0.9)}
                        className="p-1.5 rounded-lg hover:bg-[#F6F2EA] text-[#6E675A] hover:text-[#C83E37] cursor-pointer"
                        title="Dengar"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onAddVocab([
                            {
                              word: k.kanji || k.kana,
                              reading: k.kana,
                              meaning: k.meaning,
                              source: `Minna Bab ${activeChapter.chapter}`,
                            },
                          ])
                        }
                        className="p-1.5 rounded-lg hover:bg-[#EAF3EE] text-[#6E675A] hover:text-[#3A6B54] cursor-pointer"
                        title="Simpan ke Buku Kosakata"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
