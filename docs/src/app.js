import { conjugations, examples, grammar, kanji, kana, levels, listening, readings, vocabulary } from './data.js';
import {
  accuracyPercent, addPersonalWord, createEmptyState, filterVocabulary, loadState,
  markWordMastered, recordAnswer, removePersonalWord, resolveMistake, saveState, scoreAnswer, shuffle, todayKey
} from './core.js';

const primaryItems = [
  ['home', '⌂', '学习首页'], ['kana', 'あ', '五十音'], ['vocab', '文', '单词学习'],
  ['flashcards', '▱', '记忆卡片'], ['quiz', '✳', '随机测试'], ['mistakes', '↻', '错题本']
];
const libraryItems = [
  ['grammar', '◇', '语法知识库'], ['examples', '≋', '例句库'], ['personal', '＋', '个人生词本'],
  ['kanji', '字', '汉字学习'], ['conjugation', '変', '词法活用'],
  ['reading', '▤', '阅读练习'], ['listening', '♫', '听力练习'], ['progress', '◷', '学习进度']
];
const allNavItems = [...primaryItems, ...libraryItems];
const labels = Object.fromEntries(allNavItems.map(([id, , label]) => [id, label]));
const primaryNav = document.querySelector('#primaryNav');
const libraryNav = document.querySelector('#libraryNav');
const viewRoot = document.querySelector('#viewRoot');
const modalRoot = document.querySelector('#modalRoot');
const toastRegion = document.querySelector('#toastRegion');
const state = loadState();

let currentPage = 'home';
let activeLevel = state.currentLevel || '全部等级';
let activeKana = 'hiragana';
let selectedKana = kana.hiragana.find((item) => item.char === 'あ');
let kanaQuestion = null;
let flashDeck = [];
let flashIndex = 0;
let flashRevealed = false;
let quizSession = null;
let quizIndex = 0;
let quizHits = 0;
let quizAnswered = null;
let readingIndex = 0;
let readingAnswered = null;
let readingFuriganaVisible = false;
let readingTranslationVisible = true;
let listeningIndex = 0;
let listeningAnswered = null;
let listeningTranscriptVisible = false;
let listeningTranslationVisible = false;
let reviewQuestion = null;
let vocabPage = 0;
let kanjiQuery = '';
let exampleQuery = '';
let exampleRelationFilter = 'all';
let kanjiQuestion = null;
let conjugationDeck = [];
let conjugationIndex = 0;
let conjugationAnswered = null;
let humanAudioOnly = false;
let activeSpeechAudio = null;
const VOCAB_PAGE_SIZE = 50;

const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const allWords = () => [...vocabulary, ...state.personalWords];
const todayStats = () => state.daily[todayKey()] || { answered: 0, correct: 0 };
const pageHeading = (page, eyebrow = 'JAPANESE STUDY', subtitle = '循序渐进，让每一次练习都留下进步。') => `
  <div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${labels[page] || page}</h1><p class="page-subtitle zh">${subtitle}</p></div></div>`;
const levelOptions = (selected = activeLevel) => levels.map((level) => `<option value="${level}" ${level === selected ? 'selected' : ''}>${level}</option>`).join('');
const levelTag = (level) => `<span class="tag ${({ N5: 'mint', N4: 'lavender', N3: 'peach', N2: 'blue', N1: 'rose' })[level] || 'gray'}">${escapeHTML(level)}</span>`;
const levelPills = () => `<div class="pill-tabs">${levels.map((level) => `<button class="pill-tab ${activeLevel === level ? 'active' : ''}" data-level="${level}" type="button">${level}</button>`).join('')}</div>`;
const audioButtons = (text, url, label = '日语', license = 'CC BY 4.0') => `<span class="compact-audio-controls"><button class="btn btn-soft" title="${url ? `真人录音 · ${escapeHTML(license)}` : '设备日语合成语音'}" ${url ? `data-audio="${escapeHTML(url)}" data-audio-text="${escapeHTML(text)}"` : `data-speak="${escapeHTML(text)}"`} type="button" aria-label="播放${escapeHTML(label)}">♫</button><button class="btn btn-soft audio-slow-button" title="慢速播放 · 0.85×" ${url ? `data-audio-slow="${escapeHTML(url)}" data-audio-text="${escapeHTML(text)}"` : `data-speak-slow="${escapeHTML(text)}"`} type="button" aria-label="慢速播放${escapeHTML(label)}">0.85×</button></span>`;
const recordingCredit = (item) => item.audioSource ? `<small class="audio-credit"><a href="${escapeHTML(item.audioSource)}" target="_blank" rel="noopener noreferrer">真人录音：${escapeHTML(item.audioCredit)} · ${escapeHTML(item.audioSourceLabel || 'Wikimedia Commons')} · ${escapeHTML(item.audioLicense)}</a></small>` : '';
const tatoebaCredit = (item) => {
  const sentenceId = Number(item.exampleSourceId);
  return Number.isSafeInteger(sentenceId) && sentenceId > 0
    ? `<small class="example-attribution"><a href="https://tatoeba.org/sentences/show/${sentenceId}" target="_blank" rel="noopener noreferrer" aria-label="查看 Tatoeba 例句 ${sentenceId} 的来源与作者">Tatoeba · ${sentenceId}</a></small>`
    : '';
};

function persist() {
  state.currentLevel = activeLevel;
  saveState(state);
  document.body.classList.toggle('dark', state.theme === 'dark');
  document.body.classList.toggle('immersive', state.immersion);
  document.querySelector('#themeIcon').textContent = state.theme === 'dark' ? '☀' : '☾';
  document.querySelector('#immersionToggle').classList.toggle('active', state.immersion);
  document.querySelector('#streakCount').textContent = state.streakDays;
  const globalLevel = document.querySelector('#globalLevel');
  if (globalLevel) globalLevel.value = activeLevel;
}

function itemsForLevel(items) {
  return items.filter((item) => activeLevel === '全部等级' || item.level === activeLevel);
}

function toast(message) {
  const node = document.createElement('div');
  node.className = 'toast';
  node.textContent = message;
  toastRegion.append(node);
  window.setTimeout(() => node.remove(), 2600);
}

