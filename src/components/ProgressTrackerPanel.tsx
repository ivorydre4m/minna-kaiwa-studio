import React, { useState } from 'react';
import {
  Flame,
  TrendingUp,
  Trophy,
  History,
  Trash2,
  Mic,
  Briefcase,
  Puzzle,
} from 'lucide-react';
import { SessionRecord, SessionRecordType } from '../data/types';
import { computeDailyStreak } from '../services/progressStore';

interface ProgressTrackerPanelProps {
  records: SessionRecord[];
  onClearHistory: () => void;
}

const TYPE_META: Record<
  SessionRecordType,
  { label: string; color: string; bg: string; icon: React.ReactNode }
> = {
  kaiwa: {
    label: 'Voice Kaiwa',
    color: '#C83E37',
    bg: 'bg-[#FBECEB] text-[#A8322C] border-[#ECC1BE]',
    icon: <Mic className="w-3.5 h-3.5" />,
  },
  mensetsu: {
    label: 'Mensetsu',
    color: '#18263A',
    bg: 'bg-[#E9EEF5] text-[#18263A] border-[#C6D2E3]',
    icon: <Briefcase className="w-3.5 h-3.5" />,
  },
  susun: {
    label: 'Susun Kalimat',
    color: '#3A6B54',
    bg: 'bg-[#EAF3EE] text-[#274F3D] border-[#BFD8CA]',
    icon: <Puzzle className="w-3.5 h-3.5" />,
  },
};

