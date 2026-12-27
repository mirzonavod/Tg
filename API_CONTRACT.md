# GRAMMA — `POST /api/ai` Request / Response Shartnomasi

Bu hujjat `js/screens/writing.js`, `js/screens/speaking.js` va Vercel server funksiyasi (`api/ai.mjs`) o‘rtasidagi aniq API shartnomasini belgilaydi.

> **Xavfsizlik qoidasi:** `AI_API_KEY` va `TELEGRAM_BOT_TOKEN` **hech qachon** frontend fayllariga (`index.html`, `js/*`) yozilmaydi. Faqat Vercel Environment Variables ichida saqlanadi.

---

## 1. Endpoint va Sarlavhalar

- **Method:** `POST` (CORS preflight: `OPTIONS`)
- **URL:** `/api/ai` (deploy qilingach `js/data.js` ichida `AI_CONFIG.endpoint = '/api/ai'` qilinadi)
- **Headers:**
  - `Content-Type: application/json`
  - ixtiyoriy: `X-Telegram-Init-Data: <tg.initData>` (body dagi `initData` maydoniga muqobil)
- **Max body hajmi:** `32 KB`

---

## 2. Request Body

### 2.1. Writing Check (`task: "writing_check"`)
```json
{
  "task": "writing_check",
  "level": "B1",
  "prompt": "Online vs classroom learning",
  "text": "Online learning is more better for students who work...",
  "initData": "query_id=...&user=...&auth_date=...&hash=..."
}
```

### 2.2. Speaking Check (`task: "speaking_check"`)
```json
{
  "task": "speaking_check",
  "level": "B2",
  "prompt": "Technology in everyday life",
  "transcript": "Well, on the one hand, smartphones help us...",
  "durationSec": 72,
  "initData": "query_id=...&user=...&auth_date=...&hash=..."
}
```

### Validatsiya qoidalari
| Maydon | Turi | Cheklov |
|---|---|---|
| `task` | `string` | `"writing_check"` yoki `"speaking_check"` |
| `level` | `string` | `"A1"`, `"A2"`, `"B1"`, `"B2"`, `"C1"`, `"C2"` |
| `prompt` | `string` | ixtiyoriy, maks. 300 belgi |
| `text` / `transcript` | `string` | majburiy, **12–3500 belgi** |
| `durationSec` | `number` | faqat speaking uchun ixtiyoriy, **0–600** soniya |
| `initData` | `string` | Telegram WebApp `window.Telegram.WebApp.initData` (HMAC-SHA256 bilan tekshiriladi) |

---

## 3. Response Body (`200 OK`)

Frontend (`writing.js` va `speaking.js`) aynan shu shaklni kutadi:

```json
{
  "scores": {
    "grammar": 78,
    "vocab": 82,
    "natural": 76,
    "fluency": 80
  },
  "grammar": "\"more better\" o‘rniga \"better\" ishlating...",
  "vocab": "Bog‘lovchi so‘zlar yaxshi ishlatilgan: however, although...",
  "natural": "Gaplar o‘rtacha uzunlikda, tabiiy o‘qiladi.",
  "uzSummary": "Qisqa o‘zbekcha xulosa va keyingi qadam.",
  "rewrite": "Online learning is better for students who work...",
  "source": "ai",
  "wpm": 112,
  "fillers": [{ "label": "um", "count": 2 }]
}
```

> Eslatma: `scores.fluency`, `wpm` va `fillers` maydonlari faqat `speaking_check` javobida qaytariladi.

---

## 4. Xatolik kodlari

| HTTP | `code` | Sababi | Frontend harakati |
|---|---|---|---|
| `400` | `BAD_JSON` / `INVALID_*` / `TEXT_TOO_*` | Request noto‘g‘ri | Lokal fallback + banner |
| `401` | `AUTH_MISSING` / `AUTH_INVALID` / `AUTH_SIGNATURE_MISMATCH` / `AUTH_EXPIRED` | Telegram `initData` HMAC noto‘g‘ri yoki eskirgan | Lokal fallback + banner |
| `405` | `METHOD_NOT_ALLOWED` | POST dan boshqa method | — |
| `413` | `PAYLOAD_TOO_LARGE` | Body > 32 KB | Lokal fallback |
| `429` | `RATE_LIMITED` | Minutiga 12 so‘rovdan oshdi | `Retry-After` + lokal fallback |
| `502` | `UPSTREAM_ERROR` / `UPSTREAM_EMPTY` / `UPSTREAM_INVALID` | AI provayder xatosi | Lokal fallback + banner |
| `503` | `AI_NOT_CONFIGURED` / `CONFIG_MISSING` | `AI_API_KEY` yoki `TELEGRAM_BOT_TOKEN` yo‘q | Lokal fallback |
| `504` | `UPSTREAM_TIMEOUT` | AI javobi timeout dan oshdi | Lokal fallback |

---

## 5. Vercel Environment Variables

| O‘zgaruvchi | Majburiy | Standart | Izoh |
|---|---|---|---|
| `AI_API_KEY` | Ha | — | OpenAI / Groq / OpenRouter / Gemini (OpenAI-compat) kaliti |
| `TELEGRAM_BOT_TOKEN` | Ha | — | `@BotFather` tokeni (`initData` HMAC tekshiruvi uchun) |
| `AI_API_BASE_URL` | Yo‘q | `https://api.openai.com/v1` | Boshqa provayder uchun (masalan Groq: `https://api.groq.com/openai/v1`) |
| `AI_MODEL` | Yo‘q | `gpt-4o-mini` | Model nomi |
| `ALLOWED_ORIGIN` | Yo‘q | bo‘sh (same-origin) | Agar mini-app boshqa domenda tursa |
| `INIT_DATA_MAX_AGE_SEC` | Yo‘q | `86400` | `initData` amal qilish muddati (soniya) |
| `AI_TIMEOUT_MS` | Yo‘q | `12000` | 4000–25000 ms oralig‘ida |
| `ALLOW_DEV_BYPASS` | Yo‘q | `false` | Faqat lokal dev (`NODE_ENV !== 'production'`) da ruxsat |

---

## 6. Telegram `initData` HMAC tekshiruvi (qisqa)
1. `initData` query satridan `hash` ajratib olinadi.
2. Qolgan `key=value` juftliklari `key` bo‘yicha saralanib `\n` bilan birlashtiriladi.
3. `secretKey = HMAC_SHA256(key="WebAppData", data=TELEGRAM_BOT_TOKEN)`
4. `expected = HMAC_SHA256(key=secretKey, data=dataCheckString)`
5. `crypto.timingSafeEqual` bilan solishtiriladi va `auth_date` muddati tekshiriladi.
