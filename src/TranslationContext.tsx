import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { TranslationState, TranslationLog, WordMeaning } from './types';
import { lookupWords, translateSentence, translateToChinese } from './api';

const STORAGE_KEY = 'translation_logs';

const posMap: Record<string, string> = {
  noun: '名词', verb: '动词', adjective: '形容词', adverb: '副词',
  pronoun: '代词', preposition: '介词', conjunction: '连词',
  interjection: '感叹词', article: '冠词', numeral: '数词',
};

function loadLogsFromStorage(): TranslationLog[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as TranslationLog[]) : [];
  } catch {
    return [];
  }
}

type Action =
  | { type: 'SET_INPUT'; payload: string }
  | { type: 'SET_TRANSLATING'; payload: boolean }
  | { type: 'SET_TRANSLATION'; payload: { words: WordMeaning[]; translation: string } }
  | { type: 'ADD_LOG'; payload: TranslationLog }
  | { type: 'UPDATE_LOG'; payload: TranslationLog }
  | { type: 'DELETE_LOG'; payload: number }
  | { type: 'CLEAR_LOGS' }
  | { type: 'SET_EDITING_LOG'; payload: TranslationLog | null };

const initialState: TranslationState = {
  logs: loadLogsFromStorage(),
  currentInput: '',
  currentWords: [],
  currentTranslation: '',
  isTranslating: false,
  editingLog: null,
};

function reducer(state: TranslationState, action: Action): TranslationState {
  switch (action.type) {
    case 'SET_INPUT':
      return { ...state, currentInput: action.payload };
    case 'SET_TRANSLATING':
      return { ...state, isTranslating: action.payload };
    case 'SET_TRANSLATION':
      return {
        ...state,
        currentWords: action.payload.words,
        currentTranslation: action.payload.translation,
        isTranslating: false,
      };
    case 'ADD_LOG':
      return { ...state, logs: [action.payload, ...state.logs] };
    case 'UPDATE_LOG':
      return {
        ...state,
        logs: state.logs.map((log) =>
          log.id === action.payload.id ? action.payload : log
        ),
        editingLog: null,
      };
    case 'DELETE_LOG':
      return { ...state, logs: state.logs.filter((log) => log.id !== action.payload) };
    case 'CLEAR_LOGS':
      return { ...state, logs: [] };
    case 'SET_EDITING_LOG':
      return { ...state, editingLog: action.payload };
    default:
      return state;
  }
}

interface TranslationContextType {
  state: TranslationState;
  dispatch: React.Dispatch<Action>;
  translate: (text: string) => Promise<void>;
  loadLog: (log: TranslationLog) => void;
}

const TranslationContext = createContext<TranslationContextType | null>(null);

export function TranslationProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // 只在 logs 变化时同步到 localStorage（初始值已从 localStorage 加载，不会覆盖）
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.logs));
  }, [state.logs]);

  const translate = async (text: string) => {
    if (!text.trim()) return;

    dispatch({ type: 'SET_INPUT', payload: text });
    dispatch({ type: 'SET_TRANSLATING', payload: true });

    try {
      // 句子翻译 与 单词查询 并行执行
      const cleanText = text.replace(/[^a-zA-Z\s]/g, ' ').trim();
      const words = cleanText.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
      const uniqueWords = [...new Set(words)];

      const [translation, wordMeaningsMap] = await Promise.all([
        translateSentence(text),
        lookupWords(uniqueWords),
      ]);

      // 逐词翻译（串行，避免并发触发 API 频率限制）
      const wordResults: WordMeaning[] = [];
      for (const word of uniqueWords) {
        const meaningEntry = wordMeaningsMap.get(word.toLowerCase());
        const raw = await translateToChinese(word);
        const chineseMeaning = raw.split(/[；;,，]/)[0].trim();
        wordResults.push({
          word,
          meaning: `${chineseMeaning}${meaningEntry?.partOfSpeech ? ` /${posMap[meaningEntry.partOfSpeech] ?? meaningEntry.partOfSpeech}/` : ''}`,
          found: true,
        });
      }

      dispatch({
        type: 'SET_TRANSLATION',
        payload: { words: wordResults, translation },
      });

      const log: TranslationLog = {
        id: Date.now(),
        original: text,
        translation,
        words: wordResults,
        time: new Date().toLocaleString(),
      };
      dispatch({ type: 'ADD_LOG', payload: log });
    } catch (e) {
      console.error('Translation error:', e);
      dispatch({ type: 'SET_TRANSLATING', payload: false });
    }
  };

  const loadLog = (log: TranslationLog) => {
    dispatch({ type: 'SET_INPUT', payload: log.original });
    dispatch({
      type: 'SET_TRANSLATION',
      payload: { words: log.words, translation: log.translation },
    });
  };

  return (
    <TranslationContext.Provider value={{ state, dispatch, translate, loadLog }}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within TranslationProvider');
  }
  return context;
}
