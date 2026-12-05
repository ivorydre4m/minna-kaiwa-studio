import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Languages,
  RotateCcw,
  Send,
  Volume2,
  Turtle,
  Sparkles,
  Loader2,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { CHAT_SCENARIOS } from '../data/chatScenarios';
import { buildMinnaSystemPrompt } from '../data/minnaSyllabus';
import { ChatMessage, ChatScenario, VocabItem } from '../data/types';
import { sendChatTurn, speakJapanese, translateIndoToJap } from '../services/api';
import { ChapterRangeSelector } from './ChapterRangeSelector';
import { FuriganaText } from './FuriganaText';

interface ChatRoleplayViewProps {
  fromBab: number;
  toBab: number;
  onChangeBab: (from: number, to: number) => void;
  apiKey: string;
  chatModel: string;
  onAddVocab: (items: Omit<VocabItem, 'id' | 'addedAt'>[]) => void;
  onOpenSettings: () => void;
}

export const ChatRoleplayView: React.FC<ChatRoleplayViewProps> = ({
  fromBab,
  toBab,
  onChangeBab,
  apiKey,
  chatModel,
  onAddVocab,
  onOpenSettings,
}) => {
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [activeScenario, setActiveScenario] = useState<ChatScenario | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [showFurigana, setShowFurigana] = useState(true);
  const [showRomaji, setShowRomaji] = useState(true);
  const [showMeaning, setShowMeaning] = useState(true);
  const [strictMinnaMode, setStrictMinnaMode] = useState(true);

  const [showHelper, setShowHelper] = useState(false);
  const [helperInput, setHelperInput] = useState('');
  const [helperLoading, setHelperLoading] = useState(false);
  const [helperResult, setHelperResult] = useState<{
    japanese: string;
    romaji: string;
    note: string;
  } | null>(null);

  const [sessionVocab, setSessionVocab] = useState<
    { word: string; reading: string; meaning: string }[]
  >([]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const chatReqIdRef = useRef(0);

  const startScenario = (scenario: ChatScenario) => {
    chatReqIdRef.current += 1;
    setLoading(false);
    setActiveScenario(scenario);
    setError('');
    setSessionVocab([]);
    setHelperResult(null);
    setMessages([
      {
        id: 'opening',
        role: 'assistant',
        japanese: scenario.openingJapanese,
        romaji: scenario.openingRomaji,
        indonesian: scenario.openingIndonesian,
        timestamp: Date.now(),
      },
    ]);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !activeScenario || loading) return;

    const reqId = ++chatReqIdRef.current;
    const userText = input.trim();
    setInput('');
    setError('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      japanese: userText,
      timestamp: Date.now(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setLoading(true);

    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, 50);

    try {
      const scenarioContext = `Skenario Roleplay: ${activeScenario.title} (${activeScenario.japaneseTitle}).
Peran kamu: ${activeScenario.personaName} (${activeScenario.personaRole}).
Deskripsi: ${activeScenario.description}.`;

      const systemInstruction = strictMinnaMode
        ? buildMinnaSystemPrompt(fromBab, toBab, 'chat', scenarioContext)
        : `Kamu memerankan ${activeScenario.personaName} (${activeScenario.personaRole}) dalam skenario "${activeScenario.title}". Jawab alami dalam bahasa Jepang (1–3 kalimat) dan bantu pelajar Indonesia berlatih.`;

      const res = await sendChatTurn({
        messages: nextMessages.map((m) => ({
          role: m.role,
          text: m.japanese,
        })),
        systemInstruction,
        apiKey,
        model: chatModel,
      });

      if (chatReqIdRef.current !== reqId) return;

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        japanese: res.japanese,
        romaji: res.romaji,
        indonesian: res.indonesian,
        correction: res.correction,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, aiMsg]);

      if (res.vocabulary && res.vocabulary.length > 0) {
        setSessionVocab((prev) => {
          const existing = new Set(prev.map((v) => v.word));
          const fresh = res.vocabulary.filter((v) => !existing.has(v.word));
          return [...fresh, ...prev];
        });
        onAddVocab(
          res.vocabulary.map((v) => ({
            ...v,
            source: `Chat: ${activeScenario.title}`,
          }))
        );
      }
    } catch (err) {
      if (chatReqIdRef.current !== reqId) return;
      setError(err instanceof Error ? err.message : 'Gagal mengirim pesan.');
    } finally {
      if (chatReqIdRef.current === reqId) {
        setLoading(false);
      }
      setTimeout(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
      }, 60);
    }
  };

  const handleTranslateHelper = async () => {
    if (!helperInput.trim() || helperLoading) return;
    setHelperLoading(true);
    try {
      const res = await translateIndoToJap({
        text: helperInput.trim(),
        maxBab: strictMinnaMode ? toBab : undefined,
        apiKey,
      });
      setHelperResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menerjemahkan.');
    } finally {
      setHelperLoading(false);
    }
  };

  const filteredScenarios =
    difficultyFilter === 'all'
      ? CHAT_SCENARIOS
      : CHAT_SCENARIOS.filter((s) => s.difficulty === difficultyFilter);

  // SCENARIO DIRECTORY VIEW
  if (!activeScenario) {
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-[#E5DEC9]">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="hanko-stamp text-[11px] font-bold px-1.5 py-0.5 rounded-xs">
              対話
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7E7668]">
              Roleplay Desk · Latihan Teks & Audio
            </span>
          </div>
          <h2 className="font-serif-jp text-2xl sm:text-3xl font-extrabold text-[#18263A]">
            Ruang Chat Roleplay AI
          </h2>
          <p className="text-sm text-[#5F594E] mt-1 max-w-2xl">
            Latihan menyusun kalimat Jepang lengkap dengan romaji, arti, koreksi grammar ramah,
            audio AI normal & lambat (0.5x), serta ekstraksi kosakata otomatis.
          </p>
        </div>

        {/* Strict Minna Toggle + Compact Range */}
        <div className="space-y-2.5">
          <label className="inline-flex items-center gap-2.5 text-xs font-bold text-[#18263A] cursor-pointer bg-[#FCFBF7] px-3.5 py-2 rounded-xl border border-[#E5DEC9]">
            <input
              type="checkbox"
              checked={strictMinnaMode}
              onChange={(e) => setStrictMinnaMode(e.target.checked)}
              className="accent-[#18263A] rounded"
            />
            Batasi kosakata & bunpou AI sesuai Minna no Nihongo Bab {fromBab}–{toBab}
          </label>
          {strictMinnaMode && (
            <ChapterRangeSelector
              fromBab={fromBab}
              toBab={toBab}
              onChange={onChangeBab}
              compact
            />
          )}
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'Semua Skenario' },
              { id: 'beginner', label: 'Beginner' },
              { id: 'intermediate', label: 'Intermediate' },
              { id: 'advanced', label: 'Advanced' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setDifficultyFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  difficultyFilter === f.id
                    ? 'bg-[#18263A] text-[#FCFBF7] border-[#18263A]'
                    : 'bg-[#FCFBF7] border-[#E0D8C5] text-[#555046] hover:border-[#18263A]/40'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-[#7E7668]">
            {filteredScenarios.length} skenario tersedia
          </span>
        </div>

        {/* Editorial Numbered Scenario Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredScenarios.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => startScenario(sc)}
              className="text-left bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-5 hover:border-[#18263A] hover:shadow-md transition-all group cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-start gap-3">
                    <span className="font-serif-jp text-lg font-extrabold text-[#C83E37]/80 leading-none pt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#18263A] group-hover:text-[#C83E37] transition-colors">
                        {sc.title}
                      </h3>
                      <p className="text-xs text-[#7E7668] font-jp mt-0.5">
                        <FuriganaText text={sc.japaneseTitle} />
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded shrink-0 border ${
                      sc.difficulty === 'beginner'
                        ? 'bg-[#EAF3EE] text-[#2F5B46] border-[#C5DDD0]'
                        : sc.difficulty === 'intermediate'
                        ? 'bg-[#F7F0E2] text-[#8E6528] border-[#E6D5B4]'
                        : 'bg-[#FBECEB] text-[#A8322C] border-[#ECC1BE]'
                    }`}
                  >
                    {sc.difficulty}
                  </span>
                </div>
                <p className="text-xs text-[#5A544A] leading-relaxed pl-7 mb-4">
                  {sc.description}
                </p>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#6E675A] pt-3 border-t border-[#ECE5D5] pl-7">
                <span>
                  Partner: <strong className="text-[#18263A]">{sc.personaName}</strong> ·{' '}
                  {sc.personaRole}
                </span>
                <span className="text-[#18263A] group-hover:text-[#C83E37] font-bold inline-flex items-center gap-1">
                  Masuk <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ACTIVE SPLIT CHAT WORKSPACE
  return (
    <div className="space-y-4">
      {/* Top Scenario Ribbon */}
      <div className="bg-[#18263A] text-[#FCFBF7] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              chatReqIdRef.current += 1;
              setLoading(false);
              setActiveScenario(null);
            }}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            title="Kembali ke Daftar"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h3 className="text-sm font-extrabold">{activeScenario.title}</h3>
            <p className="text-xs text-[#9FB2CC]">
              {activeScenario.personaName} ({activeScenario.personaRole}) ·{' '}
              {strictMinnaMode ? `Minna Bab ${fromBab}–${toBab}` : activeScenario.difficulty}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowFurigana((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              showFurigana
                ? 'bg-[#C83E37] text-white border-transparent'
                : 'bg-white/10 text-[#B6C6DC] border-white/15'
            }`}
          >
            Furigana
          </button>
          <button
            type="button"
            onClick={() => setShowRomaji((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              showRomaji
                ? 'bg-[#FCFBF7] text-[#18263A] border-transparent'
                : 'bg-white/10 text-[#B6C6DC] border-white/15'
            }`}
          >
            Romaji
          </button>
          <button
            type="button"
            onClick={() => setShowMeaning((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              showMeaning
                ? 'bg-[#D8A85B] text-[#18263A] border-transparent'
                : 'bg-white/10 text-[#B6C6DC] border-white/15'
            }`}
          >
            Arti
          </button>
          <button
            type="button"
            onClick={() => startScenario(activeScenario)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#FCFBF7] cursor-pointer"
            title="Ulangi Percakapan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Split Panel: Chat (8 cols) + Live Vocab Notebook (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Chat Thread + Helper + Composer */}
        <div className="lg:col-span-8 space-y-3">
          <div
            ref={scrollRef}
            className="bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] p-4 sm:p-5 h-[440px] overflow-y-auto space-y-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3 space-y-1.5 ${
                    msg.role === 'user'
                      ? 'bg-[#18263A] text-[#FCFBF7] rounded-br-sm'
                      : 'bg-white border border-[#E5DEC9] border-l-3 border-l-[#C83E37] text-[#1C2431] rounded-bl-sm'
                  }`}
                >
                  <p className="text-sm font-medium leading-relaxed">
                    {msg.role === 'assistant' ? (
                      <FuriganaText text={msg.japanese} showFurigana={showFurigana} />
                    ) : (
                      <span className="font-jp">{msg.japanese}</span>
                    )}
                  </p>

                  {msg.role === 'assistant' && showRomaji && msg.romaji && (
                    <p className="text-xs text-[#C83E37] font-medium">{msg.romaji}</p>
                  )}

                  {msg.role === 'assistant' && showMeaning && msg.indonesian && (
                    <p className="text-xs text-[#5A544A] border-t border-[#EFE9DC] pt-1.5">
                      {msg.indonesian}
                    </p>
                  )}

                  {msg.role === 'assistant' && msg.correction && (
                    <div className="mt-1.5 rounded-lg bg-[#F7F0E2] border border-[#E6D5B4] px-2.5 py-1.5 text-[11px] text-[#7A541C] flex items-start gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#B6863E] shrink-0 mt-0.5" />
                      <span>{msg.correction}</span>
                    </div>
                  )}

                  {msg.role === 'assistant' && (
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => speakJapanese(msg.japanese, 1.0)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F6F2EA] border border-[#E5DEC9] text-[11px] font-bold text-[#18263A] hover:border-[#C83E37] hover:text-[#C83E37] cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                        Dengar
                      </button>
                      <button
                        type="button"
                        onClick={() => speakJapanese(msg.japanese, 0.55)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F6F2EA] border border-[#E5DEC9] text-[11px] font-bold text-[#5A544A] hover:border-[#18263A] hover:text-[#18263A] cursor-pointer"
                      >
                        <Turtle className="w-3 h-3" />
                        Lambat (0.5x)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#6E675A] pl-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C83E37]" />
                {activeScenario.personaName} sedang mengetik...
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl bg-[#FBECEB] border border-[#ECC1BE] p-3 flex items-center justify-between text-xs text-[#9B2C26]">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#C83E37] shrink-0" />
                <span>{error}</span>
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

          {/* Inline Bantuan Bahasa */}
          {showHelper && (
            <div className="bg-[#F7F0E2] border border-[#E6D5B4] rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#7A541C] flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5" />
                  Bantuan Terjemahan (Indonesia → Jepang)
                </span>
                <button
                  type="button"
                  onClick={() => setShowHelper(false)}
                  className="text-xs text-[#8E6528] font-bold hover:underline"
                >
                  Tutup
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={helperInput}
                  onChange={(e) => setHelperInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleTranslateHelper()}
                  placeholder="Ketik bahasa Indonesia, mis: Saya mau minum kopi..."
                  className="flex-1 rounded-xl border border-[#DFD2B7] bg-white px-3 py-2 text-xs text-[#18263A] focus:outline-none focus:ring-2 focus:ring-[#18263A]"
                />
                <button
                  type="button"
                  disabled={helperLoading}
                  onClick={handleTranslateHelper}
                  className="px-4 py-2 rounded-xl bg-[#18263A] text-[#FCFBF7] text-xs font-bold hover:bg-[#243754] disabled:opacity-50 cursor-pointer"
                >
                  {helperLoading ? '...' : 'Terjemahkan'}
                </button>
              </div>
              {helperResult && (
                <div className="bg-white rounded-xl border border-[#E5DEC9] p-3 flex items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#18263A]">
                      <FuriganaText text={helperResult.japanese} showFurigana={showFurigana} />
                    </p>
                    <p className="text-[11px] text-[#C83E37] font-medium">{helperResult.romaji}</p>
                    {helperResult.note && (
                      <p className="text-[11px] text-[#6E675A]">{helperResult.note}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setInput(helperResult.japanese);
                      setShowHelper(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#18263A] text-white text-xs font-bold hover:bg-[#243754] shrink-0 cursor-pointer"
                  >
                    Pakai
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={handleSend}
            className="bg-[#FCFBF7] rounded-2xl border border-[#DDD5C3] p-2 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setShowHelper((v) => !v)}
              className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                showHelper
                  ? 'bg-[#B6863E] text-white'
                  : 'bg-[#F1EAE0] text-[#4C463B] hover:bg-[#E7DEC9]'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bantuan Bahasa</span>
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Balas ${activeScenario.personaName} (Jepang / Romaji / Indo)...`}
              className="flex-1 bg-transparent px-2 py-2 text-sm text-[#18263A] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-[#C83E37] hover:bg-[#B2322C] text-white disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right: Always-Visible Live Vocab Notebook (4 cols) */}
        <div className="lg:col-span-4 bg-[#FCFBF7] rounded-2xl border border-[#E5DEC9] overflow-hidden">
          <div className="px-4 py-3 bg-[#F9F6EE] border-b border-[#ECE5D5] flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-[#18263A] flex items-center gap-1.5">
              <Bookmark className="w-3.5 h-3.5 text-[#C83E37]" />
              Kosakata Terkumpul ({sessionVocab.length})
            </h4>
            {sessionVocab.length > 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] text-[#3A6B54] font-bold">
                <CheckCircle2 className="w-3 h-3" /> Auto-save
              </span>
            )}
          </div>
          <div className="p-3.5 max-h-[460px] overflow-y-auto space-y-2">
            {sessionVocab.length === 0 ? (
              <p className="text-xs text-[#7E7668] py-8 text-center">
                Kosakata baru dari obrolan akan otomatis tercatat di buku ini.
              </p>
            ) : (
              sessionVocab.map((v, i) => (
                <div
                  key={`${v.word}-${i}`}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#E5DEC9] px-3 py-2.5"
                >
                  <div>
                    <p className="text-xs font-bold text-[#18263A] font-jp">
                      {v.word}{' '}
                      <span className="font-normal text-[#C83E37]">({v.reading})</span>
                    </p>
                    <p className="text-[11px] text-[#5A544A] mt-0.5">{v.meaning}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(v.word, 0.9)}
                    className="p-1.5 rounded-lg hover:bg-[#F6F2EA] text-[#6E675A] hover:text-[#C83E37] cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
