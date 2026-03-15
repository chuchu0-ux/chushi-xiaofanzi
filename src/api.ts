export async function translateSentence(text: string): Promise<string> {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|zh`;
    const response = await fetch(url);
    const data = await response.json();
    if (data.responseStatus === 200) {
      return data.responseData.translatedText;
    }
    return '（翻译失败）';
  } catch (e) {
    return '（网络错误）';
  }
}

// 单词定义接口（用于API响应）
export interface ApiWordMeaning {
  definition: string;
  example?: string;
  synonyms?: string[];
}

export interface DictionaryEntry {
  word: string;
  phonetic?: string;
  partOfSpeech: string;
  definitions: ApiWordMeaning[];
}

// 使用 Free Dictionary API 查询单词定义
export async function lookupWord(word: string): Promise<DictionaryEntry[]> {
  try {
    const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
    const response = await fetch(url);

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    if (!data || data.length === 0) {
      return [];
    }

    // 解析响应数据
    return data.map((entry: any) => {
      const meanings = entry.meanings || [];
      const primaryMeaning = meanings[0];

      return {
        word: entry.word,
        phonetic: entry.phonetic || entry.phonetics?.[0]?.text || '',
        partOfSpeech: primaryMeaning?.partOfSpeech || '',
        definitions: (primaryMeaning?.definitions || []).slice(0, 3).map((def: any): ApiWordMeaning => {
          const result: ApiWordMeaning = {
            definition: def.definition || '',
            example: def.example || '',
            synonyms: def.synonyms || [],
          };
          return result;
        }),
      };
    });
  } catch (e) {
    console.error('Dictionary lookup error:', e);
    return [];
  }
}

// 批量查询单词定义
export async function lookupWords(words: string[]): Promise<Map<string, DictionaryEntry>> {
  const results = new Map<string, DictionaryEntry>();

  // 并行查询所有单词
  const promises = words.map(async (word) => {
    try {
      const entries = await lookupWord(word);
      if (entries.length > 0) {
        results.set(word.toLowerCase(), entries[0]);
      }
    } catch (e) {
      console.error(`Error looking up word "${word}":`, e);
    }
  });

  await Promise.all(promises);
  return results;
}

// 将英文定义翻译成中文
export async function translateToChinese(text: string): Promise<string> {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|zh`;
    const response = await fetch(url);
    const data = await response.json();
    if (data.responseStatus === 200) {
      return data.responseData.translatedText;
    }
    return text;
  } catch (e) {
    return text;
  }
}

