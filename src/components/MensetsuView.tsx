import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Mic,
  MicOff,
  PhoneOff,
  Waves,
  Loader2,
  Plus,
  CheckSquare,
  Square,
  Shuffle,
  Award,
  AlertCircle,
  Volume2,
  Lightbulb,
  MessageSquare,
  Send,
  Trash2,
  ClipboardList,
} from 'lucide-react';
import { DEFAULT_MENSETSU_QUESTIONS } from '../data/mensetsuQuestions';
import {
  InterviewerTone,
  MensetsuCategory,
  MensetsuEvaluation,
  MensetsuQuestion,
  SessionRecord,
  VocabItem,
} from '../data/types';
import { FuriganaText } from './FuriganaText';
import {
  GeminiLiveVoiceClient,
  LiveConnectionStatus,
  LiveTranscriptEntry,
} from '../services/geminiLiveClient';
import {
  evaluateMensetsu,
  extractVocabFromTranscript,
  sendChatTurn,
  speakJapanese,
} from '../services/api';

interface MensetsuViewProps {
  apiKey: string;
  voiceName: string;
  chatModel: string;
  liveModel: string;
  onAddVocab: (items: Omit<VocabItem, 'id' | 'addedAt'>[]) => void;
  onSaveSession: (record: Omit<SessionRecord, 'id' | 'timestamp'>) => void;
  onOpenSettings: () => void;
}

const CATEGORIES: ('Semua' | MensetsuCategory)[] = [
  'Semua',
  'Data Diri & Kesehatan',
  'Keluarga & Pendidikan',
  'Pengalaman & Motivasi',
  'Bahasa & Budaya Jepang',
  'Rencana & Komitmen',
];

const TONES: { id: InterviewerTone; label: string; kanji: string; desc: string }[] = [
  {
    id: 'ramah',
    label: 'Ramah & Hangat',
    kanji: '和',
    desc: 'Tempo santai dan suportif, cocok untuk latihan awal',
  },
  {
    id: 'profesional',
    label: 'Tenang & Profesional',
    kanji: '礼',
    desc: 'Standar wawancara perusahaan Jepang (SSW / Magang)',
  },
  {
    id: 'tegas',
    label: 'Tegas & Formal',
    kanji: '厳',
    desc: 'Simulasi ketat dengan pertanyaan lanjutan (follow-up)',
  },
];

