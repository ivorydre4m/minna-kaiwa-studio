import React, { useState } from 'react';
import { Key, X, CheckCircle2, Volume2, ExternalLink, Sparkles, Radio } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  apiKey: string;
  hasServerKey: boolean;
  voiceName: string;
  chatModel: string;
  liveModel: string;
  onSave: (apiKey: string, voiceName: string, chatModel: string, liveModel: string) => void;
}

const VOICES = [
  { id: 'Aoede', label: 'Aoede (Wanita — Ramah & Natural)' },
  { id: 'Kore', label: 'Kore (Wanita — Jelas & Profesional)' },
  { id: 'Puck', label: 'Puck (Pria — Santai & Enerjik)' },
  { id: 'Charon', label: 'Charon (Pria — Tenang & Formal)' },
];

const CHAT_MODELS = [
  { id: 'gemini-3.5-flash', label: 'Gemini 3.5 Flash (Rekomendasi — Cepat & Aktif)' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash Lite (Paling Ringan & Hemat)' },
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Lebih Pintar)' },
  { id: 'gemini-3.1-pro-preview', label: 'Gemini 3.1 Pro Preview (Butuh Billing)' },
  { id: 'gemini-4-neon', label: 'Gemini 4 Neon (Butuh Billing)' },
];

const LIVE_MODELS = [
  { id: 'gemini-3.1-flash-live-preview', label: 'Gemini 3.1 Flash Live (Rekomendasi — 0.3s Respons!)' },
  { id: 'gemini-2.5-flash-native-audio-latest', label: 'Gemini 2.5 Flash Native Audio (Tuned)' },
  { id: 'gemini-3.8-live', label: 'Gemini 3.8 Live' },
  { id: 'gemini-4-live', label: 'Gemini 4 Live' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  apiKey,
  hasServerKey,
  voiceName,
  chatModel,
  liveModel,
  onSave,
}) => {
  const [draftKey, setDraftKey] = useState(apiKey);
  const [draftVoice, setDraftVoice] = useState(voiceName);
  const [draftModel, setDraftModel] = useState(chatModel);
  const [draftLiveModel, setDraftLiveModel] = useState(liveModel);
  const [draftEconomyTts, setDraftEconomyTts] = useState<boolean>(
    () => localStorage.getItem('minnakaiwa_tts_economy') === 'true'
  );

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('minnakaiwa_tts_economy', draftEconomyTts ? 'true' : 'false');
    onSave(draftKey.trim(), draftVoice, draftModel, draftLiveModel);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#18263A]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FCFBF7] rounded-2xl border border-[#DFD7C5] shadow-2xl max-w-md w-full overflow-hidden">
        <div className="bg-[#18263A] text-[#FCFBF7] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-md bg-[#C83E37] text-white font-serif-jp text-xs font-bold flex items-center justify-center">
              設
            </span>
            <div>
              <h3 className="text-sm font-extrabold">Pengaturan MinnaKaiwa Studio</h3>
              <p className="text-[11px] text-[#9FB2CC]">Konfigurasi API Key, Model & Suara</p>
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {hasServerKey && (
            <div className="rounded-xl bg-[#EAF3EE] border border-[#BFD8CA] p-3 text-xs text-[#274F3D] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#3A6B54] shrink-0" />
              <span>
                API Key dari file <code>.env</code> server aktif. Biarkan kolom di bawah kosong jika
                ingin tetap memakai key server.
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#18263A] mb-1.5 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[#C83E37]" />
              Gemini API Key (Opsional Override)
            </label>
            <input
              type="password"
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full rounded-xl border border-[#DDD5C3] bg-white px-3 py-2.5 text-sm text-[#1C2431] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
            />
            <p className="text-[11px] text-[#6D6659] mt-1.5">
              Disimpan lokal di browser. Belum punya key?{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[#C83E37] font-semibold hover:underline inline-flex items-center gap-0.5"
              >
                Google AI Studio <ExternalLink className="w-3 h-3" />
              </a>
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#18263A] mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#B6863E]" />
              Model AI (Chat Roleplay & Evaluasi Mensetsu)
            </label>
            <select
              value={draftModel}
              onChange={(e) => setDraftModel(e.target.value)}
              className="w-full rounded-xl border border-[#DDD5C3] bg-white px-3 py-2.5 text-sm text-[#1C2431] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
            >
              {CHAT_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#18263A] mb-1.5 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-[#C83E37]" />
              Model Voice Real-Time (Gemini Live API)
            </label>
            <select
              value={draftLiveModel}
              onChange={(e) => setDraftLiveModel(e.target.value)}
              className="w-full rounded-xl border border-[#DDD5C3] bg-white px-3 py-2.5 text-sm text-[#1C2431] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
            >
              {LIVE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#18263A] mb-1.5 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-[#3A6B54]" />
              Karakter Suara AI (Live & TTS)
            </label>
            <select
              value={draftVoice}
              onChange={(e) => setDraftVoice(e.target.value)}
              className="w-full rounded-xl border border-[#DDD5C3] bg-white px-3 py-2.5 text-sm text-[#1C2431] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
            >
              {VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F6F2EA] border border-[#E5DEC9] cursor-pointer">
            <input
              type="checkbox"
              checked={draftEconomyTts}
              onChange={(e) => setDraftEconomyTts(e.target.checked)}
              className="mt-0.5 rounded border-[#DDD5C3] text-[#18263A]"
            />
            <div>
              <span className="block text-xs font-bold text-[#18263A]">
                Mode Hemat Kuota Audio (Browser TTS 0-Kuota)
              </span>
              <span className="block text-[11px] text-[#6D6659] mt-0.5">
                Gunakan suara Jepang bawaan browser untuk tombol Dengar di seluruh aplikasi agar
                kuota Gemini API tidak terpakai untuk TTS.
              </span>
            </div>
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#EAE3D2]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#5E584D] hover:bg-[#EFE9DC] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#18263A] hover:bg-[#223652] text-[#FCFBF7] text-xs font-bold shadow-sm cursor-pointer"
            >
              Simpan Pengaturan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
