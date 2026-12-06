import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Search,
  Volume2,
  Turtle,
  Sparkles,
  Lightbulb,
  AlertCircle,
  Loader2,
  Send,
  Layers,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import { FULL_BUNPOU_GUIDE } from '../data/bunpouGuide';
import { PARTICLES_GUIDE } from '../data/particlesGuide';
import { AiGrammarExplanation } from '../data/types';
import { explainGrammarWithAi, speakJapanese } from '../services/api';
import { FuriganaText } from './FuriganaText';

interface GrammarGuideViewProps {
  apiKey: string;
  chatModel: string;
  onOpenSettings: () => void;
  onStartParticleQuiz?: () => void;
}

const QUICK_AI_PROMPTS = [
  'Perbedaan partikel は (wa) dan が (ga) lengkap dengan contoh',
  'Perbedaan partikel に (ni) dan で (de) untuk tempat dan waktu',
  'Perbedaan ～まで dan ～までに lengkap dengan contoh',
  'Perbedaan pengandaian ～たら, ～ば, ～と, dan ～なら',
  'Cara mengubah Kata Kerja Grup 1, 2, 3 ke Bentuk-Te (V-て)',
  'Perbedaan あげます, もらいます, dan くれます',
];

export const GrammarGuideView: React.FC<GrammarGuideViewProps> = ({
  apiKey,
  chatModel,
  onOpenSettings,
  onStartParticleQuiz,
}) => {
  const [subTab, setSubTab] = useState<'bunpou' | 'particles' | 'ask'>('bunpou');
  const [showFurigana, setShowFurigana] = useState(true);
  const [showRomaji, setShowRomaji] = useState(true);

  // Bunpou per Bab state
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'N5' | 'N4'>('ALL');
  const [bunpouSearch, setBunpouSearch] = useState('');
  const [selectedBab, setSelectedBab] = useState<number>(1);

  // Particle encyclopedia state
  const [particleSearch, setParticleSearch] = useState('');
  const [selectedParticleId, setSelectedParticleId] = useState<string>('wa');

  // Tanya Sensei AI state
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiResult, setAiResult] = useState<AiGrammarExplanation | null>(null);

  const filteredChapters = useMemo(() => {
    const q = bunpouSearch.trim().toLowerCase();
    return FULL_BUNPOU_GUIDE.filter((ch) => {
      if (levelFilter !== 'ALL' && ch.level !== levelFilter) return false;
      if (!q) return true;
      if (`bab ${ch.chapter}`.includes(q) || String(ch.chapter) === q) return true;
      if (ch.title.toLowerCase().includes(q) || ch.summary.toLowerCase().includes(q)) return true;
      return ch.patterns.some(
        (p) =>
          p.pattern.toLowerCase().includes(q) ||
          p.meaning.toLowerCase().includes(q) ||
          p.explanation.toLowerCase().includes(q) ||
          p.formula.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, bunpouSearch]);

  const activeChapter =
    filteredChapters.find((c) => c.chapter === selectedBab) ||
    filteredChapters[0] ||
    FULL_BUNPOU_GUIDE[0];

  const filteredParticles = useMemo(() => {
    const q = particleSearch.trim().toLowerCase();
    if (!q) return PARTICLES_GUIDE;
    return PARTICLES_GUIDE.filter(
      (p) =>
        p.particle.includes(q) ||
        p.reading.toLowerCase().includes(q) ||
        p.shortSummary.toLowerCase().includes(q) ||
        p.overview.toLowerCase().includes(q) ||
        p.usages.some(
          (u) =>
            u.title.toLowerCase().includes(q) ||
            u.explanation.toLowerCase().includes(q) ||
            u.babRef.toLowerCase().includes(q)
        )
    );
  }, [particleSearch]);

  const activeParticle =
    filteredParticles.find((p) => p.id === selectedParticleId) ||
    filteredParticles[0] ||
    PARTICLES_GUIDE[0];

  const handleAskSensei = async (customQuery?: string) => {
    const q = (customQuery ?? aiQuery).trim();
    if (!q || aiLoading) return;
    setAiQuery(q);
    setSubTab('ask');
    setAiLoading(true);
    setAiError('');
    try {
      const res = await explainGrammarWithAi({
        query: q,
        apiKey,
        model: chatModel,
      });
      setAiResult(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Gagal meminta penjelasan Sensei AI.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="pb-4 border-b border-[#E5DEC9] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="hanko-stamp text-[11px] font-bold px-1.5 py-0.5 rounded-xs">
              文法
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7E7668]">
              Ensiklopedia Bunpou Bab 1–50 & 22 Partikel Lengkap
            </span>
          </div>
          <h2 className="font-serif-jp text-2xl sm:text-3xl font-extrabold text-[#18263A]">
            Panduan Bunpou & Partikel Jepang
          </h2>
          <p className="text-sm text-[#5F594E] mt-1 max-w-2xl">
            Penjelasan lengkap fungsi partikel (<span className="font-jp">は, が, を, に, で</span>,
            dll.) dan pola kalimat <em>Minna no Nihongo</em> dikelompokkan rapi dari Bab 1 hingga
            Bab 50 lengkap dengan rumus, furigana, dan contoh audio.
          </p>
        </div>

        {/* Display Toggles */}
        <div className="flex items-center gap-1.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setShowFurigana((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              showFurigana
                ? 'bg-[#C83E37] text-white border-[#C83E37]'
                : 'bg-[#FCFBF7] text-[#5A544A] border-[#E0D8C5]'
            }`}
          >
            Furigana
          </button>
          <button
            type="button"
            onClick={() => setShowRomaji((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              showRomaji
                ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                : 'bg-[#FCFBF7] text-[#5A544A] border-[#E0D8C5]'
            }`}
          >
            Romaji
          </button>
        </div>
      </div>

      {/* 3 Sub-Tabs + Quick Particle Drill CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap bg-[#ECE5D5] p-1 rounded-xl gap-0.5">
          <button
            type="button"
            onClick={() => setSubTab('bunpou')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              subTab === 'bunpou'
                ? 'bg-[#18263A] text-[#FCFBF7] shadow-xs'
                : 'text-[#5A544A] hover:text-[#18263A]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Bunpou per Bab (1–50)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('particles')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              subTab === 'particles'
                ? 'bg-[#18263A] text-[#FCFBF7] shadow-xs'
                : 'text-[#5A544A] hover:text-[#18263A]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Kamus Partikel ({PARTICLES_GUIDE.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('ask')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              subTab === 'ask'
                ? 'bg-[#18263A] text-[#FCFBF7] shadow-xs'
                : 'text-[#5A544A] hover:text-[#18263A]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D8A85B]" />
            Tanya Sensei AI
          </button>
        </div>

        {onStartParticleQuiz && (
          <button
            type="button"
            onClick={onStartParticleQuiz}
            className="px-4 py-2 rounded-xl bg-[#C83E37] hover:bg-[#A8322C] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            Latihan Partikel Cloze (0-Kuota)
          </button>
        )}
      </div>

      {/* TAB 1: BUNPOU PER BAB 1–50 */}
      {subTab === 'bunpou' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 4 Cols: Filter + Searchable Chapter Directory */}
          <div className="lg:col-span-4 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] overflow-hidden">
            <div className="p-3 bg-[#F9F6EE] border-b border-[#ECE5D5] space-y-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7E7668] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bunpouSearch}
                  onChange={(e) => setBunpouSearch(e.target.value)}
                  placeholder="Cari bab / pola (mis. その, から, まで, pasif)..."
                  className="w-full rounded-xl border border-[#DDD5C3] bg-white pl-8 pr-3 py-2 text-xs text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
                />
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(['ALL', 'N5', 'N4'] as const).map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setLevelFilter(lv)}
                    className={`py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      levelFilter === lv
                        ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                        : 'bg-white text-[#5A544A] border-[#E5DEC9]'
                    }`}
                  >
                    {lv === 'ALL' ? 'Semua (50)' : lv === 'N5' ? 'N5 (1–25)' : 'N4 (26–50)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[580px] overflow-y-auto divide-y divide-[#EFE9DC]">
              {filteredChapters.length === 0 ? (
                <p className="p-5 text-xs text-center text-[#7E7668]">
                  Tidak ada bab yang cocok dengan pencarian &ldquo;{bunpouSearch}&rdquo;.
                </p>
              ) : (
                filteredChapters.map((ch) => {
                  const isActive = activeChapter?.chapter === ch.chapter;
                  return (
                    <button
                      key={ch.chapter}
                      type="button"
                      onClick={() => setSelectedBab(ch.chapter)}
                      className={`w-full text-left px-3.5 py-3 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#18263A] text-[#FCFBF7]'
                          : 'hover:bg-[#F6F2EA] text-[#1C2431]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider ${
                            isActive ? 'text-[#D8A85B]' : 'text-[#C83E37]'
                          }`}
                        >
                          Bab {ch.chapter} · {ch.patterns.length} Pola
                        </span>
                        <p className="text-xs font-bold truncate mt-0.5">{ch.title}</p>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                          isActive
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
                })
              )}
            </div>
          </div>

          {/* Right 8 Cols: Detailed Bunpou Cards for Selected Bab */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-[#18263A] text-[#FCFBF7] rounded-2xl p-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#D8A85B]">
                    Minna no Nihongo · 第{activeChapter.chapter}課
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#C83E37] text-white text-[10px] font-bold">
                    JLPT {activeChapter.level}
                  </span>
                </div>
                <h3 className="font-serif-jp text-xl sm:text-2xl font-extrabold">
                  Bab {activeChapter.chapter}: {activeChapter.title}
                </h3>
                <p className="text-xs text-[#CBD6E6] mt-1">{activeChapter.summary}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleAskSensei(
                    `Jelaskan lebih mendalam seluruh pola bunpou Minna no Nihongo Bab ${activeChapter.chapter} (${activeChapter.title}) beserta tips agar tidak tertukar.`
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D8A85B]" />
                Pendalaman AI
              </button>
            </div>

            {activeChapter.patterns.map((pat, idx) => (
              <div
                key={idx}
                className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#ECE5D5]">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C83E37]">
                      Pola {idx + 1} · Bab {activeChapter.chapter}
                    </span>
                    <h4 className="text-base sm:text-lg font-extrabold text-[#18263A] mt-0.5">
                      <FuriganaText text={pat.pattern} showFurigana={showFurigana} />
                    </h4>
                    <p className="text-xs font-bold text-[#3A6B54] mt-0.5">Arti: {pat.meaning}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleAskSensei(
                        `Jelaskan detail pola bunpou "${pat.pattern}" (Minna Bab ${activeChapter.chapter}) beserta 4 contoh kalimat percakapan sehari-hari.`
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-[#F7F0E2] hover:bg-[#EFE3CA] border border-[#E6D5B4] text-[11px] font-bold text-[#8E6528] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    Contoh Ekstra AI
                  </button>
                </div>

                {/* Formula Box */}
                <div className="rounded-xl bg-[#F6F2EA] border border-[#E5DEC9] px-3.5 py-2.5">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#7E7668] mb-0.5">
                    Rumus / Sambungan (接続)
                  </span>
                  <p className="text-xs font-bold text-[#18263A] font-jp">{pat.formula}</p>
                </div>

                {/* Detailed Explanation */}
                <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                  {pat.explanation}
                </p>

                {/* Optional Pitfall / Note */}
                {pat.note && (
                  <div className="rounded-xl bg-[#F7F0E2] border border-[#E6D5B4] p-3 flex items-start gap-2 text-xs text-[#7A541C]">
                    <Lightbulb className="w-4 h-4 text-[#B6863E] shrink-0 mt-0.5" />
                    <p>{pat.note}</p>
                  </div>
                )}

                {/* Examples */}
                <div className="space-y-2 pt-1">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3A6B54]">
                    Contoh Kalimat (例文)
                  </span>
                  {pat.examples.map((ex, eIdx) => (
                    <div
                      key={eIdx}
                      className="rounded-xl bg-white border border-[#E5DEC9] p-3.5 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-[#18263A]">
                          <FuriganaText text={ex.japanese} showFurigana={showFurigana} />
                        </p>
                        {showRomaji && (
                          <p className="text-xs text-[#C83E37] font-medium">{ex.romaji}</p>
                        )}
                        <p className="text-xs text-[#5A544A]">{ex.indonesian}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakJapanese(ex.japanese, 1.0)}
                          className="p-1.5 rounded-lg bg-[#F6F2EA] hover:bg-[#EFE9DC] text-[#18263A] hover:text-[#C83E37] cursor-pointer"
                          title="Dengar normal"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => speakJapanese(ex.japanese, 0.55)}
                          className="p-1.5 rounded-lg bg-[#F6F2EA] hover:bg-[#EFE9DC] text-[#5A544A] hover:text-[#18263A] cursor-pointer"
                          title="Dengar lambat (0.5x)"
                        >
                          <Turtle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: KAMUS PARTIKEL LENGKAP */}
      {subTab === 'particles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 4 Cols: Particle Selector */}
          <div className="lg:col-span-4 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] overflow-hidden">
            <div className="p-3 bg-[#F9F6EE] border-b border-[#ECE5D5]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7E7668] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={particleSearch}
                  onChange={(e) => setParticleSearch(e.target.value)}
                  placeholder="Cari partikel (wa, de, ni, kara, made, noni)..."
                  className="w-full rounded-xl border border-[#DDD5C3] bg-white pl-8 pr-3 py-2 text-xs text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
                />
              </div>
            </div>

            <div className="max-h-[580px] overflow-y-auto divide-y divide-[#EFE9DC]">
              {filteredParticles.map((p) => {
                const isActive = activeParticle?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedParticleId(p.id)}
                    className={`w-full text-left px-3.5 py-3 flex items-center gap-3 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#18263A] text-[#FCFBF7]'
                        : 'hover:bg-[#F6F2EA] text-[#1C2431]'
                    }`}
                  >
                    <span
                      className={`min-w-12 px-2 py-1.5 rounded-lg font-serif-jp text-sm font-extrabold text-center shrink-0 ${
                        isActive
                          ? 'bg-[#C83E37] text-white'
                          : 'bg-[#F6F2EA] text-[#18263A] border border-[#E5DEC9]'
                      }`}
                    >
                      {p.particle}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-xs font-extrabold ${
                            isActive ? 'text-[#D8A85B]' : 'text-[#C83E37]'
                          }`}
                        >
                          {p.reading}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            isActive
                              ? 'bg-white/15 text-white'
                              : 'bg-[#EAF3EE] text-[#2F5B46]'
                          }`}
                        >
                          {p.level}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] truncate mt-0.5 ${
                          isActive ? 'text-[#CBD6E6]' : 'text-[#5F594E]'
                        }`}
                      >
                        {p.shortSummary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 8 Cols: Particle Encyclopedia Sheet */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-[#18263A] text-[#FCFBF7] rounded-2xl p-5 flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#C83E37] text-white font-serif-jp text-2xl font-extrabold flex items-center justify-center shrink-0 shadow-lg">
                  {activeParticle.particle}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#D8A85B]">
                      Partikel {activeParticle.reading}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/15 text-[10px] font-bold">
                      {activeParticle.level} · {activeParticle.usages.length} Fungsi Utama
                    </span>
                  </div>
                  <h3 className="font-serif-jp text-xl sm:text-2xl font-extrabold mt-0.5">
                    Partikel 「{activeParticle.particle}」 ({activeParticle.reading})
                  </h3>
                  <p className="text-xs text-[#CBD6E6] mt-1.5 leading-relaxed">
                    {activeParticle.overview}
                  </p>
                </div>
              </div>
            </div>

            {/* Comparison / Pitfall Callout */}
            {activeParticle.comparisonNote && (
              <div className="rounded-2xl bg-[#F7F0E2] border border-[#E6D5B4] p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#B6863E] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#7A541C]">
                    {activeParticle.comparisonNote.title}
                  </h4>
                  <p className="text-xs text-[#5E441A] leading-relaxed">
                    {activeParticle.comparisonNote.detail}
                  </p>
                </div>
              </div>
            )}

            {/* Usages Cards */}
            {activeParticle.usages.map((usage, idx) => (
              <div
                key={idx}
                className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#ECE5D5]">
                  <h4 className="text-sm sm:text-base font-extrabold text-[#18263A]">
                    {usage.title}
                  </h4>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-[#E9EEF5] text-[#18263A]">
                    Minna {usage.babRef}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F6F2EA] border border-[#E5DEC9] px-3.5 py-2">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#7E7668]">
                    Rumus Pemakaian
                  </span>
                  <p className="text-xs font-bold text-[#18263A] font-jp mt-0.5">{usage.formula}</p>
                </div>

                <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">
                  {usage.explanation}
                </p>

                <div className="space-y-2 pt-1">
                  {usage.examples.map((ex, eIdx) => (
                    <div
                      key={eIdx}
                      className="rounded-xl bg-white border border-[#E5DEC9] p-3.5 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-[#18263A]">
                          <FuriganaText text={ex.japanese} showFurigana={showFurigana} />
                        </p>
                        {showRomaji && (
                          <p className="text-xs text-[#C83E37] font-medium">{ex.romaji}</p>
                        )}
                        <p className="text-xs text-[#5A544A]">{ex.indonesian}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakJapanese(ex.japanese, 1.0)}
                          className="p-1.5 rounded-lg bg-[#F6F2EA] hover:bg-[#EFE9DC] text-[#18263A] hover:text-[#C83E37] cursor-pointer"
                          title="Dengar normal"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => speakJapanese(ex.japanese, 0.55)}
                          className="p-1.5 rounded-lg bg-[#F6F2EA] hover:bg-[#EFE9DC] text-[#5A544A] hover:text-[#18263A] cursor-pointer"
                          title="Dengar lambat (0.5x)"
                        >
                          <Turtle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: TANYA SENSEI AI */}
      {subTab === 'ask' && (
        <div className="max-w-3xl space-y-5">
          <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-[#18263A] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#C83E37]" />
                Tanya Penjelasan Bunpou atau Partikel ke Sakura-sensei AI
              </h3>
              <p className="text-xs text-[#6E675A] mt-0.5">
                Tanyakan pola kalimat apa saja, perbandingan partikel, atau nuansa percakapan yang
                masih membingungkan.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAskSensei();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="Contoh: Jelaskan bedanya partikel で dan に beserta contohnya..."
                className="flex-1 rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2.5 text-sm text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiQuery.trim()}
                className="px-5 py-2.5 rounded-xl bg-[#C83E37] hover:bg-[#B2322C] text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {aiLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Tanya
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_AI_PROMPTS.map((q, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={aiLoading}
                  onClick={() => handleAskSensei(q)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E5DEC9] hover:border-[#18263A] text-[11px] font-semibold text-[#4C5564] hover:text-[#18263A] cursor-pointer text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {aiError && (
            <div className="rounded-xl bg-[#FBECEB] border border-[#ECC1BE] p-3.5 flex items-center justify-between text-xs text-[#9B2C26]">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#C83E37] shrink-0" />
                <span>{aiError}</span>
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

          {aiLoading && (
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-8 flex items-center justify-center gap-3 text-xs font-bold text-[#18263A]">
              <Loader2 className="w-5 h-5 animate-spin text-[#C83E37]" />
              Sakura-sensei sedang menyiapkan penjelasan detail ber-furigana...
            </div>
          )}

          {aiResult && !aiLoading && (
            <div className="bg-[#FCFBF7] rounded-2xl border-2 border-[#18263A] p-5 sm:p-6 space-y-4 shadow-md">
              <div className="pb-3 border-b border-[#E5DEC9]">
                <h4 className="font-serif-jp text-xl font-extrabold text-[#18263A]">
                  {aiResult.title}
                </h4>
                <p className="text-xs sm:text-sm text-[#4C5564] mt-1 leading-relaxed">
                  {aiResult.summary}
                </p>
              </div>

              <div className="rounded-xl bg-[#F6F2EA] border border-[#E5DEC9] px-4 py-3">
                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#7E7668]">
                  Rumus / Pola Utama
                </span>
                <p className="text-xs sm:text-sm font-bold text-[#18263A] font-jp mt-0.5">
                  {aiResult.formula}
                </p>
              </div>

              <div>
                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3A6B54] mb-1.5">
                  Poin Kunci & Fungsi Penggunaan
                </span>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[#374151] list-disc pl-5">
                  {aiResult.keyPoints.map((kp, i) => (
                    <li key={i}>{kp}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#18263A]">
                  Contoh Kalimat Ber-Furigana
                </span>
                {aiResult.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-white border border-[#E5DEC9] p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[#18263A]">
                        <FuriganaText text={ex.japanese} showFurigana={showFurigana} />
                      </p>
                      {showRomaji && (
                        <p className="text-xs text-[#C83E37] font-medium">{ex.romaji}</p>
                      )}
                      <p className="text-xs text-[#5A544A]">{ex.indonesian}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakJapanese(ex.japanese, 0.95)}
                      className="p-1.5 rounded-lg bg-[#F6F2EA] hover:bg-[#EFE9DC] text-[#C83E37] cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {aiResult.commonMistake && (
                <div className="rounded-xl bg-[#FBECEB] border border-[#ECC1BE] p-3.5 text-xs text-[#8F2822] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#C83E37] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block mb-0.5">Jebakan / Kesalahan Umum:</strong>
                    <p>{aiResult.commonMistake}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