export const MensetsuView: React.FC<MensetsuViewProps> = ({
  apiKey,
  voiceName,
  chatModel,
  liveModel,
  onAddVocab,
  onSaveSession,
  onOpenSettings,
}) => {
  const [questions, setQuestions] = useState<MensetsuQuestion[]>(() => {
    try {
      const saved = localStorage.getItem('minnakaiwa_custom_mensetsu');
      if (saved) {
        const custom: MensetsuQuestion[] = JSON.parse(saved);
        return [...DEFAULT_MENSETSU_QUESTIONS, ...custom];
      }
    } catch {
      // ignore
    }
    return DEFAULT_MENSETSU_QUESTIONS;
  });

  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2, 5, 11, 13, 18, 22, 25, 46, 50]);
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | MensetsuCategory>('Semua');
  const [tone, setTone] = useState<InterviewerTone>('profesional');
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customBulkText, setCustomBulkText] = useState('');

  const [sessionMode, setSessionMode] = useState<'setup' | 'voice' | 'text'>('setup');

  const clientRef = useRef<GeminiLiveVoiceClient | null>(null);
  const [liveStatus, setLiveStatus] = useState<LiveConnectionStatus>('idle');
  const [statusDetail, setStatusDetail] = useState('Siap memulai wawancara');
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0);
  const [transcript, setTranscript] = useState<LiveTranscriptEntry[]>([]);
  const [error, setError] = useState('');

  const [textInput, setTextInput] = useState('');
  const [textLoading, setTextLoading] = useState(false);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [showTip, setShowTip] = useState(true);

  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<MensetsuEvaluation | null>(null);

  useEffect(() => {
    return () => {
      clientRef.current?.disconnect();
    };
  }, []);

  const activeQuestions = questions.filter((q) => selectedIds.includes(q.id));

  const saveCustomQuestions = (all: MensetsuQuestion[]) => {
    const onlyCustom = all.filter((q) => q.isCustom);
    localStorage.setItem('minnakaiwa_custom_mensetsu', JSON.stringify(onlyCustom));
  };

  const handleAddBulkCustom = () => {
    const lines = customBulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const maxId = questions.reduce((m, q) => Math.max(m, q.id), 50);
    const added: MensetsuQuestion[] = lines.map((line, i) => ({
      id: maxId + i + 1,
      japanese: line.replace(/^\d+[.)]\s*/, ''),
      indonesian: 'Pertanyaan kustom wawancara',
      category: 'Pengalaman & Motivasi',
      tip: 'Jawab dengan sopan (です/ます), jelas, dan percaya diri.',
      isCustom: true,
    }));

    const nextAll = [...questions, ...added];
    setQuestions(nextAll);
    saveCustomQuestions(nextAll);
    setSelectedIds((prev) => [...prev, ...added.map((a) => a.id)]);
    setCustomBulkText('');
    setShowCustomModal(false);
  };

  const handleDeleteCustom = (id: number) => {
    const nextAll = questions.filter((q) => q.id !== id);
    setQuestions(nextAll);
    saveCustomQuestions(nextAll);
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectRandom = (count: number) => {
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, Math.min(count, questions.length)).map((q) => q.id);
    if (!picked.includes(1) && count >= 5) {
      picked[0] = 1;
    }
    setSelectedIds(picked.sort((a, b) => a - b));
  };

  const buildMensetsuPrompt = (qList: MensetsuQuestion[]) => {
    const toneDesc =
      tone === 'ramah'
        ? 'Bersikaplah ramah, hangat, dan menyemangati kandidat. Berbicara dengan tempo jelas.'
        : tone === 'tegas'
        ? 'Bersikaplah tegas, formal, dan profesional seperti manajer perusahaan Jepang sungguhan. Sesekali ajukan 1 pertanyaan follow-up singkat.'
        : 'Bersikaplah tenang, sopan, dan profesional sesuai standar wawancara kerja Jepang (SSW / Ginou Jisshusei).';

    return `Kamu adalah pewawancara kerja Jepang (面接官 / Mensetsu-kan) yang sedang mewawancarai kandidat dari Indonesia secara real-time.

GAYA PEWAWANCARA:
${toneDesc}

DAFTAR PERTANYAAN WAJIB (Tanyakan secara berurutan, satu per satu per giliran):
${qList.map((q, i) => `${i + 1}. ${q.japanese}`).join('\n')}

ATURAN WAWANCARA:
1. Mulai dengan salam pembuka singkat (mis. こんにちは。面接を始めます。よろしくおねがいします。) lalu langsung ajukan Pertanyaan #1.
2. Tunggu jawaban kandidat sebelum lanjut ke pertanyaan berikutnya.
3. Berikan tanggapan singkat yang natural (mis. わかりました / なるほど / ありがとうございます) sebelum masuk ke pertanyaan selanjutnya.
4. Gunakan bahasa Jepang yang jelas dan sesuai level wawancara kerja Jepang. Jika kandidat benar-benar bingung dan minta bantuan bahasa Indonesia, bantu sangat singkat lalu kembali ke bahasa Jepang.
5. Setelah semua pertanyaan selesai, ucapkan terima kasih dan tutup wawancara (以上で面接を終わります。お疲れ様でした。).`;
  };

  const startVoiceMensetsu = async () => {
    if (activeQuestions.length === 0) {
      setError('Pilih minimal 1 pertanyaan wawancara terlebih dahulu.');
      return;
    }
    setError('');
    setEvaluation(null);
    setTranscript([]);
    setSessionMode('voice');

    const client = new GeminiLiveVoiceClient();
    clientRef.current = client;

    await client.connect({
      apiKey,
      systemInstruction: buildMensetsuPrompt(activeQuestions),
      voiceName,
      model: liveModel,
      initialPrompt: 'しつれいします。よろしくおねがいします。',
      callbacks: {
        onStatusChange: (st, detail) => {
          setLiveStatus(st);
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
        onVolumeChange: (lvl) => setVolume(lvl),
        onError: (msg) => setError(msg),
      },
    });
  };

  const stopVoiceMensetsu = () => {
    clientRef.current?.disconnect();
    clientRef.current = null;
    setLiveStatus('idle');
    setStatusDetail('Wawancara selesai');
    setVolume(0);
    setMuted(false);
  };

  const startTextMensetsu = () => {
    if (activeQuestions.length === 0) {
      setError('Pilih minimal 1 pertanyaan wawancara terlebih dahulu.');
      return;
    }
    setError('');
    setEvaluation(null);
    setCurrentQIndex(0);
    setSessionMode('text');
    const firstQ = activeQuestions[0];
    setTranscript([
      {
        id: 'mensetsu-start',
        role: 'assistant',
        text: `こんにちは。面接を始めます。よろしくおねがいします。\n${firstQ.japanese}`,
        timestamp: Date.now(),
      },
    ]);
  };

  const handleSendTextAnswer = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!textInput.trim() || textLoading) return;
    const answer = textInput.trim();
    setTextInput('');
    setError('');

    const userEntry: LiveTranscriptEntry = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: answer,
      timestamp: Date.now(),
    };
    const nextTranscript = [...transcript, userEntry];
    setTranscript(nextTranscript);
    setTextLoading(true);

    try {
      const nextIdx = Math.min(currentQIndex + 1, activeQuestions.length);
      const res = await sendChatTurn({
        messages: nextTranscript.map((t) => ({ role: t.role, text: t.text })),
        systemInstruction: buildMensetsuPrompt(activeQuestions),
        apiKey,
        model: chatModel,
      });

      setTranscript((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.japanese,
          timestamp: Date.now(),
        },
      ]);
      setCurrentQIndex(nextIdx);
      speakJapanese(res.japanese, 0.95);

      if (res.vocabulary?.length) {
        onAddVocab(
          res.vocabulary.map((v) => ({
            ...v,
            source: 'Wawancara Mensetsu',
          }))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim jawaban.');
    } finally {
      setTextLoading(false);
    }
  };

  const handleEvaluate = async () => {
    if (transcript.length < 2) {
      setError('Lakukan minimal 1 tanya jawab terlebih dahulu untuk dievaluasi.');
      return;
    }
    setEvaluating(true);
    setError('');
    try {
      const fullText = transcript
        .map((t) => `${t.role === 'assistant' ? 'Pewawancara' : 'Kandidat'}: ${t.text}`)
        .join('\n');

      const [evalRes, vocabRes] = await Promise.all([
        evaluateMensetsu({
          transcript: fullText,
          questionsAsked: activeQuestions.map((q) => q.japanese),
          apiKey,
          model: chatModel,
        }),
        extractVocabFromTranscript({ transcript: fullText, apiKey }),
      ]);

      setEvaluation(evalRes);
      onSaveSession({
        type: 'mensetsu',
        score: Math.round(evalRes.overallScore || 0),
        subLabel: `Mensetsu (${activeQuestions.length} soal · ${tone})`,
        summary: evalRes.summary,
      });
      if (vocabRes.length > 0) {
        onAddVocab(vocabRes.map((v) => ({ ...v, source: 'Wawancara Mensetsu' })));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengevaluasi wawancara.');
    } finally {
      setEvaluating(false);
    }
  };

  const filteredQuestions =
    categoryFilter === 'Semua'
      ? questions
      : questions.filter((q) => q.category === categoryFilter);

  // ACTIVE SESSION VIEW
  if (sessionMode !== 'setup') {
    const isLive = liveStatus === 'connected';
    const isConnecting = liveStatus === 'connecting';
    const currentTipQ = activeQuestions[Math.min(currentQIndex, activeQuestions.length - 1)];

    return (
      <div className="space-y-5">
        {/* Top Control Ribbon */}
        <div className="bg-[#18263A] text-[#FCFBF7] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#C83E37] text-white font-serif-jp font-bold text-sm flex items-center justify-center">
              面接
            </div>
            <div>
              <h3 className="text-sm font-extrabold">
                Ruang Simulasi Mensetsu ({sessionMode === 'voice' ? 'Suara Real-Time' : 'Teks & Audio'})
              </h3>
              <p className="text-xs text-[#9FB2CC]">
                {activeQuestions.length} pertanyaan aktif · Karakter:{' '}
                <span className="capitalize font-semibold text-[#D8A85B]">{tone}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={evaluating || transcript.length < 2}
              onClick={handleEvaluate}
              className="px-3.5 py-2 rounded-xl bg-[#3A6B54] hover:bg-[#2F5A46] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              {evaluating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Award className="w-3.5 h-3.5" />
              )}
              Analisis & Nilai
            </button>
            <button
              type="button"
              onClick={() => {
                stopVoiceMensetsu();
                setSessionMode('setup');
              }}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#FCFBF7] text-xs font-bold cursor-pointer"
            >
              Kembali
            </button>
          </div>
        </div>

        {/* Voice Console (if voice mode) */}
        {sessionMode === 'voice' && (
          <div className="bg-[#18263A] text-[#FCFBF7] rounded-2xl border border-[#253854] p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="relative flex items-center justify-center">
                {(isLive || isConnecting) && (
                  <span className="absolute -inset-2 rounded-full bg-[#C83E37]/40 animate-studio-ripple" />
                )}
                <button
                  type="button"
                  onClick={isLive || isConnecting ? stopVoiceMensetsu : startVoiceMensetsu}
                  style={{ transform: isLive ? `scale(${1 + volume * 0.12})` : undefined }}
                  className={`relative z-10 w-18 h-18 rounded-full flex items-center justify-center text-white shadow-lg cursor-pointer ${
                    isConnecting ? 'bg-[#B6863E]' : 'bg-[#C83E37]'
                  }`}
                >
                  {isConnecting ? (
                    <Loader2 className="w-7 h-7 animate-spin" />
                  ) : isLive ? (
                    <Waves className="w-7 h-7" />
                  ) : (
                    <Mic className="w-7 h-7" />
                  )}
                </button>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[#9FB2CC] font-bold">
                  Status Wawancara Live
                </p>
                <p className="text-base font-extrabold text-white mt-0.5">{statusDetail}</p>
              </div>
            </div>

            <div className="flex gap-2">
              {isLive && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !muted;
                    setMuted(next);
                    clientRef.current?.setMuted(next);
                  }}
                  className="px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {muted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  {muted ? 'Unmute' : 'Bisukan'}
                </button>
              )}
              {(isLive || isConnecting) && (
                <button
                  type="button"
                  onClick={stopVoiceMensetsu}
                  className="px-4 py-2 rounded-xl bg-[#C83E37] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  Akhiri Suara
                </button>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-[#FBECEB] border border-[#ECC1BE] p-3.5 flex items-center justify-between text-xs text-[#9B2C26]">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#C83E37] shrink-0" />
              <span>{error}</span>
            </div>
            {!apiKey && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="underline font-bold ml-2"
              >
                Atur API Key
              </button>
            )}
          </div>
        )}

        {/* Evaluation Result Sheet with Hanko Grade Stamp */}
        {evaluation && (
          <div className="bg-[#FCFBF7] rounded-2xl border-2 border-[#18263A] p-5 space-y-4 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#E5DEC9]">
              <div className="flex items-center gap-3">
                <div className="hanko-stamp px-3 py-2 rounded-lg text-center bg-[#FBECEB]/60">
                  <span className="block text-xl font-extrabold leading-none">
                    {evaluation.overallScore}点
                  </span>
                  <span className="block text-[9px] font-bold uppercase tracking-wider mt-0.5">
                    Skor Total
                  </span>
                </div>
                <div>
                  <h4 className="font-serif-jp text-lg font-extrabold text-[#18263A]">
                    Lembar Evaluasi Mensetsu
                  </h4>
                  <p className="text-xs text-[#5A544A] mt-0.5">{evaluation.summary}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <span className="px-3 py-1.5 rounded-lg bg-[#EAF3EE] text-[#274F3D] border border-[#BFD8CA] text-xs font-bold">
                  Keigo: {evaluation.politenessScore}/100
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-[#E9EEF5] text-[#18263A] border border-[#C6D2E3] text-xs font-bold">
                  Kejelasan: {evaluation.clarityScore}/100
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="bg-white rounded-xl p-4 border border-[#E5DEC9]">
                <p className="text-xs font-extrabold text-[#3A6B54] uppercase tracking-wider mb-2">
                  Kelebihan Kandidat
                </p>
                <ul className="space-y-1 text-xs text-[#374151] list-disc pl-4">
                  {evaluation.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-white rounded-xl p-4 border border-[#E5DEC9]">
                <p className="text-xs font-extrabold text-[#B6863E] uppercase tracking-wider mb-2">
                  Saran Perbaikan
                </p>
                <ul className="space-y-1 text-xs text-[#374151] list-disc pl-4">
                  {evaluation.improvements.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            {evaluation.recommendedPhrases?.length > 0 && (
              <div className="bg-[#F6F2EA] rounded-xl p-4 border border-[#E5DEC9]">
                <p className="text-xs font-extrabold text-[#18263A] mb-2">
                  Rekomendasi Frasa Jepang Lebih Natural:
                </p>
                <div className="space-y-2">
                  {evaluation.recommendedPhrases.map((p, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 text-xs bg-white rounded-lg px-3 py-2 border border-[#E5DEC9]"
                    >
                      <div>
                        <span className="font-bold text-[#18263A]">
                          <FuriganaText text={p.japanese} />
                        </span>
                        <span className="text-[#6E675A]"> — {p.meaning}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakJapanese(p.japanese, 0.9)}
                        className="p-1.5 rounded-lg hover:bg-[#F6F2EA] text-[#C83E37] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Transcript + Question Tracker */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 flex flex-col">
            <span className="text-xs font-extrabold text-[#18263A] uppercase tracking-wider mb-3">
              Transkrip Wawancara
            </span>
            <div className="flex-1 min-h-[300px] max-h-[400px] overflow-y-auto space-y-3 pr-1">
              {transcript.length === 0 ? (
                <p className="text-xs text-[#7E7668] text-center py-12">
                  Menunggu pewawancara menyapa...
                </p>
              ) : (
                transcript.map((entry) => (
                  <div
                    key={entry.id}
                    className={`flex ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-jp whitespace-pre-line ${
                        entry.role === 'user'
                          ? 'bg-[#18263A] text-[#FCFBF7] rounded-br-sm'
                          : 'bg-white border border-[#E5DEC9] border-l-3 border-l-[#C83E37] text-[#1C2431] rounded-bl-sm'
                      }`}
                    >
                      {entry.role === 'assistant' ? (
                        <FuriganaText text={entry.text} />
                      ) : (
                        entry.text
                      )}
                      {entry.role === 'assistant' && (
                        <button
                          type="button"
                          onClick={() => speakJapanese(entry.text, 0.9)}
                          className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-[#C83E37] hover:underline cursor-pointer"
                        >
                          <Volume2 className="w-3 h-3" /> Putar ulang suara
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
              {textLoading && (
                <div className="text-xs text-[#6E675A] flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C83E37]" />
                  Pewawancara sedang merespons...
                </div>
              )}
            </div>

            {sessionMode === 'text' && (
              <form
                onSubmit={handleSendTextAnswer}
                className="mt-3 pt-3 border-t border-[#ECE5D5] flex gap-2"
              >
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Ketik jawaban wawancara kamu dalam bahasa Jepang..."
                  className="flex-1 rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2.5 text-sm text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
                />
                <button
                  type="submit"
                  disabled={textLoading || !textInput.trim()}
                  className="px-4 py-2.5 rounded-xl bg-[#C83E37] hover:bg-[#B2322C] text-white text-sm font-bold disabled:opacity-40 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-4 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#18263A]">
                Daftar Soal Sesi ({activeQuestions.length})
              </span>
              <button
                type="button"
                onClick={() => setShowTip((v) => !v)}
                className="text-[11px] font-bold text-[#C83E37] hover:underline cursor-pointer"
              >
                {showTip ? 'Sembunyikan Tip' : 'Lihat Tip'}
              </button>
            </div>
            {showTip && currentTipQ && (
              <div className="rounded-xl bg-[#F7F0E2] border border-[#E6D5B4] p-3 text-[11px] text-[#7A541C] space-y-1">
                <p className="font-extrabold flex items-center gap-1">
                  <Lightbulb className="w-3.5 h-3.5 text-[#B6863E]" />
                  Tip Soal #{currentQIndex + 1}
                </p>
                <p>{currentTipQ.tip}</p>
              </div>
            )}
            <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
              {activeQuestions.map((q, idx) => (
                <div
                  key={q.id}
                  className={`rounded-xl p-2.5 text-xs border ${
                    idx === currentQIndex
                      ? 'bg-[#18263A] border-[#18263A] text-[#FCFBF7]'
                      : 'bg-white border-[#E5DEC9] text-[#1C2431]'
                  }`}
                >
                  <p className="font-bold font-jp">
                    {idx + 1}. {q.japanese}
                  </p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      idx === currentQIndex ? 'text-[#B6C6DC]' : 'text-[#6E675A]'
                    }`}
                  >
                    {q.indonesian}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SETUP SCREEN — 2-Column Interview Desk
  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#E5DEC9] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="hanko-stamp text-[11px] font-bold px-1.5 py-0.5 rounded-xs">
              面接
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7E7668]">
              50 Pertanyaan Standar SSW / Magang + Custom
            </span>
          </div>
          <h2 className="font-serif-jp text-2xl sm:text-3xl font-extrabold text-[#18263A]">
            Meja Simulasi Wawancara Kerja Jepang
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={startVoiceMensetsu}
            className="px-5 py-2.5 rounded-xl bg-[#C83E37] hover:bg-[#B2322C] text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            Mulai Suara Real-Time
          </button>
          <button
            type="button"
            onClick={startTextMensetsu}
            className="px-4 py-2.5 rounded-xl bg-[#18263A] hover:bg-[#233652] text-[#FCFBF7] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-[#D8A85B]" />
            Latihan Mode Teks & Audio
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FBECEB] border border-[#ECC1BE] p-3 text-xs text-[#9B2C26] font-semibold">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 4 Cols: Tone + Etiquette Scroll */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#18263A] flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-[#C83E37]" />
              1. Karakter Pewawancara
            </h3>
            <div className="space-y-2">
              {TONES.map((t) => {
                const active = tone === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTone(t.id)}
                    className={`w-full text-left rounded-xl p-3 border flex items-start gap-3 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#18263A] border-[#18263A] text-[#FCFBF7]'
                        : 'bg-white border-[#E5DEC9] hover:border-[#18263A]/40 text-[#1C2431]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg font-serif-jp font-bold text-sm flex items-center justify-center shrink-0 ${
                        active ? 'bg-[#C83E37] text-white' : 'bg-[#F6F2EA] text-[#18263A]'
                      }`}
                    >
                      {t.kanji}
                    </span>
                    <div>
                      <p className="text-xs font-extrabold">{t.label}</p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-[#B6C6DC]' : 'text-[#6E675A]'
                        }`}
                      >
                        {t.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dark Indigo Etiquette Card */}
          <div className="bg-[#18263A] text-[#F6F2EA] rounded-2xl p-4 space-y-2.5 border border-[#243651]">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#D8A85B]">
              Etiket Wawancara Jepang (マナー)
            </p>
            <div className="space-y-2 text-xs text-[#CBD6E6]">
              <p>
                <strong className="text-white">01. Salam:</strong> Awali{' '}
                <span className="font-jp text-[#F6B3AE]">しつれいします</span> &{' '}
                <span className="font-jp text-[#F6B3AE]">よろしくおねがいします</span>.
              </p>
              <p>
                <strong className="text-white">02. Sopan:</strong> Gunakan bentuk{' '}
                <span className="font-jp text-[#F6B3AE]">です / ます</span> (Teineigo).
              </p>
              <p>
                <strong className="text-white">03. Inti:</strong> Jawab 1–3 kalimat mantap & jelas.
              </p>
              <p>
                <strong className="text-white">04. Tutup:</strong> Akhiri{' '}
                <span className="font-jp text-[#F6B3AE]">ありがとうございました</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Right 8 Cols: 50-Question Interactive Deck */}
        <div className="lg:col-span-8 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#18263A]">
                2. Bank Pertanyaan ({selectedIds.length} dipilih dari {questions.length})
              </h3>
              <p className="text-xs text-[#6E675A]">
                Centang pertanyaan yang ingin ditanyakan pewawancara AI secara berurutan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCustomModal((v) => !v)}
              className="px-3 py-1.5 rounded-lg bg-[#F7F0E2] text-[#8E6528] border border-[#E6D5B4] text-xs font-bold inline-flex items-center gap-1 hover:bg-[#EFE3CA] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah / Paste Custom
            </button>
          </div>

          {showCustomModal && (
            <div className="rounded-xl bg-[#F7F0E2] border border-[#E6D5B4] p-3.5 space-y-2.5">
              <label className="block text-xs font-bold text-[#7A541C] flex items-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5" />
                Paste Pertanyaan Custom (1 baris = 1 pertanyaan):
              </label>
              <textarea
                rows={4}
                value={customBulkText}
                onChange={(e) => setCustomBulkText(e.target.value)}
                placeholder={`Contoh:\nじこしょうかい おねがいします\nどうして この かいしゃ を えらびましたか`}
                className="w-full rounded-xl border border-[#DFD2B7] bg-white p-2.5 text-xs font-jp focus:outline-none focus:ring-2 focus:ring-[#18263A]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#5E584D] hover:bg-white cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleAddBulkCustom}
                  className="px-4 py-1.5 rounded-lg bg-[#18263A] text-white text-xs font-bold cursor-pointer"
                >
                  Simpan & Centang
                </button>
              </div>
            </div>
          )}

          {/* Quick Selection Bar */}
          <div className="flex flex-wrap gap-1.5">
            {[5, 10, 15].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => selectRandom(n)}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E0D8C5] hover:border-[#18263A] text-xs font-bold text-[#18263A] inline-flex items-center gap-1 cursor-pointer"
              >
                <Shuffle className="w-3 h-3 text-[#C83E37]" /> Acak {n} Soal
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedIds(questions.map((q) => q.id))}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E0D8C5] hover:border-[#18263A] text-xs font-bold text-[#18263A] cursor-pointer"
            >
              Pilih Semua ({questions.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E0D8C5] hover:border-[#C83E37] text-xs font-semibold text-[#7E7668] hover:text-[#C83E37] cursor-pointer"
            >
              Kosongkan
            </button>
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                    : 'bg-white text-[#5A544A] border-[#E5DEC9] hover:border-[#18263A]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Question List */}
          <div className="max-h-88 overflow-y-auto space-y-1.5 pr-1">
            {filteredQuestions.map((q) => {
              const checked = selectedIds.includes(q.id);
              return (
                <div
                  key={q.id}
                  onClick={() => toggleSelect(q.id)}
                  className={`flex items-start justify-between gap-2.5 rounded-xl p-2.5 border transition-colors cursor-pointer ${
                    checked
                      ? 'bg-[#EAF3EE]/70 border-[#B2D3C1]'
                      : 'bg-white border-[#E5DEC9] hover:border-[#B8AD95]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 shrink-0">
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#3A6B54]" />
                      ) : (
                        <Square className="w-4 h-4 text-[#B8AD95]" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#18263A] font-jp">
                        <span className="text-[#968D7E] mr-1.5 font-sans">
                          {String(q.id).padStart(2, '0')}.
                        </span>
                        {q.japanese}
                      </p>
                      <p className="text-[11px] text-[#5F594E] mt-0.5">{q.indonesian}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakJapanese(q.japanese, 0.9);
                      }}
                      className="p-1.5 rounded-lg hover:bg-[#F6F2EA] text-[#7E7668] hover:text-[#C83E37]"
                      title="Dengar pelafalan"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    {q.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCustom(q.id);
                        }}
                        className="p-1.5 rounded-lg hover:bg-[#FBECEB] text-[#7E7668] hover:text-[#C83E37]"
                        title="Hapus pertanyaan custom"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
