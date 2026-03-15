export interface WordMeaning {
  word: string;
  meaning: string;
  found: boolean;
}

export interface TranslationLog {
  id: number;
  original: string;
  translation: string;
  words: WordMeaning[];
  time: string;
}

export interface TranslationState {
  logs: TranslationLog[];
  currentInput: string;
  currentWords: WordMeaning[];
  currentTranslation: string;
  isTranslating: boolean;
  editingLog: TranslationLog | null;
}
