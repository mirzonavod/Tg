import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { EventEmitter } from 'node:events';

import handler, {
  verifyTelegramInitData,
  validateAiRequest,
  normalizeAiFeedback,
  buildPromptMessages
} from '../api/ai.mjs';

const TEST_BOT_TOKEN = '123456789:TEST_TOKEN_FOR_UNIT_TESTS_ONLY';

function signInitData(fields, botToken = TEST_BOT_TOKEN) {
  const params = new URLSearchParams();
  Object.entries(fields).forEach(([k, v]) => params.set(k, String(v)));
  const pairs = [];
  for (const [k, v] of params.entries()) pairs.push([k, v]);
  pairs.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const checkStr = pairs.map(([k, v]) => `${k}=${v}`).join('\n');
  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const hash = crypto.createHmac('sha256', secretKey).update(checkStr).digest('hex');
  params.set('hash', hash);
  return params.toString();
}

function createMockReq({ method = 'POST', body, headers = {} } = {}) {
  const req = new EventEmitter();
  req.method = method;
  req.headers = { 'content-type': 'application/json', ...headers };
  req.socket = { remoteAddress: '127.0.0.1' };
  if (body !== undefined) {
    req.body = body;
  }
  return req;
}

function createMockRes() {
  const headers = {};
  let endedData = '';
  return {
    statusCode: 200,
    setHeader(k, v) {
      headers[k.toLowerCase()] = v;
    },
    getHeader(k) {
      return headers[k.toLowerCase()];
    },
    end(chunk = '') {
      endedData += String(chunk);
    },
    json() {
      return JSON.parse(endedData || '{}');
    },
    raw() {
      return endedData;
    }
  };
}

test('verifyTelegramInitData accepts valid signature and parses user', () => {
  const nowSec = Math.floor(Date.now() / 1000);
  const userObj = { id: 998877, username: 'ali_uz', first_name: 'Ali' };
  const initData = signInitData({
    auth_date: nowSec,
    query_id: 'AAHdF6IQAAAAAN0XohDhrOrc',
    user: JSON.stringify(userObj)
  });

  const res = verifyTelegramInitData(initData, TEST_BOT_TOKEN, { nowSec });
  assert.equal(res.ok, true);
  assert.equal(res.user.id, 998877);
  assert.equal(res.user.username, 'ali_uz');
});

test('verifyTelegramInitData rejects tampered payload, missing hash, expired and future auth_date', () => {
  const nowSec = Math.floor(Date.now() / 1000);
  const valid = signInitData({ auth_date: nowSec, user: JSON.stringify({ id: 1 }) });
  const tampered = valid.replace('id%22%3A1', 'id%22%3A2');
  assert.equal(verifyTelegramInitData(tampered, TEST_BOT_TOKEN, { nowSec }).code, 'AUTH_SIGNATURE_MISMATCH');

  assert.equal(verifyTelegramInitData('', TEST_BOT_TOKEN, { nowSec }).code, 'AUTH_MISSING');
  assert.equal(verifyTelegramInitData('auth_date=' + nowSec, TEST_BOT_TOKEN, { nowSec }).code, 'AUTH_INVALID');
  assert.equal(verifyTelegramInitData(valid, '', { nowSec }).code, 'CONFIG_MISSING');

  const expired = signInitData({ auth_date: nowSec - 90000 });
  assert.equal(verifyTelegramInitData(expired, TEST_BOT_TOKEN, { nowSec, maxAgeSec: 86400 }).code, 'AUTH_EXPIRED');

  const future = signInitData({ auth_date: nowSec + 3600 });
  assert.equal(verifyTelegramInitData(future, TEST_BOT_TOKEN, { nowSec }).code, 'AUTH_DATE_FUTURE');
});

test('validateAiRequest checks task, level, lengths, and duration boundaries', () => {
  const wOk = validateAiRequest({
    task: 'writing_check',
    level: 'b1',
    prompt: 'Online learning',
    text: 'I think online learning is very useful for students.'
  });
  assert.equal(wOk.ok, true);
  assert.equal(wOk.data.level, 'B1');

  const sOk = validateAiRequest({
    task: 'speaking_check',
    level: 'C1',
    prompt: 'Automation',
    transcript: 'Automation changes how people work across many industries.',
    durationSec: 42.6
  });
  assert.equal(sOk.ok, true);
  assert.equal(sOk.data.durationSec, 43);

  assert.equal(validateAiRequest({ task: 'chat', text: 'hello world test string' }).code, 'INVALID_TASK');
  assert.equal(validateAiRequest({ task: 'writing_check', level: 'D1', text: 'hello world test string' }).code, 'INVALID_LEVEL');
  assert.equal(validateAiRequest({ task: 'writing_check', level: 'A1', text: 'Too short' }).code, 'TEXT_TOO_SHORT');
  assert.equal(validateAiRequest({ task: 'writing_check', level: 'A1', text: 'a'.repeat(3501) }).code, 'TEXT_TOO_LONG');
  assert.equal(validateAiRequest({ task: 'speaking_check', level: 'A1', transcript: 'Valid transcript here.', durationSec: 999 }).code, 'INVALID_DURATION');
});

