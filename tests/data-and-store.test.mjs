import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function createFakeLocalStorage() {
  const map = new Map();
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(String(k), String(v)); },
    removeItem(k) { map.delete(k); },
    _dump() { return Object.fromEntries(map.entries()); }
  };
}

function loadAppModules() {
  const localStorage = createFakeLocalStorage();
  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    Object,
    Array,
    Set,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Promise,
    parseInt,
    setTimeout,
    clearTimeout,
    localStorage,
    GrammarApp: {}
  };
  sandbox.window = sandbox;
  sandbox.GrammarApp.telegram = {
    canUseCloudStorage: () => false,
    getInitData: () => ''
  };
  const ctx = vm.createContext(sandbox);

  for (const rel of ['js/data.js', 'js/store.js', 'js/screens/speaking.js']) {
    const code = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  return { app: sandbox.GrammarApp, storage: localStorage };
}

test('data.js integrity: 6 levels, unique IDs, 45/45 quiz coverage, writing & speaking prompts', () => {
  const { app } = loadAppModules();
  const d = app.data;
  assert.deepEqual(Array.from(d.LEVELS.map((l) => l.id)), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
  assert.equal(d.RULES.length, 45);
  assert.equal(new Set(d.RULES.map((r) => r.id)).size, 45);
  assert.equal(d.QUIZ_QUESTIONS.length, 46);
  assert.equal(new Set(d.QUIZ_QUESTIONS.map((q) => q.id)).size, 46);

  const ruleIds = new Set(d.RULES.map((r) => r.id));
  for (const q of d.QUIZ_QUESTIONS) {
    assert.ok(ruleIds.has(q.ruleId), `Invalid quiz ruleId: ${q.ruleId}`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
  }
  assert.equal(new Set(d.QUIZ_QUESTIONS.map((q) => q.ruleId)).size, 45);

  assert.equal(d.WRITING_PROMPTS.length, 12);
  assert.equal(d.SPEAKING_PROMPTS.length, 12);
  for (const lvl of d.LEVELS) {
    assert.equal(d.getWritingPromptsByLevel(lvl.id).length, 2);
    assert.equal(d.getSpeakingPromptsByLevel(lvl.id).length, 2);
    assert.ok(d.getSpeakingPromptsByLevel(lvl.id).every((p) => p.prepSec >= 10 && p.speakSec >= 30 && p.sampleOpener));
  }
});

test('store.js handles chunked notes (>1800 chars), speaking history, caps, and stale chunk cleanup', async () => {
  const { app, storage } = loadAppModules();
  const initRes = await app.store.init();
  assert.equal(initRes.ok, true);

  // Save a large note (forces >= 3 chunks of 1800 chars)
  const bigNote = 'Ingliz tili misoli. '.repeat(210); // ~4200 chars
  const saveBig = await app.store.saveNote('a1-to-be', bigNote);
  assert.equal(saveBig.ok, true);
  const metaBig = JSON.parse(storage.getItem('en_grammar_v1_notes__meta'));
  assert.ok(metaBig.count >= 3, `Expected >= 3 chunks, got ${metaBig.count}`);

  // Shrink note to verify stale chunks are removed
  await app.store.saveNote('a1-to-be', 'Qisqa eslatma');
  const metaSmall = JSON.parse(storage.getItem('en_grammar_v1_notes__meta'));
  assert.equal(metaSmall.count, 1);
  assert.equal(storage.getItem('en_grammar_v1_notes__1'), null);
  assert.equal(storage.getItem('en_grammar_v1_notes__2'), null);

  // Oversized note rejected (>5000 chars)
  const tooLong = await app.store.saveNote('a1-to-be', 'x'.repeat(5001));
  assert.equal(tooLong.ok, false);

  // Speaking history cap at 20
  for (let i = 0; i < 24; i += 1) {
    const r = await app.store.saveSpeakingAttempt({
      id: `sp-test-${i}`,
      level: 'B1',
      promptTitle: `Topic ${i}`,
      transcript: `This is speaking attempt number ${i} about learning English.`,
      durationSec: 30,
      source: 'local'
    });
    assert.equal(r.ok, true);
  }
  assert.equal(app.store.getSpeakingHistory().length, 20);
  assert.equal(app.store.getSpeakingHistory()[0].id, 'sp-test-23');
});

test('store.js export (JSON v3 + TXT) and validated import round-trip & rejection cases', async () => {
  const { app } = loadAppModules();
  await app.store.init();
  await app.store.toggleLearned('a1-to-be');
  await app.store.toggleBookmark('b2-participle-clauses');
  await app.store.saveNote('a1-to-be', 'am/is/are — harakatsiz gapda');
  await app.store.saveWritingDraft({
    level: 'B1',
    promptTitle: 'Online learning',
    text: 'I think online learning is very flexible.',
    source: 'local'
  });
  await app.store.saveSpeakingAttempt({
    level: 'A2',
    promptTitle: 'Last weekend',
    transcript: 'Last weekend I went to Samarkand with my family.',
    durationSec: 20,
    source: 'local'
  });

  const exported = app.store.buildExportData();
  assert.equal(exported.app, 'GRAMMA');
  assert.equal(exported.version, 3);
  assert.equal(exported.learnedIds.length, 1);
  assert.equal(exported.speakingHistory.length, 1);

  const exportTxt = app.store.buildExportText(app.data);
  assert.match(exportTxt, /GRAMMA — Zaxira nusxa/);
  assert.match(exportTxt, /\[A1\] Verb "To Be"/);
  assert.match(exportTxt, /SHAXSIY ESLATMALAR/);
  assert.match(exportTxt, /YOZISH QORALAMALARI/);
  assert.match(exportTxt, /NUTQ MASHQLARI/);

  // Reject bad imports
  assert.equal((await app.store.importBackupData('')).ok, false);
  assert.equal((await app.store.importBackupData('{bad json')).ok, false);
  assert.equal((await app.store.importBackupData({ app: 'OTHER', learnedIds: [] })).ok, false);
  assert.equal((await app.store.importBackupData({ app: 'GRAMMA' })).ok, false);

  // Restore into a fresh store instance
  const { app: app2 } = loadAppModules();
  await app2.store.init();
  const res = await app2.store.importBackupData(JSON.stringify(exported));
  assert.equal(res.ok, true);
  assert.equal(res.summary.learned, 1);
  assert.equal(res.summary.bookmarks, 1);
  assert.equal(res.summary.notes, 1);
  assert.equal(res.summary.drafts, 1);
  assert.equal(res.summary.speaking, 1);
  assert.equal(app2.store.isLearned('a1-to-be'), true);
  assert.equal(app2.store.getSpeakingHistory()[0].wpm, 27);

  // Legacy v2 backup (without speakingHistory) imports cleanly
  const v2 = { ...exported, version: 2 };
  delete v2.speakingHistory;
  const resV2 = await app2.store.importBackupData(v2);
  assert.equal(resV2.ok, true);
  assert.equal(resV2.summary.speaking, 0);
});

test('speakingUtils.analyzeSpeakingLocally handles traps, fillers, WPM, and duration-only fallback', () => {
  const { app } = loadAppModules();
  const su = app.speakingUtils;

  assert.equal(su.formatTime(0), '00:00');
  assert.equal(su.formatTime(75), '01:15');

  const emptyFb = su.analyzeSpeakingLocally('', { level: 'A1', targetWords: 45 }, 25);
  assert.equal(emptyFb.scores.grammar, 0);
  assert.match(emptyFb.uzSummary, /00:25/);

  const fb = su.analyzeSpeakingLocally(
    'um i am agree that informations is more better however uh we should listen music',
    { level: 'B1', targetWords: 20 },
    10
  );
  assert.ok(fb.fillers.some((f) => f.label === 'um'));
  assert.ok(fb.fillers.some((f) => f.label === 'uh'));
  assert.match(fb.grammar, /I agree/);
  assert.match(fb.grammar, /information/);
  assert.match(fb.grammar, /better/);
  assert.ok(fb.wpm > 0);
  assert.match(fb.rewrite, /^Um I agree/);
});