export const ProgressTrackerPanel: React.FC<ProgressTrackerPanelProps> = ({
  records,
  onClearHistory,
}) => {
  const [filter, setFilter] = useState<'all' | SessionRecordType>('all');

  const streak = computeDailyStreak(records);
  const filtered = filter === 'all' ? records : records.filter((r) => r.type === filter);
  const avgScore =
    filtered.length > 0
      ? Math.round(filtered.reduce((acc, r) => acc + r.score, 0) / filtered.length)
      : 0;
  const bestScore = filtered.length > 0 ? Math.max(...filtered.map((r) => r.score)) : 0;

  // Chronological last 12 sessions for SVG chart
  const chartData = [...filtered].slice(0, 12).reverse();
  const chartW = 600;
  const chartH = 190;
  const padX = 36;
  const padY = 22;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const points = chartData.map((item, idx) => {
    const x =
      chartData.length === 1
        ? padX + innerW / 2
        : padX + (idx / (chartData.length - 1)) * innerW;
    const clamped = Math.max(0, Math.min(100, item.score));
    const y = padY + innerH - (clamped / 100) * innerH;
    return { x, y, item };
  });

  const polylineStr = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath =
    points.length > 1
      ? `M ${points[0].x},${padY + innerH} L ${points.map((p) => `${p.x},${p.y}`).join(' L ')} L ${
          points[points.length - 1].x
        },${padY + innerH} Z`
      : '';

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#18263A] text-[#FCFBF7] rounded-2xl p-4 border border-[#253854]">
          <div className="flex items-center justify-between text-[#D8A85B] mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Daily Streak</span>
            <Flame className="w-4 h-4 text-[#C83E37]" />
          </div>
          <p className="font-serif-jp text-2xl font-extrabold">{streak} Hari</p>
          <p className="text-[10px] text-[#9FB2CC] mt-0.5">Konsistensi latihan harian</p>
        </div>

        <div className="bg-[#FCFBF7] rounded-2xl p-4 border border-[#E5DEC9]">
          <div className="flex items-center justify-between text-[#7E7668] mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Sesi</span>
            <History className="w-4 h-4 text-[#18263A]" />
          </div>
          <p className="font-serif-jp text-2xl font-extrabold text-[#18263A]">{filtered.length}</p>
          <p className="text-[10px] text-[#7E7668] mt-0.5">Sesi terevaluasi</p>
        </div>

        <div className="bg-[#FCFBF7] rounded-2xl p-4 border border-[#E5DEC9]">
          <div className="flex items-center justify-between text-[#7E7668] mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Rata-Rata</span>
            <TrendingUp className="w-4 h-4 text-[#3A6B54]" />
          </div>
          <p className="font-serif-jp text-2xl font-extrabold text-[#3A6B54]">{avgScore}点</p>
          <p className="text-[10px] text-[#7E7668] mt-0.5">Skor rata-rata</p>
        </div>

        <div className="bg-[#FCFBF7] rounded-2xl p-4 border border-[#E5DEC9]">
          <div className="flex items-center justify-between text-[#7E7668] mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Skor Tertinggi</span>
            <Trophy className="w-4 h-4 text-[#B6863E]" />
          </div>
          <p className="font-serif-jp text-2xl font-extrabold text-[#C83E37]">{bestScore}点</p>
          <p className="text-[10px] text-[#7E7668] mt-0.5">Rekor terbaikmu</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'kaiwa', 'mensetsu', 'susun'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                filter === f
                  ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                  : 'bg-[#FCFBF7] text-[#5A544A] border-[#E5DEC9]'
              }`}
            >
              {f === 'all' ? 'Semua Aktivitas' : TYPE_META[f].label}
            </button>
          ))}
        </div>

        {records.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="text-xs font-semibold text-[#8A8273] hover:text-[#C83E37] inline-flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Bersihkan Riwayat
          </button>
        )}
      </div>

      {/* SVG Score Trend Chart */}
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-extrabold text-[#18263A]">
              Grafik Perkembangan Skor (12 Sesi Terakhir)
            </h3>
            <p className="text-[11px] text-[#6E675A]">
              Pantau kenaikan skor Voice Kaiwa, Mensetsu, dan Susun Kalimat dari waktu ke waktu
            </p>
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#7E7668]">
            Belum ada data skor. Selesaikan 1 sesi <strong>Studio Kaiwa</strong>,{' '}
            <strong>Mensetsu</strong>, atau <strong>Susun Kalimat</strong> untuk melihat grafikmu!
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[420px] h-48">
              <defs>
                <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#18263A" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#18263A" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 25, 50, 75, 100].map((val) => {
                const y = padY + innerH - (val / 100) * innerH;
                return (
                  <g key={val}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={chartW - padX}
                      y2={y}
                      stroke="#E5DEC9"
                      strokeDasharray={val === 0 ? undefined : '4 4'}
                    />
                    <text
                      x={padX - 8}
                      y={y + 3}
                      textAnchor="end"
                      fontSize="9"
                      fill="#8A8273"
                      fontWeight="600"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#scoreAreaGrad)" />}
              {points.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#18263A"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylineStr}
                />
              )}

              {points.map((p, idx) => (
                <g key={p.item.id}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="5"
                    fill={TYPE_META[p.item.type].color}
                    stroke="#FCFBF7"
                    strokeWidth="2"
                  />
                  <text
                    x={p.x}
                    y={p.y - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="800"
                    fill="#18263A"
                  >
                    {p.item.score}点
                  </text>
                  <text
                    x={p.x}
                    y={chartH - 4}
                    textAnchor="middle"
                    fontSize="9"
                    fill="#7E7668"
                  >
                    #{idx + 1}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>

      {/* Session History List */}
      {filtered.length > 0 && (
        <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] overflow-hidden">
          <div className="px-4 py-3 bg-[#F9F6EE] border-b border-[#ECE5D5]">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#18263A]">
              Riwayat Latihan ({filtered.length})
            </h4>
          </div>
          <div className="divide-y divide-[#EFE9DC] max-h-96 overflow-y-auto">
            {filtered.map((rec) => {
              const meta = TYPE_META[rec.type];
              return (
                <div
                  key={rec.id}
                  className="p-4 flex items-start justify-between gap-3 hover:bg-[#F9F6EE]/60 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold ${meta.bg}`}
                      >
                        {meta.icon}
                        {meta.label}
                      </span>
                      <span className="text-xs font-bold text-[#18263A]">{rec.subLabel}</span>
                    </div>
                    <p className="text-xs text-[#5A544A] line-clamp-2">{rec.summary}</p>
                    <p className="text-[10px] text-[#8A8273]">
                      {new Date(rec.timestamp).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>
                  <div className="hanko-stamp px-2.5 py-1.5 rounded-lg text-sm font-extrabold shrink-0 bg-[#FBECEB]/50">
                    {rec.score}点
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
