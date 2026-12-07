export interface KotobaEntry {
  kana: string;
  kanji?: string;
  meaning: string;
}

export interface MinnaChapter {
  chapter: number;
  level: 'N5' | 'N4';
  title: string;
  bunpou: string[];
  kotoba: KotobaEntry[];
  samplePrompts: string[];
}

export type MensetsuCategory =
  | 'Data Diri & Kesehatan'
  | 'Keluarga & Pendidikan'
  | 'Pengalaman & Motivasi'
  | 'Bahasa & Budaya Jepang'
  | 'Rencana & Komitmen';

export interface MensetsuQuestion {
  id: number;
  japanese: string;
  indonesian: string;
  category: MensetsuCategory;
  tip: string;
  isCustom?: boolean;
}

export type InterviewerTone = 'ramah' | 'profesional' | 'tegas';

export interface ChatScenario {
  id: string;
  title: string;
  japaneseTitle: string;
  personaName: string;
  personaRole: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  openingJapanese: string;
  openingRomaji: string;
  openingIndonesian: string;
  recommendedMaxBab: number;
}

export interface VocabItem {
  id: string;
  word: string;
  reading: string;
  meaning: string;
  source: string;
  mastered?: boolean;
  addedAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  japanese: string;
  romaji?: string;
  indonesian?: string;
  correction?: string;
  timestamp: number;
}

export interface MensetsuEvaluation {
  overallScore: number;
  politenessScore: number;
  clarityScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  recommendedPhrases: { japanese: string; meaning: string }[];
}

export interface KaiwaCorrection {
  userSaid: string;
  betterJapanese: string;
  explanation: string;
}

export interface KaiwaEvaluation {
  overallScore: number;
  fluencyScore: number;
  bunpouScore: number;
  summary: string;
  bunpouUsed: string[];
  corrections: KaiwaCorrection[];
  vocabulary: { word: string; reading: string; meaning: string }[];
}

export type SusunDirection = 'id-to-jp' | 'jp-to-id';

export interface SusunQuestion {
  id: string;
  bab: number;
  bunpouPattern: string;
  direction: SusunDirection;
  promptText: string;
  correctTokens: string[];
  japaneseSentence: string;
  indonesianSentence: string;
  romaji: string;
  explanation: string;
}

export type SessionRecordType =
  | 'kaiwa'
  | 'mensetsu'
  | 'susun'
  | 'henkan'
  | 'kotoba'
  | 'partikel'
  | 'flashcard'
  | 'kanji'
  | 'dari-awal'
  | 'angka';

export interface WeakWordEntry {
  id: string;
  word: string;
  reading: string;
  meaning: string;
  bab: number;
  category: 'kotoba' | 'henkan' | 'partikel' | 'kanji';
  wrongCount: number;
  correctCount: number;
  lastPracticed: number;
}

export interface SessionRecord {
  id: string;
  type: SessionRecordType;
  score: number;
  subLabel: string;
  summary: string;
  timestamp: number;
}

export interface GrammarExample {
  japanese: string; // Uses inline furigana e.g. 日本(にほん)へ行(い)きます。
  romaji: string;
  indonesian: string;
}

export interface BunpouPatternDetail {
  pattern: string;
  meaning: string;
  formula: string;
  explanation: string;
  note?: string;
  examples: GrammarExample[];
}

export interface ChapterBunpouGuide {
  chapter: number;
  level: 'N5' | 'N4';
  title: string;
  summary: string;
  patterns: BunpouPatternDetail[];
}

export interface ParticleUsage {
  title: string;
  babRef: string;
  formula: string;
  explanation: string;
  examples: GrammarExample[];
}

export interface ParticleGuideItem {
  id: string;
  particle: string;
  reading: string;
  level: 'N5' | 'N4' | 'N5–N4';
  shortSummary: string;
  overview: string;
  usages: ParticleUsage[];
  comparisonNote?: {
    title: string;
    detail: string;
  };
}

export interface AiGrammarExplanation {
  title: string;
  summary: string;
  formula: string;
  keyPoints: string[];
  examples: GrammarExample[];
  commonMistake: string;
}
