import React, { useEffect, useState } from 'react';
import {
  Smartphone,
  Download,
  RefreshCw,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Info,
  Sparkles,
} from 'lucide-react';

interface DownloadApkViewProps {
  canInstallPwa: boolean;
  onInstallPwa: () => void;
}

const APK_PATH = '/downloads/MinnaKaiwa.apk';
const APK_FILENAME = 'MinnaKaiwa-Studio.apk';
const APK_SIZE_LABEL = '2,3 MB';
const PACKAGE_NAME = 'app.vercel.minna_kaiwa_studio.twa';

export const DownloadApkView: React.FC<DownloadApkViewProps> = ({
  canInstallPwa,
  onInstallPwa,
}) => {
  const [downloaded, setDownloaded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    try {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
      setIsStandalone(standalone);
    } catch {
      // ignore
    }
  }, []);

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}${APK_PATH}`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      // ignore clipboard errors on restricted contexts
    }
  };

  const highlights = [
    {
      icon: <RefreshCw className="w-4 h-4 text-[#C83E37]" />,
      title: 'Auto-Update Otomatis',
      desc: 'Terhubung langsung ke server terbaru. Setiap materi, kuis, atau fitur baru langsung muncul tanpa perlu install ulang APK.',
    },
    {
      icon: <Smartphone className="w-4 h-4 text-[#2F5B46]" />,
      title: '100% Full-Screen Native',
      desc: 'Terverifikasi Digital Asset Links (TWA) — berjalan layar penuh tanpa bar alamat Chrome sehingga terasa seperti aplikasi asli.',
    },
    {
      icon: <Zap className="w-4 h-4 text-[#8E6528]" />,
      title: `Ringan & Hemat Memori (${APK_SIZE_LABEL})`,
      desc: 'Ukuran kecil, buka super cepat, dan mendukung penuh mikrofon Push-to-Talk untuk Studio Kaiwa serta Mensetsu.',
    },
    {
      icon: <ShieldCheck className="w-4 h-4 text-[#18263A]" />,
      title: 'Akses Cepat dari Home Screen',
      desc: 'Ikon Hanko MinnaKaiwa lengkap dengan shortcut cepat menuju Studio Kaiwa, Flashcard SRS, dan Latihan Kanji.',
    },
  ];

  const steps = [
    {
      num: '1',
      title: 'Unduh File APK',
      desc: `Ketuk tombol "Unduh ${APK_FILENAME}" di atas dan tunggu file (${APK_SIZE_LABEL}) selesai diunduh.`,
    },
    {
      num: '2',
      title: 'Buka File dari HP Android',
      desc: `Ketuk notifikasi unduhan selesai atau buka folder Download di File Manager lalu pilih ${APK_FILENAME}.`,
    },
    {
      num: '3',
      title: 'Izinkan Instalasi Aplikasi',
      desc: 'Jika muncul dialog keamanan Android, pilih Setelan → aktifkan "Izinkan dari sumber ini" (Allow from this source), lalu ketuk Install.',
    },
    {
      num: '4',
      title: 'Buka & Mulai Berlatih',
      desc: 'Buka aplikasi MinnaKaiwa dari Home Screen. Izinkan akses Mikrofon saat pertama kali memakai Studio Kaiwa / Mensetsu.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* HERO DOWNLOAD CARD */}
      <section className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          {/* App Emblem */}
          <div className="flex items-center gap-4 md:block shrink-0">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-[#E5DEC9] shadow-md bg-[#18263A]">
              <img
                src="/icons/icon-192.png"
                alt="Ikon Aplikasi MinnaKaiwa Studio"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:hidden">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#C83E37]">
                <Sparkles className="w-3.5 h-3.5" />
                Android TWA · アプリ
              </div>
              <h1 className="text-xl font-extrabold text-[#18263A] leading-tight mt-0.5">
                MinnaKaiwa Studio APK
              </h1>
            </div>
          </div>

          {/* Info & Download CTA */}
          <div className="flex-1 min-w-0">
            <div className="hidden md:inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#C83E37] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Aplikasi Android Resmi · アンドロイド版
            </div>
            <div className="hidden md:flex items-center justify-between gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#18263A] tracking-tight">
                Unduh MinnaKaiwa Studio (.apk)
              </h1>
              <span className="hanko-stamp px-2.5 py-1.5 rounded text-sm font-bold shrink-0">
                携帯
              </span>
            </div>
            <p className="text-sm text-[#5A544A] mt-2 leading-relaxed max-w-2xl">
              Pasang <strong>MinnaKaiwa Studio</strong> langsung di HP Android kamu dalam satu klik.
              Berbasis <strong>Trusted Web Activity (TWA)</strong> yang sudah terverifikasi, tampil
              penuh tanpa bar browser, dan <strong>otomatis ikut ter-update</strong> setiap kali ada
              fitur atau materi baru.
            </p>

            {/* Status badges */}
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EAF3EE] text-[#2F5B46] border border-[#BFD8CA] text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Signed APK · Verified Full-Screen
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F7F0E2] text-[#8E6528] border border-[#E6D5B4] text-xs font-bold">
                Android 8.0+ · {APK_SIZE_LABEL}
              </span>
              {isStandalone && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E9EEF5] text-[#18263A] border border-[#C6D2E3] text-xs font-bold">
                  <Smartphone className="w-3.5 h-3.5" />
                  Sedang Berjalan di Mode Aplikasi
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <a
                href={APK_PATH}
                download={APK_FILENAME}
                onClick={() => setDownloaded(true)}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-[#C83E37] hover:bg-[#B2342E] active:scale-[0.99] text-white text-sm font-extrabold shadow-md shadow-[#C83E37]/20 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Unduh {APK_FILENAME}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-white/20">
                  {APK_SIZE_LABEL}
                </span>
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-[#F6F2EA] text-[#18263A] border border-[#DFD7C5] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-[#2F5B46]" />
                    <span className="text-[#2F5B46]">Link APK Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#6E675A]" />
                    <span>Salin Link untuk HP</span>
                  </>
                )}
              </button>

              {canInstallPwa && (
                <button
                  type="button"
                  onClick={onInstallPwa}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#18263A] hover:bg-[#233754] text-[#FCFBF7] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4 text-[#D8A85B]" />
                  <span>Install Instan (PWA)</span>
                </button>
              )}
            </div>

            {downloaded && (
              <div className="mt-4 rounded-xl bg-[#EAF3EE] border border-[#BFD8CA] px-4 py-3 text-xs text-[#274F3D] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Unduhan dimulai!</strong> Jika tidak otomatis mulai dalam beberapa detik,{' '}
                  <a
                    href={APK_PATH}
                    download={APK_FILENAME}
                    className="underline font-extrabold hover:opacity-80"
                  >
                    klik di sini untuk mengunduh ulang
                  </a>
                  . Ikuti panduan instalasi 4 langkah di bawah setelah file selesai diunduh.
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FEATURE HIGHLIGHTS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {highlights.map((item) => (
          <div
            key={item.title}
            className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 flex items-start gap-3.5"
          >
            <div className="w-9 h-9 rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] flex items-center justify-center shrink-0">
              {item.icon}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-[#18263A]">{item.title}</h2>
              <p className="text-xs text-[#6E675A] mt-1 leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* INSTALLATION GUIDE */}
      <section className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#C83E37]">
              Panduan Singkat
            </p>
            <h2 className="text-lg font-extrabold text-[#18263A]">
              Cara Install APK di HP Android
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#7A6F5D]">~1 Menit</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {steps.map((step) => (
            <div
              key={step.num}
              className="rounded-xl bg-[#F9F6EE] border border-[#E5DEC9] p-4 flex flex-col"
            >
              <div className="w-7 h-7 rounded-lg bg-[#18263A] text-[#FCFBF7] text-xs font-extrabold flex items-center justify-center mb-3">
                {step.num}
              </div>
              <h3 className="text-xs font-extrabold text-[#18263A]">{step.title}</h3>
              <p className="text-xs text-[#5A544A] mt-1.5 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TECHNICAL METADATA & IOS TIP */}
      <section className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#F7F0E2] border border-[#E6D5B4] flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-4 h-4 text-[#8E6528]" />
          </div>
          <div className="text-xs text-[#5A544A] space-y-1">
            <p className="font-bold text-[#18263A]">Detail Paket & Pengguna iPhone/iPad</p>
            <p>
              Package ID: <code className="font-mono font-semibold text-[#18263A]">{PACKAGE_NAME}</code>{' '}
              · Jenis: Android Signed TWA APK · Ukuran: {APK_SIZE_LABEL}
            </p>
            <p className="text-[#6E675A]">
              Memakai <strong>iPhone / iPad</strong>? Buka website ini di <strong>Safari</strong> →
              ketuk ikon <strong>Share (Bagikan)</strong> → pilih <strong>Add to Home Screen</strong>{' '}
              untuk tampilan full-screen serupa.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
