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