function speechVoices() {
  if (!('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith('ja'));
}

function speakJapanese(text, rate = state.voiceRate || 0.96) {
  if (!('speechSynthesis' in window)) {
    toast('当前设备没有系统日语朗读功能；联网后可播放页面中的真人录音。');
    return;
  }
  if (activeSpeechAudio) { activeSpeechAudio.pause(); activeSpeechAudio = null; }
  const voices = speechVoices();
  if (!voices.length) {
    toast('没有检测到日语系统语音。可在设备语言/语音设置中添加日语语音；有真人录音的词条仍可直接播放。');
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.rate = Math.max(0.82, Math.min(1.12, Number(rate) || 0.96));
  const japaneseVoice = voices.find((voice) => voice.voiceURI === state.voiceURI) || voices.find((voice) => voice.lang.toLowerCase() === 'ja-jp') || voices[0];
  utterance.voice = japaneseVoice;
  window.speechSynthesis.speak(utterance);
}

function playRecording(url, fallbackText = '', rate = 1) {
  if (activeSpeechAudio) { activeSpeechAudio.pause(); activeSpeechAudio = null; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  const player = new Audio(url);
  activeSpeechAudio = player;
  player.preload = 'none';
  player.playbackRate = rate;
  player.onerror = () => {
    activeSpeechAudio = null;
    toast('真人录音暂时无法加载，改用设备日语语音。');
    if (fallbackText) speakJapanese(fallbackText, rate === 1 ? state.voiceRate : rate);
  };
  const result = player.play();
  result?.catch(() => {
    if (activeSpeechAudio === player) {
      activeSpeechAudio = null;
      toast('真人录音暂时无法加载，改用设备日语语音。');
      if (fallbackText) speakJapanese(fallbackText, rate === 1 ? state.voiceRate : rate);
    }
  });
}

function playWord(word, rate = 1) {
  if (word.audio) playRecording(word.audio, word.reading, rate);
  else speakJapanese(word.reading, rate === 1 ? state.voiceRate : rate);
}

function showVoiceSettings() {
  const voices = speechVoices();
  const selectedURI = state.voiceURI || voices.find((voice) => voice.lang.toLowerCase() === 'ja-jp')?.voiceURI || voices[0]?.voiceURI || '';
  modalRoot.innerHTML = `<div class="modal-backdrop" data-modal-backdrop><section class="modal voice-modal" role="dialog" aria-modal="true" aria-labelledby="voiceModalTitle"><div class="modal-header"><h2 id="voiceModalTitle">日语语音设置</h2><button class="modal-close" data-action="close-modal" type="button" aria-label="关闭">×</button></div>
    <p class="muted small zh">优先使用有授权标注的真人录音；其他内容使用设备提供的日语系统语音。声音选项取决于当前浏览器和系统。</p>
    <div class="form-field"><label for="voiceChoice">试听并选择设备日语声音</label><select class="select" id="voiceChoice" ${voices.length ? '' : 'disabled'}>${voices.length ? voices.map((voice) => `<option value="${escapeHTML(voice.voiceURI)}" ${voice.voiceURI === selectedURI ? 'selected' : ''}>${escapeHTML(voice.name)} · ${escapeHTML(voice.lang)}</option>`).join('') : '<option>未检测到日语系统语音</option>'}</select><small class="muted">${voices.length ? '真人录音与系统语音会清楚标注。' : '可在 macOS“系统设置 → 辅助功能 → 朗读内容”或语音设置中下载日语声音，然后刷新页面。'}</small></div>
    <div class="form-field"><label for="voiceRate">系统语音速度：<span id="voiceRateValue">${Number(state.voiceRate || 0.96).toFixed(2)}×</span></label><input class="input" id="voiceRate" type="range" min="0.82" max="1.12" step="0.02" value="${Number(state.voiceRate || 0.96)}" ${voices.length ? '' : 'disabled'} /></div>
    <div class="modal-actions"><button class="btn btn-secondary" data-action="refresh-voices" type="button">重新检测语音</button><button class="btn btn-primary" data-action="preview-voice" type="button" ${voices.length ? '' : 'disabled'}>试听日语声音</button></div></section></div>`;
}

function readingItems() { return itemsForLevel(readings); }
function listeningItems() { return itemsForLevel(listening); }

function furiganaMarkup(text, dictionary = {}) {
  const entries = Object.entries(dictionary).sort(([a], [b]) => b.length - a.length);
  if (!entries.length) return escapeHTML(text);
  const pattern = new RegExp(`(${entries.map(([key]) => key).join('|')})`, 'g');
  return String(text).split(pattern).map((part) => {
    const reading = dictionary[part];
    return reading ? `<ruby>${escapeHTML(part)}<rt>${escapeHTML(reading)}</rt></ruby>` : escapeHTML(part);
  }).join('');
}

function record(module, correct, question) {
  let next = recordAnswer(state, {
    module,
    correct,
    level: question.level || '',
    mistake: correct ? null : {
      id: `${module}:${question.id}`,
      module,
      level: question.level || 'N5',
      prompt: question.question || question.prompt || '',
      correctAnswer: question.choices ? question.choices[question.answerIndex ?? question.answer] : question.correctAnswer,
      userAnswer: question.choices ? question.choices[question.selectedIndex] : question.userAnswer,
      options: question.choices || question.options || []
    }
  });
  if (correct && question.id) next = resolveMistake(next, `${module}:${question.id}`);
  Object.assign(state, next);
  persist();
}

function renderNav() {
  const renderItems = (items) => items.map(([id, glyph, label]) => `<button class="nav-link" data-page="${id}" type="button" title="${label}" aria-label="${label}"><span class="nav-icon" aria-hidden="true">${glyph}</span><span class="nav-text">${label}</span></button>`).join('');
  primaryNav.innerHTML = renderItems(primaryItems);
  libraryNav.innerHTML = renderItems(libraryItems);
}

function setPage(page, updateHash = true) {
  if (!labels[page]) page = 'home';
  if (page !== 'mistakes') reviewQuestion = null;
  currentPage = page;
  if (updateHash && window.location.hash !== `#${page}`) history.replaceState(null, '', `#${page}`);
  document.querySelector('#pageCrumb').textContent = labels[page];
  document.querySelectorAll('.nav-link').forEach((item) => item.classList.toggle('active', item.dataset.page === page));
  renderPage(page);
  window.scrollTo?.(0, 0);
}

function renderPage(page) {
  const renders = {
    home: renderHome,
    kana: renderKana,
    vocab: renderVocab,
    flashcards: renderFlashcards,
    grammar: renderGrammar,
    examples: renderExamples,
    personal: renderPersonal,
    kanji: renderKanji,
    conjugation: renderConjugation,
    reading: renderReading,
    listening: renderListening,
    quiz: renderQuiz,
    mistakes: renderMistakes,
    progress: renderProgress
  };
  (renders[page] || renderHome)();
}

function renderHome() {
  const today = todayStats();
  const progress = Math.min(100, Math.round((today.correct / state.dailyGoal) * 100));
  const accuracy = accuracyPercent(state.totalCorrect, state.totalAnswered);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = todayKey(date);
    return { key, label: new Intl.DateTimeFormat('zh-CN', { weekday: 'narrow' }).format(date), correct: state.daily[key]?.correct || 0, today: index === 6 };
  });
  const max = Math.max(6, ...days.map((day) => day.correct));
  viewRoot.innerHTML = `${pageHeading('home', 'WELCOME BACK', '用一点点时间，把日语变成每天的习惯。')}
    <div class="home-level-row"><strong>今天学习等级</strong>${levelPills()}<span class="muted small">等级筛选会同步影响词汇、练习与学习统计。</span></div>
    <section class="welcome-banner"><div class="welcome-copy"><div class="eyebrow zh">今日份的日语练习</div><h1><span class="jp">おかえりなさい</span> <span class="zh">继续你的日语学习之旅</span></h1><p class="zh">从词汇、语法到阅读和听力，把今天的进步稳稳积累下来。</p><button class="btn btn-primary" data-go="flashcards" type="button">开始今日学习 <span aria-hidden="true">→</span></button></div><div class="welcome-art jp" aria-hidden="true">学</div></section>
    <div class="stats-grid">
      <article class="card stat-card"><div class="stat-top"><span>今日练习</span><span class="stat-icon">✳</span></div><div class="stat-value">${today.answered}<span class="stat-note">题</span></div></article>
      <article class="card stat-card"><div class="stat-top"><span>今日正确</span><span class="stat-icon">✓</span></div><div class="stat-value">${today.correct}<span class="stat-note">题</span></div></article>
      <article class="card stat-card"><div class="stat-top"><span>累计正确率</span><span class="stat-icon">↗</span></div><div class="stat-value">${accuracy}<span class="stat-note">%</span></div></article>
      <article class="card stat-card"><div class="stat-top"><span>已掌握单词</span><span class="stat-icon">文</span></div><div class="stat-value">${state.masteredWordIds.length}<span class="stat-note">词</span></div></article>
    </div>
    <div class="dashboard-grid">
      <section class="card goal-card"><div class="section-title-row"><div><h2>每日学习目标</h2><p>每天完成 ${state.dailyGoal} 道正确练习，积少成多。</p></div><span class="tag mint">${today.correct >= state.dailyGoal ? '今日已完成' : '进行中'}</span></div>
        <div class="goal-progress"><div class="ring" style="--progress:${progress}%"><div class="ring-inner"><strong>${progress}%</strong><small>今日目标</small></div></div><div class="goal-copy"><strong>${today.correct} / ${state.dailyGoal} 题</strong><p>答题正确后计入每日目标。连续学习 ${state.streakDays} 天，继续保持。</p></div></div>
        <div class="week-chart" aria-label="最近七天正确答题统计">${days.map((day) => `<div class="week-day ${day.today ? 'today' : ''}"><div class="week-bar" style="height:${Math.max(4, Math.round((day.correct / max) * 66))}px" title="${day.correct} 题"></div><span>${day.label}</span></div>`).join('')}</div>
      </section>
      <section class="card continue-card"><div class="section-title-row"><div><h2>接着学习</h2><p>从一组轻量的词汇卡片开始。</p></div>${levelTag(activeLevel === '全部等级' ? 'N5—N1' : activeLevel)}</div><div class="continue-visual"><div><small>VOCABULARY · N5—N1</small><span class="jp">今日の言葉</span></div><span class="continue-symbol">あ →</span></div><button class="btn btn-primary" data-go="flashcards" type="button">打开记忆卡片</button></section>
    </div>
    <div class="section-title-row" style="margin-top:23px"><div><h2>快速开始</h2><p>选择一个模块继续练习。</p></div></div>
    <div class="quick-grid">${[['kana','あ','五十音','从平假名和片假名开始'],['vocab','文','单词库','浏览 N5 至 N1 词汇'],['kanji','字','汉字学习','读音、含义与例词'],['conjugation','変','词法活用','动词与形容词变形'],['grammar','◇','语法知识','理解常用句型'],['reading','▤','阅读练习','按等级阅读短文'],['listening','♫','听力练习','真人录音与系统语音'],['quiz','✳','随机测试','按等级混合抽题'],['mistakes','↻','错题本','回顾答错的内容'],['progress','◷','学习进度','查看各级学习记录']].map(([page, glyph, title, desc]) => `<button class="quick-card" data-go="${page}" type="button"><span class="quick-icon">${glyph}</span><span><strong>${title}</strong><small>${desc}</small></span></button>`).join('')}</div>`;
}

function renderKana() {
  const source = kana[activeKana];
  const selected = source.find((item) => item.char === selectedKana?.char) || source.find((item) => item.char.trim()) || source[0];
  selectedKana = selected;
  const cells = source.map((item) => item.char.trim()
    ? `<button class="kana-cell ${item.char === selected.char ? 'selected' : ''}" data-kana="${escapeHTML(item.char)}" type="button" aria-label="${item.char} ${item.romaji}"><span class="kana-char jp">${item.char}</span><span class="kana-romaji">${item.romaji}</span></button>`
    : '<div class="kana-cell empty" aria-hidden="true"></div>').join('');
  viewRoot.innerHTML = `${pageHeading('kana', 'HIRAGANA · KATAKANA', '点选假名查看读音，也可以开始一轮认读测试。')}
    <div class="page-heading"><div class="pill-tabs"><button class="pill-tab ${activeKana === 'hiragana' ? 'active' : ''}" data-kana-script="hiragana" type="button">平假名 ひらがな</button><button class="pill-tab ${activeKana === 'katakana' ? 'active' : ''}" data-kana-script="katakana" type="button">片假名 カタカナ</button></div><button class="btn btn-primary" data-action="kana-quiz" type="button">开始认读测试 <span>→</span></button></div>
    <div class="kana-layout"><section class="card card-pad"><div class="section-title-row"><div><h2>${activeKana === 'hiragana' ? '平假名基础音' : '片假名基础音'}</h2><p>基础五十音 · 浊音、拗音等后续扩展</p></div><span class="tag">${source.filter((item) => item.char.trim()).length} 个音</span></div><div class="kana-grid">${cells}</div></section>
    <aside class="card kana-side-card"><span class="tag lavender">${selected.row}</span><div class="kana-focus"><div class="jp">${selected.char}</div><div class="kana-focus-romaji">${selected.romaji}</div></div><p class="muted small zh">点击喇叭试听读音。系统日语语音由浏览器提供。</p><div class="button-row"><button class="btn btn-secondary" data-action="speak-kana" type="button">♫ 播放读音</button><button class="btn btn-soft" data-action="random-kana" type="button">随机抽查</button></div></aside></div>`;
}

function vocabFilters(level = activeLevel, query = '', humanOnly = false) {
  const matches = filterVocabulary(allWords(), { level, query });
  const visibleCount = humanOnly ? matches.filter((word) => word.audio).length : matches.length;
  const humanCount = matches.filter((word) => word.audio).length;
  return `<div class="filter-row"><input class="input" id="vocabSearch" type="search" placeholder="搜索汉字、假名、中文释义或异体写法" value="${escapeHTML(query)}" /><select class="select" id="levelFilter">${levelOptions(level)}</select><span class="muted small">${visibleCount.toLocaleString('zh-CN')} 个词条</span><label class="audio-filter"><input id="humanAudioOnly" type="checkbox" ${humanOnly ? 'checked' : ''}><span>只看真人录音（${humanCount}）</span></label></div>`;
}

function renderVocab(query = document.querySelector('#vocabSearch')?.value || '') {
  const matches = filterVocabulary(allWords(), { level: activeLevel, query });
  const filteredWords = humanAudioOnly ? matches.filter((word) => word.audio) : matches;
  const pageCount = Math.max(1, Math.ceil(filteredWords.length / VOCAB_PAGE_SIZE));
  vocabPage = Math.max(0, Math.min(vocabPage, pageCount - 1));
  const words = filteredWords.slice(vocabPage * VOCAB_PAGE_SIZE, (vocabPage + 1) * VOCAB_PAGE_SIZE);
  const recordedCount = vocabulary.filter((word) => word.audio).length;
  const localRecordingCount = vocabulary.filter((word) => word.audio?.startsWith('./assets/audio/')).length;
  viewRoot.innerHTML = `${pageHeading('vocab', 'WORD LIBRARY', `收录 ${vocabulary.length.toLocaleString('zh-CN')} 个 JLPT 词条（等级为社区估算）。${recordedCount} 个词条有真人录音，其中 ${localRecordingCount} 段已打包本地播放；其他词条会清楚标注为设备语音。`)}
    <div class="page-heading"><div>${levelPills()}</div><button class="btn btn-primary" data-go="flashcards" type="button">开始记忆卡片 →</button></div>
    ${vocabFilters(activeLevel, query, humanAudioOnly)}
    <div class="table-wrap"><table class="data-table"><thead><tr><th>单词</th><th>假名</th><th>中文释义</th><th>词性</th><th>等级</th><th>例句与搭配</th><th>操作</th></tr></thead><tbody>${words.map((word) => `<tr><td><span class="word-main jp">${escapeHTML(word.kanji || word.reading)}</span>${recordingCredit(word)}${word.audio ? '' : '<small class="audio-credit">设备日语语音</small>'}${audioButtons(word.reading, word.audio, word.kanji || word.reading, word.audioLicense)}</td><td><span class="word-reading jp">${escapeHTML(word.reading)}</span></td><td class="zh">${escapeHTML(word.meaning)}</td><td class="muted zh">${escapeHTML(word.part)}</td><td>${levelTag(word.level)}</td><td><span class="word-example jp">${escapeHTML(word.example || '—')}</span>${tatoebaCredit(word)}${word.collocations?.length ? `<small class="word-collocations zh">常用搭配：${escapeHTML(word.collocations.join('；'))}</small>` : ''}</td><td>${word.level === '个人' ? '' : `<button class="btn btn-secondary" data-add-word="${word.id}" type="button">＋ 生词本</button>`}</td></tr>`).join('') || `<tr><td colspan="7"><div class="empty-state"><strong>没有找到词条</strong>调整搜索内容或等级试试。</div></td></tr>`}</tbody></table></div>
    <div class="vocab-pagination"><span class="muted small">显示 ${filteredWords.length ? (vocabPage * VOCAB_PAGE_SIZE + 1).toLocaleString('zh-CN') : 0}–${Math.min((vocabPage + 1) * VOCAB_PAGE_SIZE, filteredWords.length).toLocaleString('zh-CN')} / ${filteredWords.length.toLocaleString('zh-CN')}</span><div class="button-row"><button class="btn btn-secondary" data-vocab-page="${vocabPage - 1}" type="button" ${vocabPage === 0 ? 'disabled' : ''}>上一页</button><span class="muted small vocab-page-count">第 ${vocabPage + 1} / ${pageCount} 页</span><button class="btn btn-secondary" data-vocab-page="${vocabPage + 1}" type="button" ${vocabPage + 1 >= pageCount ? 'disabled' : ''}>下一页</button></div></div>`;
}

function renderPersonal() {
  const words = state.personalWords;
  viewRoot.innerHTML = `${pageHeading('personal', 'MY VOCABULARY', '把遇到的新词收进个人生词本，随时复习。')}
    <div class="page-heading"><div><span class="tag lavender">${words.length} 个个人词条</span></div><button class="btn btn-primary" data-action="add-personal" type="button">＋ 添加新词</button></div>
    ${words.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>单词</th><th>假名</th><th>释义</th><th>例句</th><th></th></tr></thead><tbody>${words.map((word) => `<tr><td><span class="word-main jp">${escapeHTML(word.kanji || word.reading)}</span></td><td><span class="word-reading jp">${escapeHTML(word.reading)}</span></td><td class="zh">${escapeHTML(word.meaning)}</td><td class="word-example jp">${escapeHTML(word.example || '—')}${tatoebaCredit(word)}</td><td><button class="btn btn-danger" data-remove-word="${escapeHTML(word.id)}" type="button">移除</button></td></tr>`).join('')}</tbody></table></div><div class="button-row" style="margin-top:14px"><button class="btn btn-secondary" data-go="flashcards" type="button">用卡片复习全部词汇</button></div>` : `<div class="card empty-state"><strong>生词本还没有词汇</strong>可以从单词库添加词汇，或在这里新建。</div>`}`;
}

function resetFlashDeck() {
  flashDeck = shuffle(allWords().filter((word) => activeLevel === '全部等级' || word.level === activeLevel || word.level === '个人'));
  flashIndex = 0;
  flashRevealed = false;
}

function renderFlashcards() {
  if (!flashDeck.length) resetFlashDeck();
  const word = flashDeck[flashIndex % flashDeck.length];
  viewRoot.innerHTML = `${pageHeading('flashcards', 'ACTIVE RECALL', '先回想单词读音和意思，再翻面核对。')}
    <div class="page-heading"><div><div>${levelPills()}</div><div class="button-row" style="margin-top:8px"><button class="btn btn-secondary" data-action="shuffle-flash" type="button">⤨ 打乱顺序</button></div></div><button class="btn btn-secondary" data-go="vocab" type="button">打开单词库</button></div>
    <div class="flash-layout"><section class="card flash-stage"><div class="flashcard"><span class="word-level">${levelTag(word.level)}</span><span class="flash-speech-controls">${audioButtons(word.reading, word.audio, '单词', word.audioLicense)}</span><div class="flash-word jp">${escapeHTML(word.kanji || word.reading)}</div>${flashRevealed ? `<div class="flash-reading jp">${escapeHTML(word.reading)}</div><div class="flash-meaning zh">${escapeHTML(word.meaning)}</div><div class="flash-reading jp" style="margin-top:14px">${escapeHTML(word.example || '')}</div>${tatoebaCredit(word)}<div class="muted small zh">${escapeHTML(word.translation || '')}</div>${word.collocations?.length ? `<div class="word-collocations zh">常用搭配：${escapeHTML(word.collocations.join('；'))}</div>` : ''}` : `<div class="flash-hidden">先想一想读音和意思</div>`}</div>
      <div class="flash-tools">${!flashRevealed ? `<button class="btn btn-primary" data-action="flip-card" type="button">显示答案</button>` : `<button class="btn btn-secondary" data-action="flash-again" type="button">再复习一次</button><button class="btn btn-primary" data-action="flash-known" type="button">我记住了 ✓</button>`}<button class="btn btn-soft" data-action="next-card" type="button">跳过 →</button></div></section>
      <aside class="card flash-side"><div class="section-title-row"><div><h2>本轮学习</h2><p>结合回忆练习巩固词汇。</p></div></div><div class="flash-count"><span>卡片位置</span><strong>${flashIndex + 1} / ${flashDeck.length}</strong></div><div class="flash-count"><span>已掌握词汇</span><strong>${state.masteredWordIds.length}</strong></div><div class="flash-count"><span>当前等级</span><strong>${word.level}</strong></div><div class="progress-line" style="margin-top:17px"><span style="width:${Math.round(((flashIndex + 1) / flashDeck.length) * 100)}%"></span></div><p class="muted small zh" style="margin:14px 0 0">“再复习一次”会把词汇加入错题本。</p></aside></div>`;
}

function renderGrammar() {
  const entries = grammar.filter((item) => activeLevel === '全部等级' || item.level === activeLevel);
  viewRoot.innerHTML = `${pageHeading('grammar', 'GRAMMAR NOTES', '按 JLPT 等级整理常用句型、接续方式与例句。')}
    <div class="page-heading"><div>${levelPills()}</div><span class="muted small">${entries.length} 个语法点</span></div>
    <div class="grammar-list">${entries.map((item) => `<article class="card grammar-card"><div class="grammar-top"><div><div class="grammar-title jp">${escapeHTML(item.pattern)}</div><div class="grammar-meaning zh">${escapeHTML(item.meaning)}</div></div>${levelTag(item.level)}</div><div class="muted small zh" style="margin-bottom:9px">接续：${escapeHTML(item.formation)}</div><div class="grammar-example jp">${escapeHTML(item.example)} <span class="zh">${escapeHTML(item.translation)}</span>${audioButtons(item.example, null, '语法例句')}</div></article>`).join('')}</div>`;
}

function renderExamples() {
  const entries = itemsForLevel(examples).filter((item) => {
    const queryMatches = !exampleQuery || `${item.jp} ${item.zh} ${item.note}`.toLowerCase().includes(exampleQuery.toLowerCase());
    const relationMatches = exampleRelationFilter === 'all' || (exampleRelationFilter.startsWith('word:') ? item.relatedWordIds.includes(exampleRelationFilter.slice(5)) : item.relatedGrammarIds.includes(exampleRelationFilter.slice(8)));
    return queryMatches && relationMatches;
  });
  const linkedWordIds = new Set(examples.flatMap((item) => item.relatedWordIds));
  const linkedGrammarIds = new Set(examples.flatMap((item) => item.relatedGrammarIds));
  const relationOptions = `<option value="all" ${exampleRelationFilter === 'all' ? 'selected' : ''}>全部词汇与语法</option><optgroup label="关联词汇">${vocabulary.filter((item) => linkedWordIds.has(item.id)).map((item) => { const value = `word:${item.id}`; return `<option value="${value}" ${value === exampleRelationFilter ? 'selected' : ''}>${item.level} · ${escapeHTML(item.kanji || item.reading)}（${escapeHTML(item.reading)}）</option>`; }).join('')}</optgroup><optgroup label="关联语法">${grammar.filter((item) => linkedGrammarIds.has(item.id)).map((item) => { const value = `grammar:${item.id}`; return `<option value="${value}" ${value === exampleRelationFilter ? 'selected' : ''}>${item.level} · ${escapeHTML(item.pattern)}</option>`; }).join('')}</optgroup>`;
  viewRoot.innerHTML = `${pageHeading('examples', 'EXAMPLE SENTENCES', '在真实语境中体会词汇和语法。点击喇叭听日语朗读。')}
    <div class="page-heading"><div>${levelPills()}</div><span class="muted small">${entries.length} 个例句</span></div><div class="filter-row"><input class="input" id="exampleSearch" type="search" placeholder="按日语或中文搜索" value="${escapeHTML(exampleQuery)}"><select class="select" id="exampleRelationFilter" aria-label="按关联词汇或语法筛选">${relationOptions}</select></div>
    <div class="example-list">${entries.map((item, index) => `<article class="card example-card"><span class="example-index">${String(index + 1).padStart(2, '0')}</span><div style="flex:1"><p class="example-jp jp">${escapeHTML(item.jp)}</p><p class="example-zh zh">${escapeHTML(item.zh)}</p><p class="muted small zh" style="margin:7px 0 0">${escapeHTML(item.note)}</p>${recordingCredit(item)}</div>${audioButtons(item.jp, item.audio, '例句')}${levelTag(item.level)}</article>`).join('') || '<div class="card empty-state">没有符合筛选条件的例句。</div>'}</div>`;
}

function renderKanji() {
  const entries = itemsForLevel(kanji).filter((item) => !kanjiQuery || `${item.character} ${item.meaning} ${item.on} ${item.kun}`.toLowerCase().includes(kanjiQuery.toLowerCase()));
  if (kanjiQuestion) {
    const q = kanjiQuestion;
    viewRoot.innerHTML = `${pageHeading('kanji', 'KANJI QUICK CHECK', '按等级练习汉字的核心含义，回答后会计入本地进度。')}<div class="page-heading"><div>${levelPills()}</div><button class="btn btn-secondary" data-action="kanji-back" type="button">返回汉字表</button></div><section class="card question-card" style="max-width:680px;margin:0 auto;text-align:center"><div class="section-title-row"><span class="question-counter">${q.level} · 汉字辨义</span>${levelTag(q.level)}</div><div class="kanji-quiz-char jp">${escapeHTML(q.character)}</div><p class="muted zh">${escapeHTML(q.on)} · ${escapeHTML(q.kun)}</p>${renderChoiceButtons(q.choices, q.answered, q.answerIndex)}${q.answered ? `<div class="question-feedback">${q.answered.correct ? '回答正确！' : `正确含义：${escapeHTML(q.choices[q.answerIndex])}`}<span class="muted"> 常见词语：${escapeHTML(q.word || '')}</span></div><div class="button-row"><button class="btn btn-primary" data-action="kanji-next" type="button">再练一个 →</button><button class="btn btn-secondary" data-action="kanji-back" type="button">汉字表</button></div>` : ''}</section>`;
    return;
  }
  viewRoot.innerHTML = `${pageHeading('kanji', 'KANJI STUDY', '查看音读、训读、含义和例词。当前每级提供示例内容，可继续扩充。')}<div class="page-heading"><div>${levelPills()}</div><button class="btn btn-primary" data-action="kanji-quiz" type="button">开始汉字小测 →</button></div><div class="filter-row"><input class="input" id="kanjiSearch" type="search" placeholder="搜索汉字、读音或含义" value="${escapeHTML(kanjiQuery)}"><span class="muted small">${entries.length} 个汉字示例</span></div><div class="kanji-grid">${entries.map((item) => `<article class="card kanji-card"><div class="kanji-card-top">${levelTag(item.level)}<strong class="kanji-glyph jp">${escapeHTML(item.character)}</strong><button class="btn btn-soft" data-speak="${escapeHTML(item.character)}" type="button" aria-label="朗读汉字">♫</button></div><p class="zh">${escapeHTML(item.meaning)}</p><div class="kanji-readings"><span><b>音读</b> ${escapeHTML(item.on)}</span><span><b>训读</b> ${escapeHTML(item.kun)}</span></div><p class="jp kanji-example">${escapeHTML(item.example)}</p><p class="muted small zh">${escapeHTML(item.translation)}</p></article>`).join('') || '<div class="card empty-state">此等级暂时没有汉字条目。</div>'}</div>`;
}

function makeKanjiQuestion() {
  const pool = itemsForLevel(kanji);
  if (!pool.length) { toast('当前等级没有可练习的汉字。'); return; }
  const item = pool[Math.floor(Math.random() * pool.length)];
  const choices = shuffle([item.meaning, ...shuffle(pool.filter((entry) => entry.id !== item.id)).slice(0, 3).map((entry) => entry.meaning)]);
  kanjiQuestion = { ...item, choices, answerIndex: choices.indexOf(item.meaning), answered: null };
  renderKanji();
}

function renderConjugation() {
  const pool = itemsForLevel(conjugations);
  if (!conjugationDeck.length || conjugationIndex >= conjugationDeck.length) { conjugationDeck = shuffle(pool); conjugationIndex = 0; conjugationAnswered = null; }
  if (!pool.length) {
    viewRoot.innerHTML = `${pageHeading('conjugation', 'JAPANESE FORMS', '按等级练习动词和形容词的活用。')}<div class="page-heading">${levelPills()}</div><div class="card empty-state">当前等级暂无活用练习。</div>`;
    return;
  }
  const item = conjugationDeck[conjugationIndex % conjugationDeck.length];
  const choices = item.choices;
  const answerIndex = choices.indexOf(item.answer);
  const answered = conjugationAnswered;
  viewRoot.innerHTML = `${pageHeading('conjugation', 'WORD FORMS', '观察动词类别和活用规则，再选择正确形式。')}<div class="page-heading"><div>${levelPills()}</div><span class="muted small">${conjugationIndex + 1} / ${conjugationDeck.length} 本轮</span></div><section class="card question-card" style="max-width:720px;margin:0 auto"><div class="section-title-row"><span class="question-counter">${escapeHTML(item.type)} · ${escapeHTML(item.form)}</span>${levelTag(item.level)}</div><div class="conjugation-prompt jp">${escapeHTML(item.lemma)} <span class="muted">（${escapeHTML(item.reading)}）</span></div><p class="zh">请选择「${escapeHTML(item.lemma)}」的${escapeHTML(item.form)}。</p>${renderChoiceButtons(choices, answered, answerIndex)}${answered ? `<div class="question-feedback">${answered.correct ? '正确！' : `正确形式：${escapeHTML(item.answer)}`}<span class="muted">${escapeHTML(item.explanation)}</span></div><button class="btn btn-primary" data-action="conjugation-next" type="button">下一题 →</button>` : ''}</section>`;
}

function renderReading() {
  const collection = readingItems();
  if (!collection.length) return viewRoot.innerHTML = `${pageHeading('reading', 'READING PRACTICE', '按等级阅读短文并回答问题。')}<div class="page-heading">${levelPills()}</div><div class="card empty-state">这个等级还没有阅读材料。</div>`;
  const item = collection[readingIndex % collection.length];
  const answerBlock = readingAnswered === null ? '' : `<div class="question-feedback ${readingAnswered.correct ? 'mint' : ''}">${readingAnswered.correct ? '回答正确！' : `再看看文章：正确答案是「${escapeHTML(item.choices[item.answer])}」。`}</div><button class="btn btn-secondary" data-action="next-reading" type="button">下一篇 →</button>`;
  viewRoot.innerHTML = `${pageHeading('reading', 'READING PRACTICE', '阅读短文并回答问题。可切换等级、假名提示和中文译文。')}
    <div class="page-heading"><div>${levelPills()}<div style="margin-top:8px">${levelTag(item.level)} <span class="muted small" style="margin-left:7px">${readingIndex + 1} / ${collection.length}</span></div></div><div class="button-row"><button class="btn btn-secondary" data-action="toggle-furigana" type="button">${readingFuriganaVisible ? '隐藏假名提示' : '显示假名提示'}</button><button class="btn btn-secondary" data-action="toggle-translation" type="button">${readingTranslationVisible ? '隐藏译文' : '显示译文'}</button></div></div>
    <section class="card card-pad"><div class="section-title-row"><h2 class="jp">${escapeHTML(item.title)}</h2>${audioButtons(item.text, null, '阅读文章')}</div><div class="reading-passage jp">${readingFuriganaVisible ? furiganaMarkup(item.text, item.furigana) : escapeHTML(item.text)}</div>${item.glossary?.length ? `<div class="reading-glossary zh"><strong>词汇提示</strong>${item.glossary.map(([word, meaning]) => `<span><b class="jp">${escapeHTML(word)}</b> ${escapeHTML(meaning)}</span>`).join('')}</div>` : ''}<p class="reading-translation zh ${readingTranslationVisible ? '' : 'zh-hidden'}" id="readingTranslation">${escapeHTML(item.translation)}</p><div class="reading-question"><h3>${escapeHTML(item.question)}</h3>${renderChoiceButtons(item.choices, readingAnswered, item.answer)}${answerBlock}</div></section>`;
}

function renderListening() {
  const collection = listeningItems();
  if (!collection.length) return viewRoot.innerHTML = `${pageHeading('listening', 'LISTENING PRACTICE', '按等级练习听力并自动评分。')}<div class="page-heading">${levelPills()}</div><div class="card empty-state">这个等级还没有听力材料。</div>`;
  const item = collection[listeningIndex % collection.length];
  const answerBlock = listeningAnswered === null ? '' : `<div class="question-feedback">${listeningAnswered.correct ? '回答正确！' : `再听一次，正确答案是「${escapeHTML(item.choices[item.answer])}」。`}</div><button class="btn btn-secondary" data-action="next-listening" type="button">下一题 →</button>`;
  viewRoot.innerHTML = `${pageHeading('listening', 'LISTENING PRACTICE', '先听日语，再回答问题。真人录音和系统合成语音会分别标记。')}
    <div class="page-heading"><div>${levelPills()}<div style="margin-top:8px">${levelTag(item.level)} <span class="muted small" style="margin-left:7px">${listeningIndex + 1} / ${collection.length}</span></div></div><span class="tag ${item.audio ? 'mint' : 'lavender'}">${item.audio ? '真人录音 · CC BY 4.0' : '设备系统合成语音'}</span></div>
    <section class="card audio-card"><div class="audio-visual"><div><span class="jp">聞く</span><div class="muted small zh">${escapeHTML(item.title)}</div></div></div><div class="audio-copy"><span class="eyebrow">LISTEN · ${item.level}</span><h2>${escapeHTML(item.title)}</h2><div class="audio-controls"><button class="btn btn-primary" data-action="play-listening" type="button">▶ 播放 / 重播</button><button class="btn btn-secondary" data-action="slow-listening" type="button">慢速 0.85×</button><button class="btn btn-secondary" data-action="show-transcript" type="button">${listeningTranscriptVisible ? '隐藏听力原文' : '显示听力原文'}</button><button class="btn btn-soft" data-action="show-listening-translation" type="button">${listeningTranslationVisible ? '隐藏译文' : '显示译文'}</button></div><div class="progress-line"><span style="width:${listeningAnswered === null ? 0 : 100}%"></span></div><p class="jp listening-transcript" style="margin:13px 0 0">${listeningTranscriptVisible || listeningAnswered !== null ? escapeHTML(item.transcript) : '先听一遍，尝试抓住关键词。'}</p><p class="muted small zh ${listeningTranslationVisible ? '' : 'zh-hidden'}">${escapeHTML(item.translation || '')}</p>${recordingCredit(item)}</div></section>
    <section class="card card-pad" style="margin-top:15px"><h3>${escapeHTML(item.question)}</h3>${renderChoiceButtons(item.choices, listeningAnswered, item.answer)}${answerBlock}</section>`;
}

function renderChoiceButtons(choices, answered, correctIndex) {
  return `<div class="choice-grid">${choices.map((choice, index) => {
    const resultClass = answered === null ? '' : index === correctIndex ? 'correct' : index === answered.selectedIndex ? 'incorrect' : '';
    return `<button class="choice-button ${resultClass}" data-choice="${index}" type="button" ${answered !== null ? 'disabled' : ''}><span class="muted small">${String.fromCharCode(65 + index)}.</span> ${escapeHTML(choice)}</button>`;
  }).join('')}</div>`;
}

function questionFromWord(word, pool) {
  const distractors = [];
  const seenMeanings = new Set([word.meaning]);
  let attempts = 0;
  while (distractors.length < 3 && attempts < 24 && pool.length) {
    const candidate = pool[Math.floor(Math.random() * pool.length)];
    attempts += 1;
    if (candidate.id !== word.id && !seenMeanings.has(candidate.meaning)) {
      seenMeanings.add(candidate.meaning);
      distractors.push(candidate.meaning);
    }
  }
  if (distractors.length < 3) {
    for (const candidate of pool) {
      if (candidate.id !== word.id && !seenMeanings.has(candidate.meaning)) {
        seenMeanings.add(candidate.meaning);
        distractors.push(candidate.meaning);
      }
      if (distractors.length === 3) break;
    }
  }
  const choices = shuffle([word.meaning, ...distractors]);
  return { id: word.id, module: 'vocab', level: word.level, question: `「${word.kanji || word.reading}」的意思是？`, choices, answerIndex: choices.indexOf(word.meaning), explanation: `${word.reading}：${word.meaning}` };
}

function questionPool() {
  const words = itemsForLevel(vocabulary);
  const wordQuestions = words.map((word) => questionFromWord(word, words));
  const grammarPool = itemsForLevel(grammar);
  const grammarQuestions = grammarPool.map((item) => {
    const distractors = shuffle(grammarPool.filter((entry) => entry.id !== item.id)).slice(0, 3).map((entry) => entry.meaning);
    const choices = shuffle([item.meaning, ...distractors]);
    return { id: item.id, module: 'grammar', level: item.level, question: `「${item.pattern}」的主要用法是？`, choices, answerIndex: choices.indexOf(item.meaning), explanation: item.formation };
  });
  const kanaPool = activeLevel === '全部等级' || activeLevel === 'N5' ? kana.hiragana.filter((item) => item.char.trim()) : [];
  const kanaQuestions = kanaPool.map((item) => {
    const choices = shuffle([item.romaji, ...shuffle(kanaPool.filter((entry) => entry.romaji !== item.romaji)).slice(0, 3).map((entry) => entry.romaji)]);
    return { id: item.id, module: 'kana', level: 'N5', question: `「${item.char}」的读音是？`, choices, answerIndex: choices.indexOf(item.romaji), explanation: `${item.char} = ${item.romaji}` };
  });
  const kanjiQuestions = itemsForLevel(kanji).map((item) => {
    const pool = itemsForLevel(kanji);
    const choices = shuffle([item.meaning, ...shuffle(pool.filter((entry) => entry.id !== item.id)).slice(0, 3).map((entry) => entry.meaning)]);
    return { id: item.id, module: 'kanji', level: item.level, question: `汉字「${item.character}」的常见含义是？`, choices, answerIndex: choices.indexOf(item.meaning), explanation: `音读：${item.on}；训读：${item.kun}` };
  });
  const conjugationQuestions = itemsForLevel(conjugations).map((item) => ({ id: item.id, module: 'conjugation', level: item.level, question: `「${item.lemma}」的${item.form}是哪一个？`, choices: item.choices, answerIndex: item.choices.indexOf(item.answer), explanation: item.explanation }));
  const readingQuestions = readingItems().map((item) => ({ id: item.id, module: 'reading', level: item.level, question: `${item.title}：${item.question}`, choices: item.choices, answerIndex: item.answer, explanation: '可回到阅读练习查看原文并复习。' }));
  const listeningQuestions = listeningItems().map((item) => ({ id: item.id, module: 'listening', level: item.level, question: `${item.title}：${item.question}`, choices: item.choices, answerIndex: item.answer, explanation: '可回到听力练习重播材料并复习。' }));
  return [...wordQuestions, ...grammarQuestions, ...kanaQuestions, ...kanjiQuestions, ...conjugationQuestions, ...readingQuestions, ...listeningQuestions];
}

function beginQuiz() {
  quizSession = shuffle(questionPool()).slice(0, 10);
  quizIndex = 0;
  quizHits = 0;
  quizAnswered = null;
  reviewQuestion = null;
  renderQuiz();
}

function renderQuiz() {
  if (reviewQuestion) return renderReviewQuestion();
  if (!quizSession) {
    const pool = questionPool();
    viewRoot.innerHTML = `${pageHeading('quiz', 'MIXED REVIEW', '从当前等级的词汇、语法、汉字、活用、阅读和听力内容中随机抽题。')}
      <section class="card card-pad" style="max-width:670px"><div class="eyebrow">10 QUESTIONS · ${activeLevel === '全部等级' ? 'N5—N1' : activeLevel}</div><div class="page-heading"><div>${levelPills()}</div><span class="tag lavender">${pool.length} 道可抽题</span></div><h2 style="font-size:20px;margin:8px 0">开始一轮随机测试</h2><p class="muted small zh" style="max-width:490px">题目来自当前项目中的示例学习内容，并非完整 JLPT 题库。答题会记录等级进度和错题。</p><button class="btn btn-primary" data-action="start-quiz" type="button">开始测试 →</button></section>`;
    return;
  }
  if (quizIndex >= quizSession.length) {
    const percent = accuracyPercent(quizHits, quizSession.length);
    viewRoot.innerHTML = `${pageHeading('quiz', 'SESSION COMPLETE', '本轮测试已完成，结果已计入学习进度。')}<section class="card card-pad" style="max-width:620px;text-align:center;margin:50px auto"><div class="ring" style="--progress:${percent}%;margin:0 auto 19px"><div class="ring-inner"><strong>${percent}%</strong><small>本轮正确率</small></div></div><h2 style="font-size:22px">完成得很好</h2><p class="muted small">${quizSession.length} 题中答对 ${quizHits} 题。${quizSession.length - quizHits} 题答错并已加入错题本。</p><div class="button-row" style="justify-content:center;margin-top:18px"><button class="btn btn-primary" data-action="start-quiz" type="button">再测一轮</button><button class="btn btn-secondary" data-go="mistakes" type="button">查看错题</button></div></section>`;
    quizSession = null;
    return;
  }
  const question = quizSession[quizIndex];
  viewRoot.innerHTML = `${pageHeading('quiz', 'MIXED REVIEW', '答题后立即查看反馈，完成 10 题后查看自动评分。')}
    <section class="card question-card" style="max-width:760px;margin:0 auto"><div class="section-title-row"><span class="question-counter">第 ${quizIndex + 1} / ${quizSession.length} 题</span>${levelTag(question.level)}</div><div class="progress-line"><span style="width:${(quizIndex / quizSession.length) * 100}%"></span></div><h2 class="question-prompt">${escapeHTML(question.question)}</h2>${renderChoiceButtons(question.choices, quizAnswered, question.answerIndex)}${quizAnswered ? `<div class="question-feedback">${quizAnswered.correct ? '回答正确！' : `正确答案：${escapeHTML(question.choices[question.answerIndex])}`} <span class="muted">${escapeHTML(question.explanation)}</span></div><button class="btn btn-primary" data-action="quiz-next" type="button">${quizIndex + 1 === quizSession.length ? '查看测试结果' : '下一题'} →</button>` : ''}</section>`;
}

function renderReviewQuestion() {
  const item = reviewQuestion;
  viewRoot.innerHTML = `${pageHeading('mistakes', 'REVIEW A MISTAKE', '再做一次这道错题。答对后会从错题本移除。')}<section class="card question-card" style="max-width:720px;margin:0 auto"><span class="question-counter">错题复习 · ${escapeHTML(item.level || '')}</span><h2 class="question-prompt">${escapeHTML(item.prompt)}</h2>${renderChoiceButtons(item.options || [item.correctAnswer], item.reviewAnswer, item.options?.indexOf(item.correctAnswer) ?? 0)}${item.reviewAnswer ? `<div class="question-feedback">${item.reviewAnswer.correct ? '答对了，已从错题本移除。' : `正确答案：${escapeHTML(item.correctAnswer)}`}</div><div class="button-row"><button class="btn btn-primary" data-action="review-done" type="button">返回错题本</button>${!item.reviewAnswer.correct ? '<button class="btn btn-secondary" data-action="review-retry" type="button">再试一次</button>' : ''}</div>` : ''}</section>`;
}

function renderMistakes() {
  const mistakes = state.mistakes;
  viewRoot.innerHTML = `${pageHeading('mistakes', 'REVIEW & REPEAT', '答错的内容会自动记录；掌握后可以从错题本移除。')}
    <div class="page-heading"><div><span class="tag peach">${mistakes.length} 道待复习</span></div><button class="btn btn-secondary" data-action="clear-mistakes" type="button" ${mistakes.length ? '' : 'disabled'}>清空错题本</button></div>
    ${mistakes.length ? `<div class="example-list">${mistakes.map((item) => `<article class="card mistake-card"><span class="mistake-type">↻</span><div class="mistake-copy"><strong>${escapeHTML(item.prompt)}</strong><small><span class="zh">正确答案：</span>${escapeHTML(item.correctAnswer)} · ${item.count} 次答错 · ${escapeHTML(labels[item.module] || item.module)} ${levelTag(item.level)}</small></div><div class="mistake-actions"><button class="btn btn-secondary" data-review="${escapeHTML(item.id)}" type="button">重做</button><button class="btn btn-soft" data-resolve="${escapeHTML(item.id)}" type="button">已掌握</button></div></article>`).join('')}</div>` : `<div class="card empty-state"><strong>错题本目前是空的</strong>练习中答错的内容会自动出现在这里。</div>`}`;
}

function renderProgress() {
  const today = todayStats();
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setDate(date.getDate() - (6 - index));
    const key = todayKey(date);
    return { label: new Intl.DateTimeFormat('zh-CN', { weekday: 'short' }).format(date), count: state.daily[key]?.correct || 0, today: index === 6 };
  });
  const max = Math.max(5, ...week.map((day) => day.count));
  const levelRows = ['N5', 'N4', 'N3', 'N2', 'N1'].map((level) => {
    const items = vocabulary.filter((word) => word.level === level);
    const mastered = items.filter((word) => state.masteredWordIds.includes(word.id)).length;
    const percent = items.length ? Math.round((mastered / items.length) * 100) : 0;
    const stats = state.levelStats?.[level] || { answered: 0, correct: 0 };
    return `<div class="level-row"><strong>${level}</strong><div class="level-track"><span style="width:${percent}%"></span></div><span class="muted">词 ${mastered}/${items.length} · 题 ${stats.answered ? `${accuracyPercent(stats.correct, stats.answered)}%` : '—'}</span></div>`;
  }).join('');
  const modules = ['kana','vocab','flashcards','kanji','conjugation','grammar','reading','listening','quiz'].map((module) => {
    const stats = state.moduleStats[module] || { answered: 0, correct: 0 };
    return `<div class="flash-count"><span>${labels[module] || module}</span><strong>${stats.answered ? `${accuracyPercent(stats.correct, stats.answered)}% · ${stats.answered} 题` : '尚无记录'}</strong></div>`;
  }).join('');
  viewRoot.innerHTML = `${pageHeading('progress', 'YOUR LEARNING JOURNEY', '查看学习频率、正确率与各等级词汇掌握情况。')}
    <div class="progress-grid"><section class="card card-pad"><div class="section-title-row"><div><h2>学习概览</h2><p>所有统计都保存在当前浏览器。</p></div><span class="tag mint">本地记录</span></div><div class="progress-summary"><div class="progress-mini"><strong>${state.totalAnswered}</strong><small>累计答题</small></div><div class="progress-mini"><strong>${accuracyPercent(state.totalCorrect, state.totalAnswered)}%</strong><small>累计正确率</small></div><div class="progress-mini"><strong>${state.streakDays}</strong><small>连续学习天数</small></div></div><div class="section-title-row" style="margin-top:24px"><div><h2>最近七天</h2><p>每日答对题数</p></div></div><div class="week-chart">${week.map((day) => `<div class="week-day ${day.today ? 'today' : ''}"><div class="week-bar" style="height:${Math.max(4, Math.round((day.count / max) * 66))}px" title="${day.count} 题"></div><span>${day.label}</span></div>`).join('')}</div></section>
    <section class="card card-pad"><div class="section-title-row"><div><h2>等级词汇掌握</h2><p>用记忆卡片标记“我记住了”来更新。</p></div></div>${levelRows}<div class="section-title-row" style="margin-top:24px"><div><h2>模块正确率</h2><p>练习次数与答题表现</p></div></div>${modules}</section></div>
    <section class="card card-pad" style="margin-top:14px"><div class="section-title-row"><div><h2>今日学习</h2><p>今日正确 ${today.correct} 题 · 今日练习 ${today.answered} 题</p></div><button class="btn btn-secondary" data-go="home" type="button">返回首页</button></div><div class="progress-line"><span style="width:${Math.min(100, Math.round((today.correct / state.dailyGoal) * 100))}%"></span></div><p class="muted small zh" style="margin:9px 0 0">每日目标：${state.dailyGoal} 道正确练习</p></section>`;
}

function newKanaQuestion() {
  const pool = kana[activeKana].filter((item) => item.char.trim());
  const item = pool[Math.floor(Math.random() * pool.length)];
  const choices = shuffle([item.romaji, ...shuffle(pool.filter((entry) => entry.id !== item.id)).slice(0, 3).map((entry) => entry.romaji)]);
  kanaQuestion = { item, choices, answerIndex: choices.indexOf(item.romaji), answered: null };
  renderKanaQuestion();
}

function renderKanaQuestion() {
  if (!kanaQuestion) return renderKana();
  const { item, choices, answerIndex, answered } = kanaQuestion;
  const fake = answered ? { selectedIndex: answered.selectedIndex, correct: answered.correct } : null;
  viewRoot.innerHTML = `${pageHeading('kana', 'KANA QUICK CHECK', '选择你认为正确的罗马音；系统会记录答题结果。')}<section class="card question-card" style="max-width:620px;margin:0 auto;text-align:center"><span class="question-counter">${activeKana === 'hiragana' ? '平假名' : '片假名'} · 随机认读</span><div class="kana-focus" style="margin:20px auto;width:210px"><div class="jp" style="font-size:76px">${item.char}</div></div>${renderChoiceButtons(choices, fake, answerIndex)}${answered ? `<div class="question-feedback">${answered.correct ? '回答正确！' : `正确读音是 ${item.romaji}`} </div><div class="button-row" style="justify-content:center"><button class="btn btn-primary" data-action="kana-next" type="button">再练一个 →</button><button class="btn btn-secondary" data-action="kana-back" type="button">返回假名表</button></div>` : ''}</section>`;
}

function startReview(item) {
  reviewQuestion = { ...item, options: item.options || [item.correctAnswer], reviewAnswer: null };
  currentPage = 'mistakes';
  renderQuiz();
}

function showAddWordModal() {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-modal-backdrop><form class="modal" id="addWordForm"><div class="modal-header"><h2>添加个人生词</h2><button class="modal-close" data-action="close-modal" type="button" aria-label="关闭">×</button></div><div class="form-grid"><div class="form-field"><label for="wordKanji">汉字（可选）</label><input class="input" name="kanji" id="wordKanji" placeholder="例：猫" /></div><div class="form-field"><label for="wordReading">假名 *</label><input class="input jp" name="reading" id="wordReading" placeholder="例：ねこ" required /></div><div class="form-field"><label for="wordMeaning">中文释义 *</label><input class="input" name="meaning" id="wordMeaning" placeholder="例：猫" required /></div><div class="form-field"><label for="wordExample">日语例句（可选）</label><input class="input jp" name="example" id="wordExample" placeholder="例：猫が好きです。" /></div><div class="form-field"><label for="wordTranslation">例句翻译（可选）</label><input class="input" name="translation" id="wordTranslation" placeholder="例：我喜欢猫。" /></div></div><div class="modal-actions"><button class="btn btn-secondary" data-action="close-modal" type="button">取消</button><button class="btn btn-primary" type="submit">保存生词</button></div></form></div>`;
  document.querySelector('#wordReading').focus();
}

function answerExercise(type, selectedIndex) {
  if (type === 'reading' && readingAnswered !== null) return;
  if (type === 'listening' && listeningAnswered !== null) return;
  const isReading = type === 'reading';
  const collection = isReading ? readingItems() : listeningItems();
  const item = collection[isReading ? readingIndex % collection.length : listeningIndex % collection.length];
  const correct = scoreAnswer(selectedIndex, item.answer);
  const question = { ...item, id: item.id, question: item.question, selectedIndex };
  record(type, correct, question);
  const answer = { correct, selectedIndex };
  if (isReading) readingAnswered = answer;
  else listeningAnswered = answer;
  renderPage(type);
}

function handleClick(event) {
  const target = event.target.closest('button, [data-kana]');
  if (!target) return;
  if (target.dataset.page) return setPage(target.dataset.page);
  if (target.dataset.go) return setPage(target.dataset.go);
  if (target.dataset.vocabPage !== undefined) {
    vocabPage = Math.max(0, Number(target.dataset.vocabPage) || 0);
    return renderVocab();
  }
  if (target.dataset.kana) {
    const item = kana[activeKana].find((entry) => entry.char === target.dataset.kana);
    if (item) { selectedKana = item; renderKana(); }
    return;
  }
  if (target.dataset.kanaScript) {
    activeKana = target.dataset.kanaScript;
    selectedKana = kana[activeKana].find((item) => item.char.trim());
    kanaQuestion = null;
    return renderKana();
  }
  if (target.dataset.level) {
    activeLevel = target.dataset.level;
    vocabPage = 0;
    exampleRelationFilter = 'all';
    persist();
    flashDeck = [];
    quizSession = null;
    quizAnswered = null;
    readingIndex = 0; readingAnswered = null;
    listeningIndex = 0; listeningAnswered = null;
    kanjiQuestion = null;
    conjugationDeck = []; conjugationIndex = 0; conjugationAnswered = null;
    return renderPage(currentPage);
  }
  if (target.dataset.choice !== undefined) {
    const selectedIndex = Number(target.dataset.choice);
    if (currentPage === 'reading') return answerExercise('reading', selectedIndex);
    if (currentPage === 'listening') return answerExercise('listening', selectedIndex);
    if (currentPage === 'kanji' && kanjiQuestion && !kanjiQuestion.answered) {
      const correct = scoreAnswer(selectedIndex, kanjiQuestion.answerIndex);
      record('kanji', correct, { ...kanjiQuestion, question: `汉字「${kanjiQuestion.character}」的常见含义是？`, selectedIndex });
      kanjiQuestion.answered = { correct, selectedIndex };
      return renderKanji();
    }
    if (currentPage === 'conjugation' && !conjugationAnswered) {
      const item = conjugationDeck[conjugationIndex % conjugationDeck.length];
      const choices = item.choices;
      const answerIndex = choices.indexOf(item.answer);
      const correct = scoreAnswer(selectedIndex, answerIndex);
      record('conjugation', correct, { id: item.id, level: item.level, question: `「${item.lemma}」的${item.form}是哪一个？`, choices, answerIndex, selectedIndex });
      conjugationAnswered = { correct, selectedIndex };
      return renderConjugation();
    }
    if (reviewQuestion) {
      const correctIndex = reviewQuestion.options.indexOf(reviewQuestion.correctAnswer);
      const correct = scoreAnswer(selectedIndex, correctIndex);
      Object.assign(state, recordAnswer(state, { module: 'mistakes', correct, level: reviewQuestion.level || '' }));
      if (correct) Object.assign(state, resolveMistake(state, reviewQuestion.id));
      else {
        const original = state.mistakes.find((item) => item.id === reviewQuestion.id);
        if (original) { original.count += 1; original.lastWrongDate = todayKey(); }
      }
      reviewQuestion.reviewAnswer = { correct, selectedIndex };
      persist();
      return renderReviewQuestion();
    }
    if (currentPage === 'kana' && kanaQuestion && !kanaQuestion.answered) {
      const correct = scoreAnswer(selectedIndex, kanaQuestion.answerIndex);
      const q = { id: kanaQuestion.item.id, level: 'N5', question: `「${kanaQuestion.item.char}」的读音是？`, choices: kanaQuestion.choices, answerIndex: kanaQuestion.answerIndex, selectedIndex };
      record('kana', correct, q);
      kanaQuestion.answered = { correct, selectedIndex };
      return renderKanaQuestion();
    }
    if (currentPage === 'quiz' && quizSession && !quizAnswered) {
      const question = quizSession[quizIndex];
      const correct = scoreAnswer(selectedIndex, question.answerIndex);
      if (correct) quizHits += 1;
      record(question.module, correct, { ...question, selectedIndex });
      quizAnswered = { correct, selectedIndex };
      return renderQuiz();
    }
  }
  if (target.dataset.action) {
    const action = target.dataset.action;
    if (action === 'kana-quiz') return newKanaQuestion();
    if (action === 'random-kana') { const pool = kana[activeKana].filter((item) => item.char.trim()); selectedKana = pool[Math.floor(Math.random() * pool.length)]; return renderKana(); }
    if (action === 'speak-kana') return speakJapanese(selectedKana.char);
    if (action === 'kanji-quiz') return makeKanjiQuestion();
    if (action === 'kanji-next') return makeKanjiQuestion();
    if (action === 'kanji-back') { kanjiQuestion = null; return renderKanji(); }
    if (action === 'conjugation-next') { conjugationIndex += 1; conjugationAnswered = null; return renderConjugation(); }
    if (action === 'start-quiz') return beginQuiz();
    if (action === 'quiz-next') { quizIndex += 1; quizAnswered = null; return renderQuiz(); }
    if (action === 'kana-next') return newKanaQuestion();
    if (action === 'kana-back') { kanaQuestion = null; return renderKana(); }
    if (action === 'flip-card') { flashRevealed = true; return renderFlashcards(); }
    if (action === 'speak-word') return playWord(flashDeck[flashIndex % flashDeck.length]);
    if (action === 'flash-known' || action === 'flash-again') {
      const word = flashDeck[flashIndex % flashDeck.length];
      const correct = action === 'flash-known';
      record('flashcards', correct, { id: word.id, level: word.level, prompt: `记忆单词：${word.kanji || word.reading}`, correctAnswer: `${word.reading} — ${word.meaning}` });
      if (correct) {
        Object.assign(state, markWordMastered(state, word.id));
        Object.assign(state, resolveMistake(state, `flashcards:${word.id}`));
      }
      flashIndex += 1; flashRevealed = false; persist(); return renderFlashcards();
    }
    if (action === 'next-card' || action === 'shuffle-flash') { if (action === 'shuffle-flash') resetFlashDeck(); else { flashIndex += 1; flashRevealed = false; } return renderFlashcards(); }
    if (action === 'add-personal') return showAddWordModal();
    if (action === 'close-modal') { modalRoot.innerHTML = ''; return; }
    if (action === 'next-reading') { readingIndex = (readingIndex + 1) % Math.max(1, readingItems().length); readingAnswered = null; return renderReading(); }
    if (action === 'next-listening') { listeningIndex = (listeningIndex + 1) % Math.max(1, listeningItems().length); listeningAnswered = null; listeningTranscriptVisible = false; listeningTranslationVisible = false; return renderListening(); }
    if (action === 'play-listening' || action === 'slow-listening') {
      const item = listeningItems()[listeningIndex % listeningItems().length];
      const rate = action === 'play-listening' ? 1 : 0.85;
      if (item.audio) return playRecording(item.audio, item.transcript, rate);
      return speakJapanese(item.transcript, action === 'play-listening' ? state.voiceRate : 0.85);
    }
    if (action === 'show-transcript') { listeningTranscriptVisible = !listeningTranscriptVisible; return renderListening(); }
    if (action === 'show-listening-translation') { listeningTranslationVisible = !listeningTranslationVisible; return renderListening(); }
    if (action === 'toggle-furigana') { readingFuriganaVisible = !readingFuriganaVisible; return renderReading(); }
    if (action === 'toggle-translation') { readingTranslationVisible = !readingTranslationVisible; return renderReading(); }
    if (action === 'refresh-voices') { showVoiceSettings(); toast(`${speechVoices().length} 个日语系统声音可用。`); return; }
    if (action === 'preview-voice') return speakJapanese('こんにちは。日本語の勉強を始めましょう。');
    if (action === 'clear-mistakes') { if (confirm('确定清空错题本吗？')) { state.mistakes = []; persist(); renderMistakes(); } return; }
    if (action === 'review-done') { reviewQuestion = null; return renderMistakes(); }
    if (action === 'review-retry') { reviewQuestion.reviewAnswer = null; return renderReviewQuestion(); }
  }
  if (target.dataset.addWord) {
    const word = vocabulary.find((item) => item.id === target.dataset.addWord);
    if (word && !state.personalWords.some((item) => item.reading === word.reading)) {
      Object.assign(state, addPersonalWord(state, { ...word, id: `personal-${word.id}` })); persist(); toast(`已添加「${word.kanji}」到个人生词本。`);
    } else toast('这个词已经在个人生词本里了。');
    if (currentPage === 'vocab') renderVocab();
    return;
  }
  if (target.dataset.removeWord) {
    Object.assign(state, removePersonalWord(state, target.dataset.removeWord)); persist(); return renderPersonal();
  }
  if (target.dataset.review) {
    const item = state.mistakes.find((entry) => entry.id === target.dataset.review);
    if (item) { startReview({ ...item, options: item.options?.length ? item.options : [item.correctAnswer] }); }
    return;
  }
  if (target.dataset.resolve) { Object.assign(state, resolveMistake(state, target.dataset.resolve)); persist(); return renderMistakes(); }
  if (target.dataset.speak) return speakJapanese(target.dataset.speak);
  if (target.dataset.audio) return playRecording(target.dataset.audio, target.dataset.audioText || '');
  if (target.dataset.speakSlow) return speakJapanese(target.dataset.speakSlow, 0.85);
  if (target.dataset.audioSlow) return playRecording(target.dataset.audioSlow, target.dataset.audioText || '', 0.85);
  if (target.dataset.wordPlay) {
    const word = allWords().find((item) => item.id === target.dataset.wordPlay);
    if (word) return playWord(word);
  }
}

function handleSubmit(event) {
  if (event.target.id !== 'addWordForm') return;
  event.preventDefault();
  const form = new FormData(event.target);
  try {
    Object.assign(state, addPersonalWord(state, Object.fromEntries(form.entries())));
    persist(); modalRoot.innerHTML = ''; toast('已保存到个人生词本。'); setPage('personal');
  } catch (error) { toast(error.message); }
}

function handleInput(event) {
  if (event.target.id === 'exampleSearch') {
    exampleQuery = event.target.value;
    renderExamples();
    const search = document.querySelector('#exampleSearch');
    search?.focus(); search?.setSelectionRange(exampleQuery.length, exampleQuery.length);
    return;
  }
  if (event.target.id === 'kanjiSearch') {
    kanjiQuery = event.target.value;
    renderKanji();
    const search = document.querySelector('#kanjiSearch');
    search?.focus(); search?.setSelectionRange(kanjiQuery.length, kanjiQuery.length);
    return;
  }
  if (event.target.id !== 'vocabSearch') return;
  const cursor = event.target.selectionStart;
  const value = event.target.value;
  vocabPage = 0;
  renderVocab(value);
  const search = document.querySelector('#vocabSearch');
  search.focus(); search.setSelectionRange(cursor, cursor);
}

function handleChange(event) {
  if (event.target.id === 'levelFilter' || event.target.id === 'globalLevel') {
    activeLevel = event.target.value;
    vocabPage = 0;
    exampleRelationFilter = 'all';
    persist(); flashDeck = []; quizSession = null; quizAnswered = null;
    readingIndex = 0; readingAnswered = null; listeningIndex = 0; listeningAnswered = null;
    kanjiQuestion = null; conjugationDeck = []; conjugationIndex = 0; conjugationAnswered = null;
    return currentPage === 'vocab' ? renderVocab() : renderPage(currentPage);
  }
  if (event.target.id === 'exampleRelationFilter') { exampleRelationFilter = event.target.value; return renderExamples(); }
  if (event.target.id === 'humanAudioOnly') { humanAudioOnly = event.target.checked; vocabPage = 0; return renderVocab(); }
  if (event.target.id === 'voiceChoice') { state.voiceURI = event.target.value; persist(); speakJapanese('こんにちは'); return; }
}

renderNav();
persist();
document.querySelector('#dateLabel').textContent = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' }).format(new Date());
primaryNav.addEventListener('click', handleClick);
libraryNav.addEventListener('click', handleClick);
viewRoot.addEventListener('click', handleClick);
viewRoot.addEventListener('input', handleInput);
viewRoot.addEventListener('change', handleChange);
modalRoot.addEventListener('click', (event) => { if (event.target.matches('[data-modal-backdrop]')) modalRoot.innerHTML = ''; handleClick(event); });
modalRoot.addEventListener('submit', handleSubmit);
document.querySelector('#themeToggle').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; persist(); });
document.querySelector('#immersionToggle').addEventListener('click', () => { state.immersion = !state.immersion; persist(); toast(state.immersion ? '日语沉浸模式已开启。' : '中文辅助已显示。'); });
document.querySelector('#globalLevel').addEventListener('change', handleChange);
document.querySelector('#voiceSettings').addEventListener('click', showVoiceSettings);
modalRoot.addEventListener('input', (event) => {
  if (event.target.id === 'voiceRate') {
    state.voiceRate = Number(event.target.value);
    const label = document.querySelector('#voiceRateValue');
    if (label) label.textContent = `${state.voiceRate.toFixed(2)}×`;
    persist();
  }
});
window.addEventListener('hashchange', () => setPage(window.location.hash.slice(1), false));
const initialPage = window.location.hash.slice(1);
setPage(labels[initialPage] ? initialPage : 'home', Boolean(initialPage));
