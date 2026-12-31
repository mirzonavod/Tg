import crypto from 'node:crypto';

const VALID_TASKS = new Set(['writing_check', 'speaking_check']);
const VALID_LEVELS = new Set(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const DEFAULT_MAX_AGE_SEC = 86400; // 24 hours
const DEFAULT_TIMEOUT_MS = 20000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQ = 12;

// Lightweight in-memory limiter (single-instance best effort; use Vercel KV / Upstash in production)
const rateBuckets = new Map();

function checkRateLimit(key, nowMs = Date.now(), limit = RATE_LIMIT_MAX_REQ) {
  const safeKey = String(key || 'anonymous');
  let entry = rateBuckets.get(safeKey);
  if (!entry || nowMs - entry.windowStart >= RATE_LIMIT_WINDOW_MS) {
    entry = { windowStart: nowMs, count: 0 };
    rateBuckets.set(safeKey, entry);
  }
  entry.count += 1;
  // Occasional cleanup to avoid unbounded memory growth
  if (rateBuckets.size > 500) {
    for (const [k, v] of rateBuckets.entries()) {
      if (nowMs - v.windowStart >= RATE_LIMIT_WINDOW_MS * 2) {
        rateBuckets.delete(k);
      }
    }
  }
  const remaining = Math.max(0, limit - entry.count);
  const resetSec = Math.ceil((entry.windowStart + RATE_LIMIT_WINDOW_MS - nowMs) / 1000);
  return {
    allowed: entry.count <= limit,
    remaining,
    resetSec: Math.max(1, resetSec)
  };
}

/**
 * Verifies Telegram WebApp initData signature using HMAC-SHA256.
 * Spec: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function verifyTelegramInitData(initData, botToken, opts = {}) {
  const maxAgeSec = typeof opts.maxAgeSec === 'number' ? opts.maxAgeSec : DEFAULT_MAX_AGE_SEC;
  const nowSec = typeof opts.nowSec === 'number' ? opts.nowSec : Math.floor(Date.now() / 1000);

  if (typeof botToken !== 'string' || !botToken.trim()) {
    return { ok: false, code: 'CONFIG_MISSING', error: 'TELEGRAM_BOT_TOKEN sozlanmagan.' };
  }
  if (typeof initData !== 'string' || !initData.trim()) {
    return { ok: false, code: 'AUTH_MISSING', error: 'Telegram initData yuborilmagan.' };
  }

  let params;
  try {
    params = new URLSearchParams(initData);
  } catch {
    return { ok: false, code: 'AUTH_INVALID', error: 'initData formati noto‘g‘ri.' };
  }

  const receivedHash = params.get('hash');
  if (!receivedHash || !/^[0-9a-fA-F]{64}$/.test(receivedHash)) {
    return { ok: false, code: 'AUTH_INVALID', error: 'initData hash topilmadi yoki noto‘g‘ri.' };
  }

  params.delete('hash');
  const pairs = [];
  for (const [k, v] of params.entries()) {
    pairs.push([k, v]);
  }
  pairs.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const dataCheckString = pairs.map(([k, v]) => `${k}=${v}`).join('\n');

  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(botToken.trim())
    .digest();

  const expectedHex = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  const aBuf = Buffer.from(expectedHex, 'hex');
  const bBuf = Buffer.from(receivedHash.toLowerCase(), 'hex');
  if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
    return { ok: false, code: 'AUTH_SIGNATURE_MISMATCH', error: 'Telegram imzosi tasdiqlanmadi.' };
  }

  const authDateRaw = params.get('auth_date');
  const authDate = authDateRaw ? Number(authDateRaw) : NaN;
  if (!Number.isFinite(authDate) || authDate <= 0) {
    return { ok: false, code: 'AUTH_DATE_INVALID', error: 'auth_date yaroqsiz.' };
  }
  if (authDate > nowSec + 300) {
    return { ok: false, code: 'AUTH_DATE_FUTURE', error: 'auth_date kelajak vaqtini ko‘rsatmoqda.' };
  }
  if (maxAgeSec > 0 && nowSec - authDate > maxAgeSec) {
    return { ok: false, code: 'AUTH_EXPIRED', error: 'Telegram sessiyasi eskirgan. Mini-ilovani qayta oching.' };
  }

  let user = null;
  const userRaw = params.get('user');
  if (userRaw) {
    try {
      const parsed = JSON.parse(userRaw);
      if (parsed && typeof parsed === 'object' && parsed.id !== undefined) {
        user = {
          id: parsed.id,
          username: typeof parsed.username === 'string' ? parsed.username : '',
          first_name: typeof parsed.first_name === 'string' ? parsed.first_name : ''
        };
      }
    } catch {
      // Ignore optional user JSON parse errors once HMAC is verified
    }
  }

  return { ok: true, user, authDate };
}

/**
 * Validates and normalizes incoming POST body according to API_CONTRACT.md.
 */
export function validateAiRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, code: 'INVALID_BODY', error: 'JSON obyekt yuborilishi kerak.' };
  }

  const task = typeof body.task === 'string' ? body.task.trim() : '';
  if (!VALID_TASKS.has(task)) {
    return {
      ok: false,
      code: 'INVALID_TASK',
      error: 'task faqat "writing_check" yoki "speaking_check" bo‘lishi mumkin.'
    };
  }

  const level = typeof body.level === 'string' ? body.level.trim().toUpperCase() : 'B1';
  if (!VALID_LEVELS.has(level)) {
    return { ok: false, code: 'INVALID_LEVEL', error: 'level A1–C2 oralig‘ida bo‘lishi kerak.' };
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 300) : 'Free topic';
  const rawInput = task === 'speaking_check' ? body.transcript : body.text;
  const content = typeof rawInput === 'string' ? rawInput.trim() : '';

  if (content.length < 12) {
    return {
      ok: false,
      code: 'TEXT_TOO_SHORT',
      error: 'Matn yoki transkript kamida 12 belgidan iborat bo‘lishi kerak.'
    };
  }
  if (content.length > 3500) {
    return {
      ok: false,
      code: 'TEXT_TOO_LONG',
      error: 'Matn juda uzun (maksimum 3500 belgi).'
    };
  }

  let durationSec = 0;
  if (task === 'speaking_check' && body.durationSec !== undefined) {
    const num = Number(body.durationSec);
    if (!Number.isFinite(num) || num < 0 || num > 600) {
      return { ok: false, code: 'INVALID_DURATION', error: 'durationSec 0–600 soniya oralig‘ida bo‘lishi kerak.' };
    }
    durationSec = Math.round(num);
  }

  const initData = typeof body.initData === 'string' ? body.initData : '';

  return {
    ok: true,
    data: {
      task,
      level,
      prompt: prompt || 'Free topic',
      content,
      durationSec,
      initData
    }
  };
}

