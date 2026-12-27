(function (global) {
  'use strict';

  const App = (global.GrammarApp = global.GrammarApp || {});
  const PREFIX = 'en_grammar_v1_';
  const PROGRESS_KEY = PREFIX + 'progress';
  const NOTES_KEY = PREFIX + 'notes';
  const DRAFTS_KEY = PREFIX + 'drafts';
  const SPEAKING_KEY = PREFIX + 'speaking';
  const CHUNK_SIZE = 1800; // Safe margin under Telegram CloudStorage 4096-char limit
  const MAX_DRAFTS = 20;
  const MAX_SPEAKING = 20;

  function todayKey(offsetDays) {
    const d = new Date();
    if (typeof offsetDays === 'number' && offsetDays !== 0) {
      d.setDate(d.getDate() + offsetDays);
    }
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  const defaultStreak = function () {
    return {
      current: 0,
      best: 0,
      lastStudyDate: '',
      dailyGoal: 3,
      todayDate: todayKey(0),
      todayCount: 0,
      history: {}
    };
  };

  const defaultState = function () {
    return {
      learnedIds: [],
      bookmarkIds: [],
      bestQuiz: {
        general: null,
        byLevel: {}
      },
      lastQuiz: null,
      mistakes: {}, // { [questionId]: { questionId, ruleId, level, count, lastAt } }
      streak: defaultStreak(),
      notes: {},
      writingDrafts: [], // [{ id, level, promptId, promptTitle, text, wordCount, feedback, source, createdAt }]
      speakingHistory: [] // [{ id, level, promptId, promptTitle, transcript, durationSec, wordCount, wpm, feedback, source, createdAt }]
    };
  };

  let state = defaultState();
  let initialized = false;
  let storageMode = 'local';

  function localGet(key) {
    try {
      return global.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function localSet(key, value) {
    global.localStorage.setItem(key, value);
  }

  function localRemove(key) {
    try {
      global.localStorage.removeItem(key);
    } catch (e) {
      // Ignore cleanup errors
    }
  }

  async function rawGet(key) {
    if (App.telegram && App.telegram.canUseCloudStorage()) {
      try {
        const val = await App.telegram.cloudGetItem(key);
        storageMode = 'cloud';
        return val;
      } catch (e) {
        storageMode = 'local';
        return localGet(key);
      }
    }
    storageMode = 'local';
    return localGet(key);
  }

  async function rawSet(key, value) {
    if (App.telegram && App.telegram.canUseCloudStorage()) {
      try {
        await App.telegram.cloudSetItem(key, value);
        storageMode = 'cloud';
        try {
          localSet(key, value);
        } catch (localErr) {
          // Non-fatal mirror failure
        }
        return;
      } catch (e) {
        storageMode = 'local';
      }
    }
    localSet(key, value);
  }

  async function rawRemove(key) {
    if (App.telegram && App.telegram.canUseCloudStorage()) {
      await App.telegram.cloudRemoveItem(key);
    }
    localRemove(key);
  }

  function splitIntoChunks(str) {
    if (!str || str.length === 0) return [''];
    const chunks = [];
    for (let i = 0; i < str.length; i += CHUNK_SIZE) {
      chunks.push(str.slice(i, i + CHUNK_SIZE));
    }
    return chunks;
  }

  async function saveChunkedJson(baseKey, dataObj) {
    const serialized = JSON.stringify(dataObj);
    const chunks = splitIntoChunks(serialized);

    let prevCount = 0;
    try {
      const prevMetaRaw = await rawGet(baseKey + '__meta');
      if (prevMetaRaw) {
        const prevMeta = JSON.parse(prevMetaRaw);
        if (prevMeta && typeof prevMeta.count === 'number') {
          prevCount = prevMeta.count;
        }
      }
    } catch (e) {
      prevCount = 0;
    }

    for (let i = 0; i < chunks.length; i += 1) {
      await rawSet(baseKey + '__' + i, chunks[i]);
    }
    await rawSet(baseKey + '__meta', JSON.stringify({ count: chunks.length }));

    for (let j = chunks.length; j < prevCount; j += 1) {
      await rawRemove(baseKey + '__' + j);
    }
  }

  async function loadChunkedJson(baseKey) {
    const metaRaw = await rawGet(baseKey + '__meta');
    if (!metaRaw) return null;

    let meta;
    try {
      meta = JSON.parse(metaRaw);
    } catch (e) {
      return null;
    }

    if (!meta || typeof meta.count !== 'number' || meta.count < 1 || meta.count > 200) {
      return null;
    }

    const parts = [];
    for (let i = 0; i < meta.count; i += 1) {
      const part = await rawGet(baseKey + '__' + i);
      if (part === null) {
        return null;
      }
      parts.push(part);
    }

    try {
      return JSON.parse(parts.join(''));
    } catch (e) {
      return null;
    }
  }

  function sanitizeMistakes(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(raw).forEach(function (qid) {
      const item = raw[qid];
      if (item && typeof item === 'object' && typeof qid === 'string' && qid.length > 0) {
        out[qid] = {
          questionId: qid,
          ruleId: typeof item.ruleId === 'string' ? item.ruleId : '',
          level: typeof item.level === 'string' ? item.level : '',
          count: typeof item.count === 'number' && item.count > 0 ? item.count : 1,
          lastAt: typeof item.lastAt === 'string' ? item.lastAt : ''
        };
      }
    });
    return out;
  }

  function sanitizeStreak(raw) {
    const clean = defaultStreak();
    if (!raw || typeof raw !== 'object') return clean;
    if (typeof raw.current === 'number' && raw.current >= 0) clean.current = raw.current;
    if (typeof raw.best === 'number' && raw.best >= 0) clean.best = raw.best;
    if (typeof raw.lastStudyDate === 'string') clean.lastStudyDate = raw.lastStudyDate;
    if (typeof raw.dailyGoal === 'number' && raw.dailyGoal >= 1 && raw.dailyGoal <= 20) {
      clean.dailyGoal = Math.round(raw.dailyGoal);
    }
    if (typeof raw.todayDate === 'string') clean.todayDate = raw.todayDate;
    if (typeof raw.todayCount === 'number' && raw.todayCount >= 0) clean.todayCount = raw.todayCount;
    if (raw.history && typeof raw.history === 'object') {
      clean.history = {};
      Object.keys(raw.history)
        .sort()
        .slice(-30)
        .forEach(function (k) {
          if (typeof raw.history[k] === 'number' && raw.history[k] >= 0) {
            clean.history[k] = raw.history[k];
          }
        });
    }
    return clean;
  }

  function sanitizeQuizRecord(rec) {
    if (!rec || typeof rec !== 'object') return null;
    const score = typeof rec.score === 'number' && Number.isFinite(rec.score) && rec.score >= 0 ? Math.round(rec.score) : null;
    const total = typeof rec.total === 'number' && Number.isFinite(rec.total) && rec.total >= 0 ? Math.round(rec.total) : null;
    const percent = typeof rec.percent === 'number' && Number.isFinite(rec.percent)
      ? Math.max(0, Math.min(100, Math.round(rec.percent)))
      : (total > 0 && score !== null ? Math.round((score / total) * 100) : null);
    if (score === null || total === null || percent === null) return null;
    return {
      scope: typeof rec.scope === 'string' ? rec.scope.slice(0, 32) : 'ALL',
      score: score,
      total: total,
      percent: percent,
      date: typeof rec.date === 'string' ? rec.date.slice(0, 40) : ''
    };
  }

  function sanitizeDrafts(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(function (d) {
        return d && typeof d === 'object' && typeof d.id === 'string' && typeof d.text === 'string';
      })
      .map(function (d) {
        return {
          id: d.id.slice(0, 64),
          level: typeof d.level === 'string' ? d.level.slice(0, 8) : 'B1',
          promptId: typeof d.promptId === 'string' ? d.promptId.slice(0, 64) : '',
          promptTitle: typeof d.promptTitle === 'string' ? d.promptTitle.slice(0, 160) : 'Erkin mavzu',
          text: d.text.slice(0, 4000),
          wordCount: typeof d.wordCount === 'number' && Number.isFinite(d.wordCount) && d.wordCount >= 0
            ? Math.round(d.wordCount)
            : d.text.trim().split(/\s+/).filter(Boolean).length,
          feedback: d.feedback && typeof d.feedback === 'object' ? d.feedback : null,
          source: d.source === 'ai' ? 'ai' : 'local',
          createdAt: typeof d.createdAt === 'string' ? d.createdAt.slice(0, 40) : ''
        };
      })
      .slice(0, MAX_DRAFTS);
  }

  function sanitizeSpeaking(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(function (s) {
        return s && typeof s === 'object' && typeof s.id === 'string';
      })
      .map(function (s) {
        const transcript = typeof s.transcript === 'string' ? s.transcript.slice(0, 3500) : '';
        const durationSec = typeof s.durationSec === 'number' && Number.isFinite(s.durationSec) && s.durationSec >= 0
          ? Math.min(600, Math.round(s.durationSec))
          : 0;
        const wordCount = typeof s.wordCount === 'number' && Number.isFinite(s.wordCount) && s.wordCount >= 0
          ? Math.round(s.wordCount)
          : transcript.trim().split(/\s+/).filter(Boolean).length;
        const wpm = typeof s.wpm === 'number' && Number.isFinite(s.wpm) && s.wpm >= 0
          ? Math.round(s.wpm)
          : (durationSec > 0 ? Math.round((wordCount / durationSec) * 60) : 0);
        return {
          id: s.id.slice(0, 64),
          level: typeof s.level === 'string' ? s.level.slice(0, 8) : 'B1',
          promptId: typeof s.promptId === 'string' ? s.promptId.slice(0, 64) : '',
          promptTitle: typeof s.promptTitle === 'string' ? s.promptTitle.slice(0, 160) : 'Erkin nutq',
          transcript: transcript,
          durationSec: durationSec,
          wordCount: wordCount,
          wpm: wpm,
          feedback: s.feedback && typeof s.feedback === 'object' ? s.feedback : null,
          source: s.source === 'ai' ? 'ai' : 'local',
          createdAt: typeof s.createdAt === 'string' ? s.createdAt.slice(0, 40) : ''
        };
      })
      .slice(0, MAX_SPEAKING);
  }

  function sanitizeProgress(raw) {
    const clean = defaultState();
    if (!raw || typeof raw !== 'object') return clean;

    if (Array.isArray(raw.learnedIds)) {
      clean.learnedIds = Array.from(
        new Set(raw.learnedIds.filter(function (id) { return typeof id === 'string' && id.length > 0 && id.length <= 100; }))
      );
    }
    if (Array.isArray(raw.bookmarkIds)) {
      clean.bookmarkIds = Array.from(
        new Set(raw.bookmarkIds.filter(function (id) { return typeof id === 'string' && id.length > 0 && id.length <= 100; }))
      );
    }
    if (raw.bestQuiz && typeof raw.bestQuiz === 'object') {
      clean.bestQuiz.general = sanitizeQuizRecord(raw.bestQuiz.general);
      if (raw.bestQuiz.byLevel && typeof raw.bestQuiz.byLevel === 'object') {
        Object.keys(raw.bestQuiz.byLevel).forEach(function (lvl) {
          const valid = sanitizeQuizRecord(raw.bestQuiz.byLevel[lvl]);
          if (valid && typeof lvl === 'string' && lvl.length <= 16) {
            clean.bestQuiz.byLevel[lvl] = valid;
          }
        });
      }
    }
    clean.lastQuiz = sanitizeQuizRecord(raw.lastQuiz);
    clean.mistakes = sanitizeMistakes(raw.mistakes);
    clean.streak = sanitizeStreak(raw.streak);
    return clean;
  }

  function sanitizeNotes(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(raw).forEach(function (k) {
      if (typeof k === 'string' && k.length > 0 && k.length <= 100 && typeof raw[k] === 'string' && raw[k].trim().length > 0) {
        out[k] = raw[k].slice(0, 5000);
      }
    });
    return out;
  }

  function refreshStreakWindow() {
    const today = todayKey(0);
    const yesterday = todayKey(-1);
    const s = state.streak;
    if (s.todayDate !== today) {
      s.todayDate = today;
      s.todayCount = s.history[today] || 0;
    }
    if (s.lastStudyDate && s.lastStudyDate !== today && s.lastStudyDate !== yesterday) {
      s.current = 0;
    }
  }

  function bumpStreakLocal(amount) {
    refreshStreakWindow();
    const today = todayKey(0);
    const yesterday = todayKey(-1);
    const inc = typeof amount === 'number' && amount > 0 ? amount : 1;
    const s = state.streak;

    if (s.lastStudyDate === today) {
      // Same day: keep current streak
    } else if (s.lastStudyDate === yesterday) {
      s.current = (s.current || 0) + 1;
    } else {
      s.current = 1;
    }
    s.lastStudyDate = today;
    s.todayDate = today;
    s.todayCount = (s.todayCount || 0) + inc;
    s.history[today] = s.todayCount;
    if (s.current > (s.best || 0)) {
      s.best = s.current;
    }

    // Keep only recent 30 days to stay compact inside CloudStorage
    const keys = Object.keys(s.history).sort();
    while (keys.length > 30) {
      delete s.history[keys.shift()];
    }
  }

  async function init() {
    if (initialized) return { ok: true, mode: storageMode };
    try {
      const loadedProgress = await loadChunkedJson(PROGRESS_KEY);
      const loadedNotes = await loadChunkedJson(NOTES_KEY);
      const loadedDrafts = await loadChunkedJson(DRAFTS_KEY);
      const loadedSpeaking = await loadChunkedJson(SPEAKING_KEY);
      const clean = sanitizeProgress(loadedProgress);
      clean.notes = sanitizeNotes(loadedNotes);
      clean.writingDrafts = sanitizeDrafts(loadedDrafts);
      clean.speakingHistory = sanitizeSpeaking(loadedSpeaking);
      state = clean;
      refreshStreakWindow();
      initialized = true;
      return { ok: true, mode: storageMode };
    } catch (e) {
      state = defaultState();
      initialized = true;
      return {
        ok: false,
        mode: storageMode,
        error: 'Saqlangan maʼlumotlarni o‘qib bo‘lmadi. Yangi sessiya ochildi.'
      };
    }
  }

  async function persistProgress() {
    try {
      await saveChunkedJson(PROGRESS_KEY, {
        learnedIds: state.learnedIds,
        bookmarkIds: state.bookmarkIds,
        bestQuiz: state.bestQuiz,
        lastQuiz: state.lastQuiz,
        mistakes: state.mistakes,
        streak: state.streak
      });
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        error: 'Natijani saqlab bo‘lmadi. Brauzer xotirasi cheklangan bo‘lishi mumkin.'
      };
    }
  }

  async function persistNotes() {
    try {
      await saveChunkedJson(NOTES_KEY, state.notes);
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        error: 'Eslatmani saqlab bo‘lmadi. Matn hajmi xotira limitidan oshgan bo‘lishi mumkin.'
      };
    }
  }

  async function persistDrafts() {
    try {
      await saveChunkedJson(DRAFTS_KEY, state.writingDrafts);
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        error: 'Qoralamani saqlab bo‘lmadi. Xotira cheklangan bo‘lishi mumkin.'
      };
    }
  }

  async function persistSpeaking() {
    try {
      await saveChunkedJson(SPEAKING_KEY, state.speakingHistory);
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        error: 'Nutq tarixini saqlab bo‘lmadi. Xotira cheklangan bo‘lishi mumkin.'
      };
    }
  }

  function isLearned(ruleId) {
    return state.learnedIds.indexOf(ruleId) !== -1;
  }

  function isBookmarked(ruleId) {
    return state.bookmarkIds.indexOf(ruleId) !== -1;
  }

  function getLearnedCount() {
    return state.learnedIds.length;
  }

  function getBookmarkCount() {
    return state.bookmarkIds.length;
  }

  function getNote(ruleId) {
    return state.notes[ruleId] || '';
  }

  function getBestQuiz(scopeKey) {
    if (scopeKey === 'ALL') return state.bestQuiz.general;
    return state.bestQuiz.byLevel[scopeKey] || null;
  }

  function getLastQuiz() {
    return state.lastQuiz;
  }

  function getMistakes() {
    return Object.keys(state.mistakes).map(function (k) {
      return state.mistakes[k];
    });
  }

  function getMistakeCount() {
    return Object.keys(state.mistakes).length;
  }

  function getMistakeCountForRule(ruleId) {
    let total = 0;
    Object.keys(state.mistakes).forEach(function (k) {
      if (state.mistakes[k].ruleId === ruleId) {
        total += state.mistakes[k].count || 1;
      }
    });
    return total;
  }

  function getStreak() {
    refreshStreakWindow();
    const s = state.streak;
    return {
      current: s.current,
      best: s.best,
      dailyGoal: s.dailyGoal,
      todayCount: s.todayCount,
      goalDone: s.todayCount >= s.dailyGoal,
      lastStudyDate: s.lastStudyDate,
      history: Object.assign({}, s.history)
    };
  }

  function getNotesCount() {
    return Object.keys(state.notes).length;
  }

  function getWritingDrafts() {
    return state.writingDrafts.slice();
  }

  function getSpeakingHistory() {
    return state.speakingHistory.slice();
  }

  async function toggleLearned(ruleId) {
    const prevIds = state.learnedIds.slice();
    const prevStreak = JSON.parse(JSON.stringify(state.streak));
    const idx = state.learnedIds.indexOf(ruleId);
    let nowLearned = false;
    if (idx === -1) {
      state.learnedIds.push(ruleId);
      nowLearned = true;
      bumpStreakLocal(1);
    } else {
      state.learnedIds.splice(idx, 1);
      nowLearned = false;
    }
    const res = await persistProgress();
    if (!res.ok) {
      state.learnedIds = prevIds;
      state.streak = prevStreak;
      return { ok: false, learned: !nowLearned, error: res.error };
    }
    return { ok: true, learned: nowLearned, streak: getStreak() };
  }

  async function toggleBookmark(ruleId) {
    const prev = state.bookmarkIds.slice();
    const idx = state.bookmarkIds.indexOf(ruleId);
    let nowSaved = false;
    if (idx === -1) {
      state.bookmarkIds.push(ruleId);
      nowSaved = true;
    } else {
      state.bookmarkIds.splice(idx, 1);
      nowSaved = false;
    }
    const res = await persistProgress();
    if (!res.ok) {
      state.bookmarkIds = prev;
      return { ok: false, bookmarked: !nowSaved, error: res.error };
    }
    return { ok: true, bookmarked: nowSaved };
  }

  async function saveNote(ruleId, text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) {
      return { ok: false, error: 'Bo‘sh eslatmani saqlab bo‘lmaydi. Avval biror matn yozing.' };
    }
    if (trimmed.length > 5000) {
      return { ok: false, error: 'Eslatma juda uzun (maksimum 5000 belgi). Matnni biroz qisqartiring.' };
    }
    const prev = Object.assign({}, state.notes);
    state.notes[ruleId] = trimmed;
    const res = await persistNotes();
    if (!res.ok) {
      state.notes = prev;
      return { ok: false, error: res.error };
    }
    return { ok: true, text: trimmed };
  }

  async function deleteNote(ruleId) {
    if (!state.notes[ruleId]) {
      return { ok: true };
    }
    const prev = Object.assign({}, state.notes);
    delete state.notes[ruleId];
    const res = await persistNotes();
    if (!res.ok) {
      state.notes = prev;
      return { ok: false, error: res.error };
    }
    return { ok: true };
  }

  async function recordMistake(question) {
    if (!question || !question.id) return { ok: false };
    const prev = JSON.parse(JSON.stringify(state.mistakes));
    const existing = state.mistakes[question.id];
    state.mistakes[question.id] = {
      questionId: question.id,
      ruleId: question.ruleId || '',
      level: question.level || '',
      count: existing ? (existing.count || 1) + 1 : 1,
      lastAt: new Date().toISOString()
    };
    const res = await persistProgress();
    if (!res.ok) {
      state.mistakes = prev;
      return { ok: false, error: res.error };
    }
    return { ok: true, count: getMistakeCount() };
  }

  async function resolveMistake(questionId) {
    if (!state.mistakes[questionId]) return { ok: true, count: getMistakeCount() };
    const prev = JSON.parse(JSON.stringify(state.mistakes));
    delete state.mistakes[questionId];
    const res = await persistProgress();
    if (!res.ok) {
      state.mistakes = prev;
      return { ok: false, error: res.error };
    }
    return { ok: true, count: getMistakeCount() };
  }

  async function saveQuizResult(scopeKey, score, total) {
    const prevBest = JSON.parse(JSON.stringify(state.bestQuiz));
    const prevLast = state.lastQuiz;
    const prevStreak = JSON.parse(JSON.stringify(state.streak));
    const percent = total > 0 ? Math.round((score / total) * 100) : 0;
    const record = {
      scope: scopeKey,
      score: score,
      total: total,
      percent: percent,
      date: new Date().toISOString()
    };

    state.lastQuiz = record;
    if (scopeKey === 'ALL') {
      if (!state.bestQuiz.general || percent >= state.bestQuiz.general.percent) {
        state.bestQuiz.general = record;
      }
    } else if (scopeKey !== 'MISTAKES') {
      const existing = state.bestQuiz.byLevel[scopeKey];
      if (!existing || percent >= existing.percent) {
        state.bestQuiz.byLevel[scopeKey] = record;
      }
    }

    if (total > 0) {
      bumpStreakLocal(1);
    }

    const res = await persistProgress();
    if (!res.ok) {
      state.bestQuiz = prevBest;
      state.lastQuiz = prevLast;
      state.streak = prevStreak;
      return { ok: false, error: res.error };
    }
    return { ok: true, record: record, streak: getStreak() };
  }

  async function setDailyGoal(goal) {
    const num = Math.max(1, Math.min(15, Math.round(Number(goal) || 3)));
    const prev = state.streak.dailyGoal;
    state.streak.dailyGoal = num;
    const res = await persistProgress();
    if (!res.ok) {
      state.streak.dailyGoal = prev;
      return { ok: false, error: res.error };
    }
    return { ok: true, streak: getStreak() };
  }

  async function saveWritingDraft(draftInput) {
    const text = String((draftInput && draftInput.text) || '').trim();
    if (!text) {
      return { ok: false, error: 'Bo‘sh matnni saqlab bo‘lmaydi.' };
    }
    const prev = state.writingDrafts.slice();
    const record = {
      id: draftInput.id || 'w-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      level: draftInput.level || 'B1',
      promptId: draftInput.promptId || '',
      promptTitle: draftInput.promptTitle || 'Erkin mavzu',
      text: text.slice(0, 4000),
      wordCount: draftInput.wordCount || text.split(/\s+/).filter(Boolean).length,
      feedback: draftInput.feedback || null,
      source: draftInput.source || 'local',
      createdAt: new Date().toISOString()
    };

    state.writingDrafts = [record].concat(
      state.writingDrafts.filter(function (d) { return d.id !== record.id; })
    ).slice(0, MAX_DRAFTS);

    const draftRes = await persistDrafts();
    if (!draftRes.ok) {
      state.writingDrafts = prev;
      return { ok: false, error: draftRes.error };
    }

    bumpStreakLocal(1);
    await persistProgress();
    return { ok: true, draft: record, streak: getStreak() };
  }

  async function deleteWritingDraft(draftId) {
    const prev = state.writingDrafts.slice();
    state.writingDrafts = state.writingDrafts.filter(function (d) { return d.id !== draftId; });
    const res = await persistDrafts();
    if (!res.ok) {
      state.writingDrafts = prev;
      return { ok: false, error: res.error };
    }
    return { ok: true };
  }

  async function saveSpeakingAttempt(input) {
    const transcript = String((input && input.transcript) || '').trim();
    const durationSec = Math.max(0, Math.min(600, Math.round(Number(input && input.durationSec) || 0)));
    if (!transcript && durationSec < 1) {
      return { ok: false, error: 'Avval gapiring yoki matn (transkript) kiriting.' };
    }
    const wordCount = transcript ? transcript.split(/\s+/).filter(Boolean).length : 0;
    const wpm = durationSec > 0 && wordCount > 0 ? Math.round((wordCount / durationSec) * 60) : 0;
    const prev = state.speakingHistory.slice();
    const record = {
      id: (input && input.id) || 'sp-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      level: (input && input.level) || 'B1',
      promptId: (input && input.promptId) || '',
      promptTitle: (input && input.promptTitle) || 'Erkin nutq',
      transcript: transcript.slice(0, 3500),
      durationSec: durationSec,
      wordCount: wordCount,
      wpm: wpm,
      feedback: (input && input.feedback) || null,
      source: input && input.source === 'ai' ? 'ai' : 'local',
      createdAt: new Date().toISOString()
    };

    state.speakingHistory = [record].concat(
      state.speakingHistory.filter(function (s) { return s.id !== record.id; })
    ).slice(0, MAX_SPEAKING);

    const spRes = await persistSpeaking();
    if (!spRes.ok) {
      state.speakingHistory = prev;
      return { ok: false, error: spRes.error };
    }

    bumpStreakLocal(1);
    await persistProgress();
    return { ok: true, attempt: record, streak: getStreak() };
  }

  async function deleteSpeakingAttempt(attemptId) {
    const prev = state.speakingHistory.slice();
    state.speakingHistory = state.speakingHistory.filter(function (s) { return s.id !== attemptId; });
    const res = await persistSpeaking();
    if (!res.ok) {
      state.speakingHistory = prev;
      return { ok: false, error: res.error };
    }
    return { ok: true };
  }

  // Backup payload helper (JSON v3 — includes progress, notes, writingDrafts, speakingHistory)
  function buildExportData() {
    return {
      app: 'GRAMMA',
      version: 3,
      exportedAt: new Date().toISOString(),
      learnedIds: state.learnedIds.slice(),
      bookmarkIds: state.bookmarkIds.slice(),
      bestQuiz: JSON.parse(JSON.stringify(state.bestQuiz)),
      lastQuiz: state.lastQuiz ? JSON.parse(JSON.stringify(state.lastQuiz)) : null,
      mistakes: JSON.parse(JSON.stringify(state.mistakes)),
      streak: getStreak(),
      notes: Object.assign({}, state.notes),
      writingDrafts: state.writingDrafts.slice(),
      speakingHistory: state.speakingHistory.slice()
    };
  }

  function buildExportText(dataApi) {
    const rules = (dataApi && Array.isArray(dataApi.RULES)) ? dataApi.RULES : [];
    const ruleMap = {};
    rules.forEach(function (r) { ruleMap[r.id] = r; });

    function labelForRule(id) {
      const r = ruleMap[id];
      return r ? '[' + r.level + '] ' + r.title : id;
    }

    const lines = [];
    const exp = buildExportData();
    lines.push('GRAMMA — Zaxira nusxa (Export)');
    lines.push('Sana: ' + exp.exportedAt.slice(0, 19).replace('T', ' ') + ' UTC');
    lines.push('Xotira rejimi: ' + (storageMode === 'cloud' ? 'Telegram CloudStorage' : 'localStorage'));
    lines.push('----------------------------------------');
    lines.push('STATISTIKA:');
    lines.push('• O‘rganilgan qoidalar: ' + exp.learnedIds.length + (rules.length ? ' / ' + rules.length : ''));
    lines.push('• Saqlangan qoidalar: ' + exp.bookmarkIds.length);
    lines.push('• Shaxsiy eslatmalar: ' + Object.keys(exp.notes).length);
    lines.push('• Yozish qoralamalari: ' + exp.writingDrafts.length);
    lines.push('• Nutq mashqlari: ' + exp.speakingHistory.length);
    lines.push('• Xatolar banki: ' + Object.keys(exp.mistakes).length);
    lines.push('• Streak: ' + exp.streak.current + ' kun (rekord: ' + exp.streak.best + ', kunlik maqsad: ' + exp.streak.dailyGoal + ')');
    if (exp.bestQuiz && exp.bestQuiz.general) {
      lines.push('• Umumiy test rekordi: ' + exp.bestQuiz.general.score + '/' + exp.bestQuiz.general.total + ' (' + exp.bestQuiz.general.percent + '%)');
    }

    if (exp.learnedIds.length > 0) {
      lines.push('');
      lines.push('O‘RGANILGAN QOIDALAR (' + exp.learnedIds.length + '):');
      exp.learnedIds.forEach(function (id) {
        lines.push('- ' + labelForRule(id));
      });
    }

    if (exp.bookmarkIds.length > 0) {
      lines.push('');
      lines.push('SAQLANGAN QOIDALAR (' + exp.bookmarkIds.length + '):');
      exp.bookmarkIds.forEach(function (id) {
        lines.push('- ' + labelForRule(id));
      });
    }

    const noteKeys = Object.keys(exp.notes);
    if (noteKeys.length > 0) {
      lines.push('');
      lines.push('SHAXSIY ESLATMALAR (' + noteKeys.length + '):');
      noteKeys.forEach(function (id) {
        lines.push('* ' + labelForRule(id));
        lines.push('  ' + exp.notes[id].replace(/\n/g, '\n  '));
      });
    }

    if (exp.writingDrafts.length > 0) {
      lines.push('');
      lines.push('YOZISH QORALAMALARI (' + exp.writingDrafts.length + '):');
      exp.writingDrafts.forEach(function (d, i) {
        lines.push((i + 1) + '. [' + d.level + '] ' + d.promptTitle + ' (' + d.wordCount + ' so‘z, ' + d.source + ')');
        lines.push('   ' + d.text.replace(/\n/g, '\n   '));
        if (d.feedback && d.feedback.uzSummary) {
          lines.push('   Xulosa: ' + d.feedback.uzSummary);
        }
      });
    }

    if (exp.speakingHistory.length > 0) {
      lines.push('');
      lines.push('NUTQ MASHQLARI (' + exp.speakingHistory.length + '):');
      exp.speakingHistory.forEach(function (s, i) {
        lines.push((i + 1) + '. [' + s.level + '] ' + s.promptTitle + ' (' + s.durationSec + 's, ' + s.wordCount + ' so‘z, ' + s.wpm + ' WPM)');
        if (s.transcript) {
          lines.push('   ' + s.transcript.replace(/\n/g, '\n   '));
        }
        if (s.feedback && s.feedback.uzSummary) {
          lines.push('   Xulosa: ' + s.feedback.uzSummary);
        }
      });
    }

    return lines.join('\n');
  }

  async function importBackupData(rawInput) {
    let parsed = rawInput;
    if (typeof rawInput === 'string') {
      const trimmed = rawInput.trim();
      if (!trimmed) {
        return { ok: false, error: 'Zaxira JSON matni bo‘sh.' };
      }
      if (trimmed.length > 250000) {
        return { ok: false, error: 'Zaxira fayli juda katta (maksimum 250 KB).' };
      }
      try {
        parsed = JSON.parse(trimmed);
      } catch (e) {
        return { ok: false, error: 'JSON formati noto‘g‘ri. To‘liq GRAMMA zaxira matnini kiriting.' };
      }
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Zaxira maʼlumoti JSON obyekt bo‘lishi kerak.' };
    }
    if (parsed.app && parsed.app !== 'GRAMMA') {
      return { ok: false, error: 'Bu fayl GRAMMA zaxira nusxasi emas.' };
    }
    const hasKnownField =
      Array.isArray(parsed.learnedIds) ||
      Array.isArray(parsed.bookmarkIds) ||
      (parsed.notes && typeof parsed.notes === 'object') ||
      Array.isArray(parsed.writingDrafts) ||
      Array.isArray(parsed.speakingHistory);
    if (!hasKnownField) {
      return { ok: false, error: 'Zaxira faylida tanish GRAMMA maʼlumotlari topilmadi.' };
    }

    const prevState = JSON.parse(JSON.stringify(state));
    const nextState = sanitizeProgress(parsed);
    nextState.notes = sanitizeNotes(parsed.notes);
    nextState.writingDrafts = sanitizeDrafts(parsed.writingDrafts);
    nextState.speakingHistory = sanitizeSpeaking(parsed.speakingHistory);

    state = nextState;
    refreshStreakWindow();

    const r1 = await persistProgress();
    const r2 = await persistNotes();
    const r3 = await persistDrafts();
    const r4 = await persistSpeaking();

    if (!r1.ok || !r2.ok || !r3.ok || !r4.ok) {
      state = prevState;
      return { ok: false, error: 'Zaxirani xotiraga yozib bo‘lmadi. Avvalgi holat saqlandi.' };
    }

    return {
      ok: true,
      summary: {
        learned: state.learnedIds.length,
        bookmarks: state.bookmarkIds.length,
        notes: Object.keys(state.notes).length,
        drafts: state.writingDrafts.length,
        speaking: state.speakingHistory.length
      }
    };
  }

  App.store = {
    init: init,
    isLearned: isLearned,
    isBookmarked: isBookmarked,
    getLearnedCount: getLearnedCount,
    getBookmarkCount: getBookmarkCount,
    getNote: getNote,
    getNotesCount: getNotesCount,
    getBestQuiz: getBestQuiz,
    getLastQuiz: getLastQuiz,
    getMistakes: getMistakes,
    getMistakeCount: getMistakeCount,
    getMistakeCountForRule: getMistakeCountForRule,
    getStreak: getStreak,
    getWritingDrafts: getWritingDrafts,
    getSpeakingHistory: getSpeakingHistory,
    toggleLearned: toggleLearned,
    toggleBookmark: toggleBookmark,
    saveNote: saveNote,
    deleteNote: deleteNote,
    recordMistake: recordMistake,
    resolveMistake: resolveMistake,
    saveQuizResult: saveQuizResult,
    setDailyGoal: setDailyGoal,
    saveWritingDraft: saveWritingDraft,
    deleteWritingDraft: deleteWritingDraft,
    saveSpeakingAttempt: saveSpeakingAttempt,
    deleteSpeakingAttempt: deleteSpeakingAttempt,
    buildExportData: buildExportData,
    buildExportText: buildExportText,
    importBackupData: importBackupData,
    getStorageMode: function () { return storageMode; }
  };
})(window);
