import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  Lightbulb,
  AlertCircle,
  BookmarkPlus,
  Loader2,
  Waves,
  MessageSquare,
  ArrowUpRight,
  ScrollText,
  Award,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { ChapterRangeSelector } from './ChapterRangeSelector';
import { FuriganaText } from './FuriganaText';
import { buildMinnaSystemPrompt, getChaptersInRange } from '../data/minnaSyllabus';
import {
  GeminiLiveVoiceClient,
  LiveConnectionStatus,
  LiveTranscriptEntry,
} from '../services/geminiLiveClient';
import { evaluateKaiwa, extractVocabFromTranscript, speakJapanese } from '../services/api';
import { KaiwaEvaluation, SessionRecord, VocabItem } from '../data/types';

interface VoiceKaiwaViewProps {
  fromBab: number;
  toBab: number;
  onChangeBab: (from: number, to: number) => void;
  apiKey: string;
  voiceName: string;
  liveModel: string;
  chatModel: string;
  onAddVocab: (items: Omit<VocabItem, 'id' | 'addedAt'>[]) => void;
  onSaveSession: (record: Omit<SessionRecord, 'id' | 'timestamp'>) => void;
  onOpenSettings: () => void;
  onSwitchToChat: () => void;
}

export const VoiceKaiwaView: React.FC<VoiceKaiwaViewProps> = ({
  fromBab,
  toBab,
  onChangeBab,
  apiKey,
  voiceName,
  liveModel,
  chatModel,
  onAddVocab,
  onSaveSession,
  onOpenSettings,
  onSwitchToChat,
}) => {
  const clientRef = useRef<GeminiLiveVoiceClient | null>(null);
  const [status, setStatus] = useState<LiveConnectionStatus>('idle');
  const [statusDetail, setStatusDetail] = useState('Studio siap — klik mikrofon untuk mulai');
  const [error, setError] = useState('');
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0);
  const [activeSpeaker, setActiveSpeaker] = useState<'mic' | 'ai' | null>(null);
  const [transcript, setTranscript] = useState<LiveTranscriptEntry[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [extractedCount, setExtractedCount] = useState<number | null>(null);
  const [testingAudio, setTestingAudio] = useState(false);
  const [aiChunks, setAiChunks] = useState(0);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<KaiwaEvaluation | null>(null);

  useEffect(() => {
    return () => {
      clientRef.current?.disconnect();
    };
  }, []);

  const isLive = status === 'connected';
  const isConnecting = status === 'connecting';

  const handleStartVoice = async () => {
    setError('');
    setExtractedCount(null);
    setEvaluation(null);
    setAiChunks(0);
    setTranscript([]);

    const systemInstruction = buildMinnaSystemPrompt(fromBab, toBab, 'voice');
    const client = new GeminiLiveVoiceClient();
    clientRef.current = client;

    await client.connect({
      apiKey,
      systemInstruction,
      voiceName,
      model: liveModel,
      initialPrompt: 'こんにちは！はじめましょう。',
      callbacks: {
        onStatusChange: (nextStatus, detail) => {
          setStatus(nextStatus);
          if (detail) setStatusDetail(detail);
        },
        onTranscript: (role, chunk, isTurnComplete) => {
          if (!chunk && isTurnComplete) return;
          if (!chunk.trim()) return;
          setTranscript((prev) => {
            const last = prev[prev.length - 1];
            if (last && last.role === role && Date.now() - last.timestamp < 5000) {
              return [
                ...prev.slice(0, -1),
                { ...last, text: `${last.text}${chunk}`, timestamp: Date.now() },
              ];
            }
            return [
              ...prev,
              {
                id: `${Date.now()}-${Math.random()}`,
                role,
                text: chunk,
                timestamp: Date.now(),
              },
            ];
          });
        },
        onVolumeChange: (lvl, src) => {
          setVolume(lvl);
          setActiveSpeaker(lvl > 0.05 ? src : null);
        },
        onAudioStats: ({ chunksReceived }) => {
          setAiChunks(chunksReceived);
        },
        onError: (msg) => {
          setError(msg);
        },
      },
    });
  };

  const runKaiwaEvaluation = async (entries: LiveTranscriptEntry[]) => {
    if (entries.length < 2) return;
    setEvaluating(true);
    setError('');
    try {
      const fullText = entries
        .map((t) => `${t.role === 'assistant' ? 'Sakura-sensei' : 'Pengguna'}: ${t.text}`)
        .join('\n');
      const bunpouFocus = getChaptersInRange(fromBab, toBab)
        .slice(-3)
        .flatMap((c) => c.bunpou);

      const res = await evaluateKaiwa({
        transcript: fullText,
        fromBab,
        toBab,
        bunpouFocus,
        apiKey,
        model: chatModel,
      });

      setEvaluation(res);
      onSaveSession({
        type: 'kaiwa',
        score: Math.round(res.overallScore || 0),
        subLabel: `Voice Kaiwa · Bab ${fromBab}–${toBab}`,
        summary: res.summary,
      });

      if (res.vocabulary?.length) {
        onAddVocab(
          res.vocabulary.map((v) => ({
            ...v,
            source: `Studio Kaiwa (Bab ${fromBab}–${toBab})`,
          }))
        );
        setExtractedCount(res.vocabulary.length);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menganalisis sesi suara.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleStopVoice = () => {
    const currentEntries = [...transcript];
    clientRef.current?.disconnect();
    clientRef.current = null;
    setStatus('idle');
    setStatusDetail(
      currentEntries.length >= 2 ? 'Sesi selesai — mengevaluasi percakapan...' : 'Sesi selesai'
    );
    setVolume(0);
    setActiveSpeaker(null);
    setMuted(false);

    if (currentEntries.length >= 2) {
      runKaiwaEvaluation(currentEntries);
    }
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    clientRef.current?.setMuted(next);
  };

  const handleExtractVocab = async () => {
    if (transcript.length === 0) return;
    setExtracting(true);
    try {
      const fullText = transcript
        .map((t) => `${t.role === 'assistant' ? 'AI' : 'User'}: ${t.text}`)
        .join('\n');
      const items = await extractVocabFromTranscript({ transcript: fullText, apiKey });
      if (items.length > 0) {
        onAddVocab(
          items.map((v) => ({
            ...v,
            source: `Studio Kaiwa (Bab ${fromBab}–${toBab})`,
          }))
        );
        setExtractedCount(items.length);
      } else {
        setExtractedCount(0);
      }
    } finally {
      setExtracting(false);
    }
  };

  const samplePrompts = getChaptersInRange(fromBab, toBab)
    .slice(-2)
    .flatMap((c) => c.samplePrompts)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Editorial Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E5DEC9]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="hanko-stamp text-[11px] font-bold px-1.5 py-0.5 rounded-xs">
              会話
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7E7668]">
              Voice Studio · Minna no Nihongo
            </span>
          </div>
          <h1 className="font-serif-jp text-2xl sm:text-3xl font-extrabold text-[#18263A] tracking-tight">
            Studio Percakapan Bahasa Jepang
          </h1>
          <p className="text-sm text-[#5F594E] mt-1 max-w-2xl">
            Berlatih bicara real-time dua arah dengan batasan kosakata dan tata bahasa tepat sesuai
            bab yang sedang kamu pelajari.
          </p>
        </div>

        <button
          type="button"
          onClick={onSwitchToChat}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[#FCFBF7] border border-[#DDD5C3] text-[#18263A] hover:bg-[#18263A] hover:text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Pindah ke Chat Teks
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 2-Column Asymmetric Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (5 cols): Dark Aizome Indigo Voice Console */}
        <div className="lg:col-span-5 bg-[#18263A] text-[#FCFBF7] rounded-2xl border border-[#253854] shadow-xl shadow-[#18263A]/10 overflow-hidden flex flex-col">
          {/* Console Top Strip */}
          <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isLive
                    ? 'bg-[#6ED4A0] animate-pulse'
                    : isConnecting
                    ? 'bg-[#E6B85C] animate-pulse'
                    : 'bg-white/30'
                }`}
              />
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B6C6DC]">
                {isLive ? 'On Air · Live Audio' : isConnecting ? 'Menyambung' : 'Standby'}
              </span>
            </div>
            <span className="text-[11px] font-jp text-[#D8A85B] font-semibold">
              第{fromBab}課〜第{toBab}課
            </span>
          </div>

          {/* Center Mic Deck */}
          <div className="px-6 py-8 flex flex-col items-center text-center relative">
            {/* Decorative Subtle Kanji Watermark */}
            <span
              aria-hidden
              className="pointer-events-none select-none font-serif-jp text-[110px] font-bold text-white/[0.03] absolute top-2 right-4 leading-none"
            >
              話
            </span>

            {/* Architectural Vermilion Mic Trigger */}
            <div className="relative flex items-center justify-center my-2">
              {(isLive || isConnecting) && (
                <span
                  className={`absolute -inset-3 rounded-full animate-studio-ripple ${
                    isConnecting ? 'bg-[#D8A85B]/35' : 'bg-[#C83E37]/40'
                  }`}
                />
              )}
              <div className="p-2 rounded-full border border-white/15 bg-white/5">
                <button
                  type="button"
                  onClick={isLive || isConnecting ? handleStopVoice : handleStartVoice}
                  style={{
                    transform: isLive ? `scale(${1 + volume * 0.12})` : undefined,
                  }}
                  className={`relative z-10 w-28 h-28 rounded-full flex flex-col items-center justify-center text-[#FCFBF7] shadow-2xl transition-all duration-150 cursor-pointer ${
                    isLive
                      ? 'bg-[#C83E37] ring-4 ring-[#C83E37]/30'
                      : isConnecting
                      ? 'bg-[#B6863E]'
                      : 'bg-[#C83E37] hover:bg-[#D94B44] ring-4 ring-white/10'
                  }`}
                >
                  {isConnecting ? (
                    <Loader2 className="w-9 h-9 animate-spin" />
                  ) : isLive ? (
                    <Waves className="w-9 h-9" />
                  ) : (
                    <Mic className="w-9 h-9" />
                  )}
                  <span className="text-[11px] font-bold mt-1.5 tracking-wide">
                    {isConnecting ? 'Tunggu...' : isLive ? 'LIVE' : 'MULAI'}
                  </span>
                </button>
              </div>
            </div>

            {/* Equalizer Visual Strip */}
            <div className="mt-4 h-6 flex items-center justify-center gap-1">
              {Array.from({ length: 9 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`w-1 rounded-full transition-all duration-150 ${
                    isLive
                      ? activeSpeaker === 'ai'
                        ? 'bg-[#D8A85B]'
                        : 'bg-[#6ED4A0]'
                      : 'bg-white/15 h-1.5'
                  }`}
                  style={
                    isLive
                      ? {
                          height: `${Math.max(
                            6,
                            Math.min(24, 6 + volume * 26 * (1 - Math.abs(idx - 4) * 0.14))
                          )}px`,
                        }
                      : undefined
                  }
                />
              ))}
            </div>

            <p className="mt-2 text-sm font-bold text-[#FCFBF7]">{statusDetail}</p>
            {isLive && (
              <p className="text-xs text-[#9FB2CC] mt-1">
                {activeSpeaker === 'ai'
                  ? 'Sakura-sensei sedang berbicara...'
                  : activeSpeaker === 'mic'
                  ? 'Mendengarkan suaramu...'
                  : 'Silakan bicara dalam bahasa Jepang'}
                {aiChunks > 0 && (
                  <span className="block text-[11px] text-[#7AD0A6] font-semibold mt-0.5">
                    Audio AI aktif ({aiChunks} paket diterima)
                  </span>
                )}
              </p>
            )}

            {/* Action Buttons */}
            <div className="mt-6 w-full flex flex-col gap-2">
              {!isLive && !isConnecting ? (
                <>
                  <button
                    type="button"
                    onClick={handleStartVoice}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#FCFBF7] hover:bg-white text-[#18263A] text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                  >
                    <Mic className="w-4 h-4 text-[#C83E37]" />
                    Mulai Percakapan (Bab {fromBab}–{toBab})
                  </button>
                  <button
                    type="button"
                    disabled={testingAudio}
                    onClick={async () => {
                      setTestingAudio(true);
                      await speakJapanese(
                        'こんにちは！さくら先生です。きょうも日本語を練習しましょう！',
                        1.0
                      );
                      setTestingAudio(false);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[#FCFBF7] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {testingAudio ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-[#D8A85B]" />
                    )}
                    Tes Suara AI
                  </button>
                </>
              ) : (
                <div className="flex gap-2">
                  {isLive && (
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 border cursor-pointer ${
                        muted
                          ? 'bg-[#B6863E]/25 border-[#D8A85B]/50 text-[#F4DCAC]'
                          : 'bg-white/10 border-white/15 text-white hover:bg-white/15'
                      }`}
                    >
                      {muted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      {muted ? 'Unmute' : 'Bisukan'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleStopVoice}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#C83E37] hover:bg-[#B2322C] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <PhoneOff className="w-3.5 h-3.5" />
                    {isConnecting ? 'Batal' : 'Akhiri Sesi'}
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-4 w-full rounded-xl bg-[#C83E37]/20 border border-[#E67B75]/40 p-3 text-left flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#F6A6A1] shrink-0 mt-0.5" />
                <div className="text-xs text-[#FBE4E2] space-y-1">
                  <p>{error}</p>
                  {!apiKey && (
                    <button
                      type="button"
                      onClick={onOpenSettings}
                      className="underline font-bold text-[#F4DCAC]"
                    >
                      Buka Pengaturan API Key →
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bilingual Tip Footer */}
          <div className="px-5 py-3.5 bg-[#121D2D] border-t border-white/10 flex items-start gap-2.5 text-[11px] text-[#B6C6DC]">
            <Lightbulb className="w-4 h-4 text-[#D8A85B] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#FCFBF7]">Bilingual Fallback:</strong> Bingung di tengah
              obrolan? Langsung ucapkan <em>&ldquo;Artinya apa ya?&rdquo;</em> dalam bahasa
              Indonesia.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN (7 cols): Chapter Range + Washi Live Transcript Sheet */}
        <div className="lg:col-span-7 space-y-5">
          <ChapterRangeSelector
            fromBab={fromBab}
            toBab={toBab}
            onChange={onChangeBab}
            disabled={isLive || isConnecting}
          />

          {/* Washi Live Transcript Paper */}
          <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#ECE5D5] flex flex-wrap items-center justify-between gap-2 bg-[#F9F6EE]">
              <div className="flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-[#18263A]" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#18263A]">
                  Lembar Transkrip Real-Time
                </span>
              </div>
              {transcript.length > 0 && (
                <div className="flex items-center gap-1.5">
                  {!isLive && !isConnecting && transcript.length >= 2 && (
                    <button
                      type="button"
                      disabled={evaluating}
                      onClick={() => runKaiwaEvaluation(transcript)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#18263A] text-xs font-bold text-[#FCFBF7] hover:bg-[#233652] disabled:opacity-50 cursor-pointer"
                    >
                      {evaluating ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Award className="w-3.5 h-3.5 text-[#D8A85B]" />
                      )}
                      {evaluation ? 'Analisis Ulang' : 'Evaluasi Sesi'}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={extracting}
                    onClick={handleExtractVocab}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EAF3EE] border border-[#BFD8CA] text-xs font-bold text-[#274F3D] hover:bg-[#DCECE3] disabled:opacity-50 cursor-pointer"
                  >
                    {extracting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <BookmarkPlus className="w-3.5 h-3.5" />
                    )}
                    Simpan Kosakata
                  </button>
                </div>
              )}
            </div>

            <div className="p-5">
              {extractedCount !== null && (
                <div className="mb-3 text-xs px-3 py-2 rounded-xl bg-[#EAF3EE] text-[#274F3D] border border-[#BFD8CA] font-medium">
                  {extractedCount > 0
                    ? `Berhasil menyimpan ${extractedCount} kosakata baru ke Buku Kosakata!`
                    : 'Belum ada kosakata baru untuk diekstrak.'}
                </div>
              )}

              {transcript.length === 0 ? (
                <div className="py-6 space-y-4">
                  <p className="text-xs text-[#6E675A]">
                    Transkrip ucapan kamu dan Sakura-sensei akan muncul otomatis di sini saat sesi
                    suara berlangsung.
                  </p>
                  {samplePrompts.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E6528]">
                        Contoh Kalimat Target Bab {fromBab}–{toBab}:
                      </p>
                      <div className="space-y-1.5">
                        {samplePrompts.map((p, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#E5DEC9] px-3.5 py-2.5"
                          >
                            <span className="text-xs font-semibold text-[#18263A] font-jp">
                              {p}
                            </span>
                            <button
                              type="button"
                              onClick={() => speakJapanese(p, 0.95)}
                              className="p-1.5 rounded-lg text-[#7E7668] hover:text-[#C83E37] hover:bg-[#F6F2EA] cursor-pointer"
                              title="Dengar contoh"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                  {transcript.map((entry) => (
                    <div
                      key={entry.id}
                      className={`flex ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-jp ${
                          entry.role === 'user'
                            ? 'bg-[#18263A] text-[#FCFBF7] rounded-br-sm'
                            : 'bg-white border border-[#E5DEC9] border-l-3 border-l-[#C83E37] text-[#1C2431] rounded-bl-sm'
                        }`}
                      >
                        {entry.text}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Automatic Post-Session Voice Kaiwa Evaluation Card */}
          {evaluating && (
            <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-[#C83E37] shrink-0" />
              <div>
                <p className="text-xs font-extrabold text-[#18263A]">
                  Menganalisis transkrip Voice Kaiwa (Bab {fromBab}–{toBab})...
                </p>
                <p className="text-[11px] text-[#6E675A]">
                  Menilai kelancaran, penggunaan bunpou, dan menyusun koreksi kalimat natural.
                </p>
              </div>
            </div>
          )}

          {evaluation && !evaluating && (
            <div className="bg-[#FCFBF7] rounded-2xl border-2 border-[#18263A] p-5 space-y-4 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5DEC9]">
                <div className="flex items-center gap-3">
                  <div className="hanko-stamp px-3 py-2 rounded-lg text-center bg-[#FBECEB]/60">
                    <span className="block text-xl font-extrabold leading-none">
                      {Math.round(evaluation.overallScore)}点
                    </span>
                    <span className="block text-[9px] font-bold uppercase tracking-wider mt-0.5">
                      Skor Kaiwa
                    </span>
                  </div>
                  <div>
                    <h4 className="font-serif-jp text-base font-extrabold text-[#18263A]">
                      Evaluasi & Koreksi Otomatis
                    </h4>
                    <p className="text-xs text-[#5A544A] mt-0.5">{evaluation.summary}</p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <span className="px-2.5 py-1 rounded-lg bg-[#EAF3EE] text-[#274F3D] border border-[#BFD8CA] text-xs font-bold">
                    Kelancaran: {Math.round(evaluation.fluencyScore)}/100
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#E9EEF5] text-[#18263A] border border-[#C6D2E3] text-xs font-bold">
                    Bunpou: {Math.round(evaluation.bunpouScore)}/100
                  </span>
                </div>
              </div>

              {evaluation.bunpouUsed?.length > 0 && (
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#3A6B54] mb-1.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Bunpou Bab {fromBab}–{toBab} yang Berhasil Dipakai:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {evaluation.bunpouUsed.map((b, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-[#EAF3EE] text-[#274F3D] text-xs font-semibold font-jp"
                      >
                        <FuriganaText text={b} />
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {evaluation.corrections?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#C83E37]">
                    Koreksi & Kalimat Lebih Natural:
                  </p>
                  {evaluation.corrections.map((c, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-white border border-[#E5DEC9] p-3 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded bg-[#FBECEB] text-[#9B2C26] line-through font-jp">
                          {c.userSaid}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#7E7668] shrink-0" />
                        <span className="px-2 py-0.5 rounded bg-[#EAF3EE] text-[#18263A] font-bold">
                          <FuriganaText text={c.betterJapanese} />
                        </span>
                        <button
                          type="button"
                          onClick={() => speakJapanese(c.betterJapanese, 0.9)}
                          className="ml-auto p-1.5 rounded-lg hover:bg-[#F6F2EA] text-[#C83E37] cursor-pointer"
                          title="Dengar versi natural"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#5F594E]">{c.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