function clampScore(val, fallback = 70) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function cleanText(val, maxLen = 1200) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

/**
 * Ensures upstream LLM output always matches the exact frontend schema.
 */
export function normalizeAiFeedback(raw, task, fallbackText = '', durationSec = 0) {
  let obj = raw;
  if (typeof raw === 'string') {
    const cleaned = raw
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```\s*$/i, '')
      .trim();
    try {
      obj = JSON.parse(cleaned);
    } catch {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start !== -1 && end > start) {
        obj = JSON.parse(cleaned.slice(start, end + 1));
      } else {
        throw new Error('AI response is not valid JSON');
      }
    }
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    throw new Error('AI response is not a JSON object');
  }

  const grammar = cleanText(obj.grammar, 1400);
  const uzSummary = cleanText(obj.uzSummary, 900);
  if (!grammar || !uzSummary) {
    throw new Error('AI response missing required grammar or uzSummary fields');
  }

  const rawScores = obj.scores && typeof obj.scores === 'object' ? obj.scores : {};
  const scores = {
    grammar: clampScore(rawScores.grammar, 75),
    vocab: clampScore(rawScores.vocab, 75),
    natural: clampScore(rawScores.natural, 75)
  };

  const result = {
    scores,
    grammar,
    vocab: cleanText(obj.vocab, 1200) || 'Lug‘at va bog‘lovchi so‘zlardan foydalanish bo‘yicha qo‘shimcha izoh berilmadi.',
    natural: cleanText(obj.natural, 1200) || 'Gap qurilishi tushunarli va ravon.',
    uzSummary,
    rewrite: cleanText(obj.rewrite, 3800) || cleanText(fallbackText, 3800),
    source: 'ai'
  };

  if (task === 'speaking_check') {
    scores.fluency = clampScore(rawScores.fluency ?? rawScores.natural, 74);
    const wordCount = fallbackText.trim().split(/\s+/).filter(Boolean).length;
    const computedWpm = durationSec > 0 && wordCount > 0 ? Math.round((wordCount / durationSec) * 60) : 0;
    result.wpm = Number.isFinite(Number(obj.wpm)) && Number(obj.wpm) > 0
      ? Math.round(Number(obj.wpm))
      : computedWpm;
    result.fillers = Array.isArray(obj.fillers)
      ? obj.fillers
          .filter((f) => f && typeof f.label === 'string' && f.label.trim().length > 0 && Number(f.count) > 0)
          .slice(0, 8)
          .map((f) => ({ label: f.label.trim().slice(0, 32), count: Math.min(99, Math.round(Number(f.count))) }))
      : [];
  }

  return result;
}

export function buildPromptMessages(reqData) {
  const isSpeaking = reqData.task === 'speaking_check';
  const systemPrompt = isSpeaking
    ? [
        'You are an experienced English speaking coach for Uzbek learners (CEFR A1–C2).',
        'Evaluate the learner\'s spoken transcript strictly and kindly in clear Uzbek (Latin script, using o‘ / g‘).',
        'When quoting short corrected English phrases inside Uzbek feedback, ALWAYS use single quotes (\'...\') — NEVER unescaped double quotes.',
        'Do NOT include markdown fences, comments, or any text outside the JSON object.',
        'Respond with ONLY this exact JSON shape:',
        '{"scores":{"grammar":0,"vocab":0,"natural":0,"fluency":0},"grammar":"Uzbek feedback","vocab":"Uzbek feedback","natural":"Uzbek feedback","uzSummary":"Short Uzbek summary","rewrite":"Natural corrected English","fillers":[{"label":"um","count":1}]}',
        'Scores must be integers from 0 to 100. Use [] for fillers if none were found.'
      ].join(' ')
    : [
        'You are an experienced English writing & grammar coach for Uzbek learners (CEFR A1–C2).',
        'Evaluate the learner\'s English text clearly in Uzbek (Latin script, using o‘ / g‘).',
        'Highlight exact grammar mistakes (especially L1 Uzbek transfer traps), vocabulary/linker upgrades, and naturalness.',
        'When quoting short English phrases inside Uzbek feedback, ALWAYS use single quotes (\'...\') — NEVER unescaped double quotes.',
        'Do NOT include markdown fences, comments, or any text outside the JSON object.',
        'Respond with ONLY this exact JSON shape:',
        '{"scores":{"grammar":0,"vocab":0,"natural":0},"grammar":"Uzbek feedback","vocab":"Uzbek feedback","natural":"Uzbek feedback","uzSummary":"Short Uzbek summary","rewrite":"Natural corrected English"}',
        'Scores must be integers from 0 to 100.'
      ].join(' ');

  const userParts = [
    `CEFR level: ${reqData.level}`,
    `Task topic: ${reqData.prompt}`,
    isSpeaking && reqData.durationSec > 0 ? `Speaking duration: ${reqData.durationSec} seconds` : '',
    isSpeaking ? `Learner transcript:\n${reqData.content}` : `Learner text:\n${reqData.content}`
  ].filter(Boolean);

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userParts.join('\n\n') }
  ];
}

function setCorsHeaders(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || '';
  const origin = req.headers?.origin || '';
  if (allowedOrigin === '*') {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else if (allowedOrigin && origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Telegram-Init-Data');
  res.setHeader('Cache-Control', 'no-store');
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body);
  }
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 32 * 1024) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

/**
 * Vercel Serverless Function entrypoint: POST /api/ai
 * Required env vars:
 *   - AI_API_KEY
 *   - TELEGRAM_BOT_TOKEN
 * Optional env vars:
 *   - AI_API_BASE_URL (default: https://api.openai.com/v1)
 *   - AI_MODEL        (default: gpt-4o-mini)
 *   - ALLOWED_ORIGIN  (exact Mini App origin for CORS, if cross-origin)
 *   - INIT_DATA_MAX_AGE_SEC (default: 86400)
 *   - ALLOW_DEV_BYPASS ('true' ONLY when NODE_ENV !== 'production')
 */
export default async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'Faqat POST so‘rovi qabul qilinadi.', code: 'METHOD_NOT_ALLOWED' });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    if (err && err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { error: 'So‘rov hajmi juda katta (maksimum 32 KB).', code: 'PAYLOAD_TOO_LARGE' });
      return;
    }
    sendJson(res, 400, { error: 'Yaroqsiz JSON format.', code: 'BAD_JSON' });
    return;
  }

  const parsed = validateAiRequest(body);
  if (!parsed.ok) {
    sendJson(res, 400, { error: parsed.error, code: parsed.code });
    return;
  }

  const aiApiKey = (process.env.AI_API_KEY || '').trim();
  const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const allowDevBypass = process.env.NODE_ENV !== 'production' && process.env.ALLOW_DEV_BYPASS === 'true';

  if (!aiApiKey) {
    sendJson(res, 503, {
      error: 'AI_API_KEY server muhitida sozlanmagan.',
      code: 'AI_NOT_CONFIGURED'
    });
    return;
  }

  // Telegram initData verification (fail-closed in production)
  const initData = parsed.data.initData || req.headers?.['x-telegram-init-data'] || '';
  let rateKey =
    (req.headers?.['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  if (!allowDevBypass) {
    const maxAgeSec = Number(process.env.INIT_DATA_MAX_AGE_SEC) || DEFAULT_MAX_AGE_SEC;
    const auth = verifyTelegramInitData(String(initData), botToken, { maxAgeSec });
    if (!auth.ok) {
      const status = auth.code === 'CONFIG_MISSING' ? 503 : 401;
      sendJson(res, status, { error: auth.error, code: auth.code });
      return;
    }
    if (auth.user && auth.user.id !== undefined) {
      rateKey = `tg:${auth.user.id}`;
    }
  }

  const rate = checkRateLimit(rateKey);
  res.setHeader('X-RateLimit-Remaining', String(rate.remaining));
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.resetSec));
    sendJson(res, 429, {
      error: `Juda ko‘p so‘rov yuborildi. ${rate.resetSec} soniyadan keyin urinib ko‘ring.`,
      code: 'RATE_LIMITED'
    });
    return;
  }

  let baseUrl = (process.env.AI_API_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  if (/^https:\/\/generativelanguage\.googleapis\.com\/v1beta$/i.test(baseUrl)) {
    baseUrl = `${baseUrl}/openai`;
  }
  const isGeminiOpenAi = /^https:\/\/generativelanguage\.googleapis\.com\//i.test(baseUrl);
  const model = (process.env.AI_MODEL || 'gpt-4o-mini').trim();
  const timeoutMs = Math.min(25000, Math.max(4000, Number(process.env.AI_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS));

  const requestPayload = {
    model,
    temperature: 0.3,
    max_tokens: 4096,
    response_format: { type: 'json_object' },
    messages: buildPromptMessages(parsed.data)
  };
  if (isGeminiOpenAi) {
    if (/^gemini-2\.5-flash/i.test(model)) {
      requestPayload.reasoning_effort = 'none';
    } else if (/^gemini-(?:2\.5-pro|3)/i.test(model)) {
      requestPayload.reasoning_effort = 'low';
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const callUpstream = (payload) =>
      fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${aiApiKey}`
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

    let upstreamResp = await callUpstream(requestPayload);

    if (!upstreamResp.ok) {
      let detail = '';
      let errJson = null;
      let rawMsg = '';
      try {
        const errText = await upstreamResp.text();
        console.error('[api/ai] upstream error', { status: upstreamResp.status, model, baseUrl, body: errText.slice(0, 400) });
        errJson = JSON.parse(errText);
        rawMsg = errJson?.error?.message || (Array.isArray(errJson) ? errJson[0]?.error?.message : '') || '';
        if (typeof rawMsg === 'string' && rawMsg.trim()) {
          detail = ` ${rawMsg.trim().slice(0, 120)}`;
        }
      } catch {
        // Ignore unparseable upstream error body
      }

      const errCode = String(errJson?.error?.code || '');
      const isJsonFormatError =
        upstreamResp.status === 400 &&
        (errCode === 'json_validate_failed' || /failed to validate json|response_format/i.test(String(rawMsg)));

      if (isJsonFormatError) {
        // 1. Try salvaging failed_generation directly (zero extra latency if JSON is wrapped in fences/text)
        const failedGen = errJson?.error?.failed_generation;
        if (typeof failedGen === 'string' && failedGen.trim()) {
          try {
            const salvaged = normalizeAiFeedback(failedGen, parsed.data.task, parsed.data.content, parsed.data.durationSec);
            clearTimeout(timer);
            sendJson(res, 200, salvaged);
            return;
          } catch {
            // Fall through to retry without strict response_format
          }
        }

        // 2. Retry once without strict response_format so providers like Groq don't fail with HTTP 400
        const retryPayload = { ...requestPayload };
        delete retryPayload.response_format;
        retryPayload.messages = [
          ...requestPayload.messages,
          {
            role: 'system',
            content: 'Output strictly one valid raw JSON object only. No markdown, no extra text, and use single quotes inside Uzbek string values.'
          }
        ];
        console.warn('[api/ai] retrying without response_format after 400 JSON validation error', { model, baseUrl });
        upstreamResp = await callUpstream(retryPayload);

        if (!upstreamResp.ok) {
          let retryDetail = detail;
          try {
            const retryErrText = await upstreamResp.text();
            console.error('[api/ai] retry upstream error', { status: upstreamResp.status, model, baseUrl, body: retryErrText.slice(0, 400) });
            const retryErrJson = JSON.parse(retryErrText);
            const retryMsg = retryErrJson?.error?.message || '';
            if (typeof retryMsg === 'string' && retryMsg.trim()) {
              retryDetail = ` ${retryMsg.trim().slice(0, 120)}`;
            }
          } catch {
            // Ignore unparseable retry error body
          }
          clearTimeout(timer);
          sendJson(res, 502, {
            error: `AI provayder xatolik qaytardi (${upstreamResp.status}).${retryDetail}`,
            code: 'UPSTREAM_ERROR'
          });
          return;
        }
      } else {
        clearTimeout(timer);
        sendJson(res, 502, {
          error: `AI provayder xatolik qaytardi (${upstreamResp.status}).${detail}`,
          code: 'UPSTREAM_ERROR'
        });
        return;
      }
    }

    const upstreamJson = await upstreamResp.json();
    clearTimeout(timer);
    const content = upstreamJson?.choices?.[0]?.message?.content;
    if (!content) {
      const finishReason = upstreamJson?.choices?.[0]?.finish_reason;
      console.error('[api/ai] upstream empty content', { model, finishReason });
      const reasonSuffix = finishReason ? ` (finish_reason: ${finishReason})` : '';
      sendJson(res, 502, { error: `AI javobi bo‘sh qaytdi${reasonSuffix}.`, code: 'UPSTREAM_EMPTY' });
      return;
    }

    const normalized = normalizeAiFeedback(content, parsed.data.task, parsed.data.content, parsed.data.durationSec);
    sendJson(res, 200, normalized);
  } catch (err) {
    clearTimeout(timer);
    if (err && err.name === 'AbortError') {
      sendJson(res, 504, { error: 'AI javobi kechikdi (timeout).', code: 'UPSTREAM_TIMEOUT' });
      return;
    }
    console.error('[api/ai] handler error', { message: err?.message });
    sendJson(res, 502, { error: `AI tahlilini qayta ishlab bo‘lmadi: ${String(err?.message || '').slice(0, 80)}`, code: 'UPSTREAM_INVALID' });
  }
}
