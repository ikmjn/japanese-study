export const STORAGE_KEY = 'japanese-study-state-v1';

export function createEmptyState() {
  return {
    version: 1,
    theme: 'light',
    immersion: false,
    currentLevel: '全部等级',
    voiceURI: '',
    voiceRate: 0.96,
    dailyGoal: 12,
    totalAnswered: 0,
    totalCorrect: 0,
    streakDays: 0,
    lastStudyDate: null,
    daily: {},
    moduleStats: {},
    levelStats: {},
    masteredWordIds: [],
    personalWords: [],
    mistakes: []
  };
}

export function todayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function filterVocabulary(words, { level = '全部等级', query = '' } = {}) {
  const needle = query.trim().toLocaleLowerCase();
  return words.filter((word) => {
    const levelMatches = level === '全部等级' || word.level === level;
    const searchableText = [word.kanji, word.reading, word.meaning, word.part, ...(word.otherForms || [])]
      .filter(Boolean)
      .map((value) => String(value).toLocaleLowerCase());
    const textMatches = !needle || searchableText.some((value) => value.includes(needle));
    return levelMatches && textMatches;
  });
}

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function scoreAnswer(selectedIndex, correctIndex) {
  return Number(selectedIndex) === Number(correctIndex);
}

export function recordAnswer(state, { module, correct, mistake = null, level = '', date = new Date() }) {
  const next = structuredClone(state);
  const key = todayKey(date);
  const daily = next.daily[key] || { answered: 0, correct: 0 };
  daily.answered += 1;
  if (correct) daily.correct += 1;
  next.daily[key] = daily;
  next.totalAnswered += 1;
  if (correct) next.totalCorrect += 1;

  const moduleStats = next.moduleStats[module] || { answered: 0, correct: 0 };
  moduleStats.answered += 1;
  if (correct) moduleStats.correct += 1;
  next.moduleStats[module] = moduleStats;

  if (/^N[1-5]$/.test(level)) {
    const levelStats = next.levelStats[level] || { answered: 0, correct: 0 };
    levelStats.answered += 1;
    if (correct) levelStats.correct += 1;
    next.levelStats[level] = levelStats;
  }

  if (next.lastStudyDate !== key) {
    const yesterday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
    next.streakDays = next.lastStudyDate === todayKey(yesterday) ? next.streakDays + 1 : 1;
    next.lastStudyDate = key;
  }

  if (!correct && mistake) {
    const existing = next.mistakes.find((item) => item.id === mistake.id);
    if (existing) {
      existing.count += 1;
      existing.lastWrongDate = key;
    } else {
      next.mistakes.unshift({ ...mistake, count: 1, lastWrongDate: key });
    }
  }
  return next;
}

export function resolveMistake(state, id) {
  return { ...state, mistakes: state.mistakes.filter((item) => item.id !== id) };
}

export function addPersonalWord(state, word) {
  const normalized = {
    id: word.id || `personal-${Date.now()}`,
    level: word.level || '个人',
    kanji: (word.kanji || '').trim(),
    reading: (word.reading || '').trim(),
    meaning: (word.meaning || '').trim(),
    part: word.part?.trim() || '个人生词',
    example: word.example?.trim() || '',
    translation: word.translation?.trim() || ''
  };
  if (!normalized.reading || !normalized.meaning) throw new Error('假名和释义不能为空。');
  return { ...state, personalWords: [normalized, ...state.personalWords] };
}

export function removePersonalWord(state, id) {
  return { ...state, personalWords: state.personalWords.filter((word) => word.id !== id) };
}

export function markWordMastered(state, id, mastered = true) {
  const current = new Set(state.masteredWordIds);
  if (mastered) current.add(id);
  else current.delete(id);
  return { ...state, masteredWordIds: [...current] };
}

export function loadState(storage = globalThis.localStorage) {
  const initial = createEmptyState();
  if (!storage) return initial;
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY) || 'null');
    if (!saved || saved.version !== initial.version) return initial;
    return { ...initial, ...saved };
  } catch {
    return initial;
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function accuracyPercent(correct, answered) {
  return answered ? Math.round((correct / answered) * 100) : 0;
}
