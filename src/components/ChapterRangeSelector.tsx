import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { getChaptersInRange } from '../data/minnaSyllabus';

interface ChapterRangeSelectorProps {
  fromBab: number;
  toBab: number;
  onChange: (fromBab: number, toBab: number) => void;
  disabled?: boolean;
  compact?: boolean;
}

const PRESETS = [
  { label: 'Bab 1–5', sub: 'Pemula', from: 1, to: 5 },
  { label: 'Bab 1–12', sub: 'Dasar', from: 1, to: 12 },
  { label: 'Bab 1–25', sub: 'N5', from: 1, to: 25 },
  { label: 'Bab 26–50', sub: 'N4', from: 26, to: 50 },
  { label: 'Bab 1–50', sub: 'Penuh', from: 1, to: 50 },
];

export const ChapterRangeSelector: React.FC<ChapterRangeSelectorProps> = ({
  fromBab,
  toBab,
  onChange,
  disabled = false,
  compact = false,
}) => {
  const [showSyllabus, setShowSyllabus] = useState(false);
  const selectedChapters = getChaptersInRange(fromBab, toBab);
  const totalKotoba = selectedChapters.reduce((acc, c) => acc + c.kotoba.length, 0);
  const totalBunpou = selectedChapters.reduce((acc, c) => acc + c.bunpou.length, 0);

  const handleFromChange = (val: number) => {
    const clamped = Math.max(1, Math.min(50, val));
    onChange(clamped, Math.max(clamped, toBab));
  };

  const handleToChange = (val: number) => {
    const clamped = Math.max(1, Math.min(50, val));
    onChange(Math.min(fromBab, clamped), clamped);
  };

  return (
    <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#18263A] text-[#D8A85B] flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#18263A]">
              Batasan Silabus Minna no Nihongo
            </h3>
            <p className="text-[11px] text-[#6E675A]">
              AI membatasi bunpou & kotoba ketat di Bab {fromBab}–{toBab}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F7F0E2] text-[#8E6528] border border-[#E6D5B4]">
          {toBab <= 25 ? 'Shokyu I · N5' : fromBab >= 26 ? 'Shokyu II · N4' : 'Shokyu I–II · N5–N4'}
        </span>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-1.5 mb-3.5">
        {PRESETS.map((p) => {
          const isActive = fromBab === p.from && toBab === p.to;
          return (
            <button
              key={p.label}
              type="button"
              disabled={disabled}
              onClick={() => onChange(p.from, p.to)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border cursor-pointer ${
                isActive
                  ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                  : 'bg-white text-[#414B59] border-[#E0D8C5] hover:border-[#18263A]/40 hover:bg-[#F5EFE3]'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {p.label}{' '}
              <span className={isActive ? 'text-[#D8A85B]' : 'text-[#8C8474]'}>
                · {p.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* From - To Dropdowns */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-1">
            Dari Bab
          </label>
          <select
            disabled={disabled}
            value={fromBab}
            onChange={(e) => handleFromChange(Number(e.target.value))}
            className="w-full rounded-xl border border-[#DDD5C3] bg-white px-3 py-2 text-sm font-semibold text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A] disabled:opacity-50"
          >
            {Array.from({ length: 50 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                Bab {n} ({n <= 25 ? 'N5' : 'N4'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E675A] mb-1">
            Sampai Bab (Max 50)
          </label>
          <select
            disabled={disabled}
            value={toBab}
            onChange={(e) => handleToChange(Number(e.target.value))}
            className="w-full rounded-xl border border-[#DDD5C3] bg-white px-3 py-2 text-sm font-semibold text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A] disabled:opacity-50"
          >
            {Array.from({ length: 50 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                Bab {n} ({n <= 25 ? 'N5' : 'N4'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Expandable Bunpou & Kotoba Preview */}
      {!compact && (
        <div className="mt-3.5 pt-3 border-t border-[#ECE5D5]">
          <button
            type="button"
            onClick={() => setShowSyllabus((s) => !s)}
            className="w-full flex items-center justify-between text-xs font-medium text-[#5A5347] hover:text-[#18263A] transition-colors cursor-pointer"
          >
            <span>
              Aktif: <strong className="text-[#18263A]">{selectedChapters.length} Bab</strong> ·{' '}
              <strong className="text-[#18263A]">{totalBunpou} pola bunpou</strong> ·{' '}
              <strong className="text-[#18263A]">{totalKotoba} kotoba inti</strong>
            </span>
            <span className="inline-flex items-center gap-1 text-[#C83E37] font-bold">
              {showSyllabus ? 'Tutup' : 'Lihat Bunpou & Kotoba'}
              {showSyllabus ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </span>
          </button>

          {showSyllabus && (
            <div className="mt-3 max-h-60 overflow-y-auto space-y-2.5 pr-1">
              {selectedChapters.slice(-8).map((ch) => (
                <div
                  key={ch.chapter}
                  className="rounded-xl bg-white border border-[#E5DEC9] p-3 text-left"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-[#18263A]">
                      Bab {ch.chapter} — {ch.title}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EAF3EE] text-[#2F5B46]">
                      {ch.level}
                    </span>
                  </div>
                  <div className="space-y-1 mb-2">
                    {ch.bunpou.map((b, idx) => (
                      <p key={idx} className="text-xs text-[#4C5564] font-jp">
                        ▪ {b}
                      </p>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {ch.kotoba.slice(0, 6).map((k, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2 py-0.5 rounded bg-[#F6F2EA] border border-[#E5DEC9] text-[#18263A] font-jp"
                        title={k.meaning}
                      >
                        {k.kana} <span className="text-[#7E7668]">({k.meaning})</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
