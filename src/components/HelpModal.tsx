import React from 'react';
import { X, Mic, BookOpen, Briefcase, MessageSquare } from 'lucide-react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#18263A]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#DFD7C5] shadow-2xl max-w-lg w-full overflow-hidden">
        <div className="bg-[#18263A] text-[#FCFBF7] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-md bg-[#B6863E] text-white font-serif-jp text-xs font-bold flex items-center justify-center">
              案
            </span>
            <div>
              <h3 className="text-sm font-extrabold">Panduan MinnaKaiwa Studio</h3>
              <p className="text-[11px] text-[#9FB2CC]">Cara memaksimalkan latihan harianmu</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#CBD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs text-[#4C5564]">
          <div className="flex items-start gap-3 rounded-xl bg-white border border-[#E5DEC9] p-3.5">
            <div className="w-8 h-8 rounded-lg bg-[#FBECEB] text-[#C83E37] flex items-center justify-center shrink-0">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-[#18263A]">1. Studio Kaiwa per Bab Minna (1–50)</p>
              <p className="mt-0.5">
                Tentukan rentang bab (misal Bab 1–8). Klik tombol mikrofon dan izinkan akses mic.
                Kalau bingung di tengah obrolan, langsung tanya pakai bahasa Indonesia!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-white border border-[#E5DEC9] p-3.5">
            <div className="w-8 h-8 rounded-lg bg-[#E9EEF5] text-[#18263A] flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-[#18263A]">2. Chat Roleplay + Bantuan Bahasa</p>
              <p className="mt-0.5">
                Cocok saat tanpa mikrofon. Ada toggle Romaji & Arti, tombol audio AI (normal &
                lambat 0.5x), penerjemah Indo → Jepang inline, dan catatan kosakata di sisi kanan.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-white border border-[#E5DEC9] p-3.5">
            <div className="w-8 h-8 rounded-lg bg-[#EAF3EE] text-[#3A6B54] flex items-center justify-center shrink-0">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-[#18263A]">3. Simulasi Wawancara Mensetsu</p>
              <p className="mt-0.5">
                Berisi 50 pertanyaan standar kerja Jepang + editor custom. Selesai simulasi, klik{' '}
                <strong>Analisis & Nilai</strong> untuk melihat skor Keigo, kejelasan, dan saran.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-white border border-[#E5DEC9] p-3.5">
            <div className="w-8 h-8 rounded-lg bg-[#F7F0E2] text-[#B6863E] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-[#18263A]">4. Buku Kosakata & Silabus 50 Bab</p>
              <p className="mt-0.5">
                Semua kosakata baru dari percakapan tersimpan otomatis di kartu Tango-cho, lengkap
                dengan kamus bunpou & kotoba Minna no Nihongo Bab 1–50.
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