test('normalizeAiFeedback clamps scores, strips markdown fences, and adds speaking metadata', () => {
  const fenced = '```json\n' + JSON.stringify({
    scores: { grammar: 120, vocab: -5, natural: 84.4, fluency: 77 },
    grammar: 'Good overall.',
    vocab: 'Strong linkers.',
    natural: 'Natural tone.',
    uzSummary: 'Yaxshi natija.',
    rewrite: 'Corrected text.',
    fillers: [{ label: 'um', count: 2 }, { label: '', count: 5 }]
  }) + '\n```';

  const out = normalizeAiFeedback(fenced, 'speaking_check', 'one two three four five six seven eight nine ten', 30);
  assert.equal(out.source, 'ai');
  assert.equal(out.scores.grammar, 100);
  assert.equal(out.scores.vocab, 0);
  assert.equal(out.scores.natural, 84);
  assert.equal(out.scores.fluency, 77);
  assert.equal(out.wpm, 20);
  assert.deepEqual(out.fillers, [{ label: 'um', count: 2 }]);

  assert.throws(() => normalizeAiFeedback('{}', 'writing_check'));
});

test('buildPromptMessages generates Uzbek coaching prompts for both tasks', () => {
  const msgs = buildPromptMessages({
    task: 'speaking_check',
    level: 'B2',
    prompt: 'Remote work',
    content: 'I think remote work helps people save time every day.',
    durationSec: 25
  });
  assert.equal(msgs.length, 2);
  assert.match(msgs[0].content, /Uzbek/);
  assert.match(msgs[1].content, /Speaking duration: 25 seconds/);
});

test('handler enforces method, env config, HMAC auth, and normalizes mocked upstream AI response', async () => {
  const origEnv = { ...process.env };
  const origFetch = global.fetch;

  try {
    // OPTIONS preflight
    const resOpt = createMockRes();
    await handler(createMockReq({ method: 'OPTIONS' }), resOpt);
    assert.equal(resOpt.statusCode, 204);

    // GET rejected
    const resGet = createMockRes();
    await handler(createMockReq({ method: 'GET' }), resGet);
    assert.equal(resGet.statusCode, 405);

    // Missing AI_API_KEY fails closed (503)
    delete process.env.AI_API_KEY;
    delete process.env.TELEGRAM_BOT_TOKEN;
    process.env.NODE_ENV = 'production';
    const resNoKey = createMockRes();
    await handler(createMockReq({
      body: { task: 'writing_check', level: 'B1', text: 'I am agree that English is important.' }
    }), resNoKey);
    assert.equal(resNoKey.statusCode, 503);
    assert.equal(resNoKey.json().code, 'AI_NOT_CONFIGURED');

    // Invalid initData returns 401
    process.env.AI_API_KEY = 'sk-test-fake-key';
    process.env.TELEGRAM_BOT_TOKEN = TEST_BOT_TOKEN;
    const resBadAuth = createMockRes();
    await handler(createMockReq({
      body: { task: 'writing_check', level: 'B1', text: 'I am agree that English is important.', initData: 'hash=0000' }
    }), resBadAuth);
    assert.equal(resBadAuth.statusCode, 401);

    // Valid writing_check succeeds with mocked fetch
    const nowSec = Math.floor(Date.now() / 1000);
    const validInit = signInitData({ auth_date: nowSec, user: JSON.stringify({ id: 555 }) });
    global.fetch = async () => ({
      ok: true,
      async json() {
        return {
          choices: [{
            message: {
              content: JSON.stringify({
                scores: { grammar: 82, vocab: 79, natural: 85 },
                grammar: '"I am agree" emas — "I agree" deng.',
                vocab: 'Bog‘lovchi so‘z qo‘shing.',
                natural: 'Qisqa va aniq.',
                uzSummary: 'Bitta asosiy xato tuzatildi.',
                rewrite: 'I agree that English is important.'
              })
            }
          }]
        };
      }
    });

    const resOk = createMockRes();
    await handler(createMockReq({
      body: {
        task: 'writing_check',
        level: 'B1',
        prompt: 'Importance of English',
        text: 'I am agree that English is important.',
        initData: validInit
      }
    }), resOk);
    assert.equal(resOk.statusCode, 200);
    const bodyOk = resOk.json();
    assert.equal(bodyOk.source, 'ai');
    assert.equal(bodyOk.scores.grammar, 82);
    assert.equal(bodyOk.rewrite, 'I agree that English is important.');

    // Upstream failure maps to 502
    global.fetch = async () => ({ ok: false, status: 500 });
    const resUpErr = createMockRes();
    await handler(createMockReq({
      body: {
        task: 'speaking_check',
        level: 'B2',
        transcript: 'I have been practicing speaking English every single day.',
        durationSec: 20,
        initData: validInit
      }
    }), resUpErr);
    assert.equal(resUpErr.statusCode, 502);
    assert.equal(resUpErr.json().code, 'UPSTREAM_ERROR');
  } finally {
    global.fetch = origFetch;
    Object.keys(process.env).forEach((k) => {
      if (!(k in origEnv)) delete process.env[k];
    });
    Object.assign(process.env, origEnv);
  }
});

test('normalizeAiFeedback strips plain fences and extracts JSON from surrounding text', () => {
  const plainFenced = 'Here is your feedback:\n```\n' + JSON.stringify({
    scores: { grammar: 75, vocab: 80, natural: 78 },
    grammar: 'OK',
    uzSummary: 'Yaxshi.',
    rewrite: 'Good sentence.'
  }) + '\n```\nHope this helps!';

  const out = normalizeAiFeedback(plainFenced, 'writing_check', 'fallback text');
  assert.equal(out.source, 'ai');
  assert.equal(out.scores.grammar, 75);
  assert.equal(out.uzSummary, 'Yaxshi.');
});

test('handler normalizes Gemini base URL, sets safe reasoning_effort, and surfaces upstream diagnostics', async () => {
  const origEnv = { ...process.env };
  const origFetch = global.fetch;

  try {
    process.env.NODE_ENV = 'production';
    process.env.AI_API_KEY = 'fake-gemini-key';
    process.env.TELEGRAM_BOT_TOKEN = TEST_BOT_TOKEN;
    const nowSec = Math.floor(Date.now() / 1000);
    const validInit = signInitData({ auth_date: nowSec, user: JSON.stringify({ id: 777 }) });

    // Gemini 2.5 Flash without /openai suffix
    process.env.AI_API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/';
    process.env.AI_MODEL = 'gemini-2.5-flash';
    let capturedUrl = '';
    let capturedBody = null;
    global.fetch = async (url, init) => {
      capturedUrl = url;
      capturedBody = JSON.parse(init.body);
      return {
        ok: true,
        async json() {
          return { choices: [{ finish_reason: 'length', message: { content: '' } }] };
        }
      };
    };

    const resEmpty = createMockRes();
    await handler(createMockReq({
      body: {
        task: 'writing_check',
        level: 'B1',
        text: 'I am learning English every day with my friends.',
        initData: validInit
      }
    }), resEmpty);
    assert.equal(capturedUrl, 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions');
    assert.equal(capturedBody.max_tokens, 4096);
    assert.equal(capturedBody.reasoning_effort, 'none');
    assert.equal(resEmpty.statusCode, 502);
    assert.equal(resEmpty.json().code, 'UPSTREAM_EMPTY');
    assert.match(resEmpty.json().error, /finish_reason: length/);

    // Gemini 3 model uses reasoning_effort: 'low' and surfaces provider error text
    process.env.AI_MODEL = 'gemini-3.8-flash';
    global.fetch = async (url, init) => {
      capturedBody = JSON.parse(init.body);
      return {
        ok: false,
        status: 404,
        async text() {
          return JSON.stringify({ error: { message: 'Model not found' } });
        }
      };
    };

    const resErr = createMockRes();
    await handler(createMockReq({
      body: {
        task: 'writing_check',
        level: 'B1',
        text: 'I am learning English every day with my friends.',
        initData: validInit
      }
    }), resErr);
    assert.equal(capturedBody.reasoning_effort, 'low');
    assert.equal(resErr.statusCode, 502);
    assert.match(resErr.json().error, /Model not found/);

    // OpenAI endpoint does NOT include reasoning_effort
    process.env.AI_API_BASE_URL = 'https://api.openai.com/v1';
    process.env.AI_MODEL = 'gpt-4o-mini';
    global.fetch = async (url, init) => {
      capturedUrl = url;
      capturedBody = JSON.parse(init.body);
      return { ok: false, status: 401, async text() { return '{}'; } };
    };
    const resOpenAi = createMockRes();
    await handler(createMockReq({
      body: {
        task: 'writing_check',
        level: 'B1',
        text: 'I am learning English every day with my friends.',
        initData: validInit
      }
    }), resOpenAi);
    assert.equal(capturedUrl, 'https://api.openai.com/v1/chat/completions');
    assert.equal('reasoning_effort' in capturedBody, false);
  } finally {
    global.fetch = origFetch;
    Object.keys(process.env).forEach((k) => {
      if (!(k in origEnv)) delete process.env[k];
    });
    Object.assign(process.env, origEnv);
  }
});

test('normalizeAiFeedback strips <think> blocks and handler recovers from 400 json_validate_failed', async () => {
  const withThink = '<think>Analyzing grammar...</think>\n```json\n' + JSON.stringify({
    scores: { grammar: 88, vocab: 82, natural: 84 },
    grammar: "Yaxshi, lekin 'I agree' deng.",
    uzSummary: 'Bitta kichik tuzatish.',
    rewrite: 'I agree with you.'
  }) + '\n```';
  const parsedThink = normalizeAiFeedback(withThink, 'writing_check', 'fallback');
  assert.equal(parsedThink.scores.grammar, 88);

  const origEnv = { ...process.env };
  const origFetch = global.fetch;

  try {
    process.env.NODE_ENV = 'production';
    process.env.AI_API_KEY = 'fake-groq-key';
    process.env.AI_API_BASE_URL = 'https://api.groq.com/openai/v1';
    process.env.AI_MODEL = 'llama-3.1-8b-instant';
    process.env.TELEGRAM_BOT_TOKEN = TEST_BOT_TOKEN;
    const nowSec = Math.floor(Date.now() / 1000);
    const validInit = signInitData({ auth_date: nowSec, user: JSON.stringify({ id: 888 }) });

    // Case 1: salvageable failed_generation returns 200 without retry
    let calls = 0;
    global.fetch = async () => {
      calls += 1;
      return {
        ok: false,
        status: 400,
        async text() {
          return JSON.stringify({
            error: {
              code: 'json_validate_failed',
              message: "Failed to validate JSON. Please adjust your prompt. See 'failed_generation' for more details.",
              failed_generation: withThink
            }
          });
        }
      };
    };

    const resSalvage = createMockRes();
    await handler(createMockReq({
      body: {
        task: 'writing_check',
        level: 'A1',
        text: 'How nice you are need to know about my day.',
        initData: validInit
      }
    }), resSalvage);
    assert.equal(calls, 1);
    assert.equal(resSalvage.statusCode, 200);
    assert.equal(resSalvage.json().source, 'ai');
    assert.equal(resSalvage.json().scores.grammar, 88);

    // Case 2: unparseable failed_generation retries once without response_format
    calls = 0;
    let retryBody = null;
    global.fetch = async (_url, init) => {
      calls += 1;
      if (calls === 1) {
        return {
          ok: false,
          status: 400,
          async text() {
            return JSON.stringify({
              error: {
                code: 'json_validate_failed',
                message: "Failed to validate JSON. Please adjust your prompt. See 'failed_generation' for more details.",
                failed_generation: '{broken json'
              }
            });
          }
        };
      }
      retryBody = JSON.parse(init.body);
      return {
        ok: true,
        async json() {
          return {
            choices: [{
              message: {
                content: '```json\n' + JSON.stringify({
                  scores: { grammar: 62, vocab: 65, natural: 60 },
                  grammar: "Gap tartibini to‘g‘rilang: 'It is nice to know you.'",
                  uzSummary: 'Gap tuzilishi soddalashtirildi.',
                  rewrite: 'It is nice to know you.'
                }) + '\n```'
              }
            }]
          };
        }
      };
    };

    const resRetry = createMockRes();
    await handler(createMockReq({
      body: {
        task: 'writing_check',
        level: 'A1',
        text: 'How nice you are need to know about my day.',
        initData: validInit
      }
    }), resRetry);
    assert.equal(calls, 2);
    assert.equal('response_format' in retryBody, false);
    assert.equal(resRetry.statusCode, 200);
    assert.equal(resRetry.json().source, 'ai');
    assert.equal(resRetry.json().scores.grammar, 62);
  } finally {
    global.fetch = origFetch;
    Object.keys(process.env).forEach((k) => {
      if (!(k in origEnv)) delete process.env[k];
    });
    Object.assign(process.env, origEnv);
  }
});


