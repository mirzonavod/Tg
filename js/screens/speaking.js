(function (global) {
  'use strict';

  const App = (global.GrammarApp = global.GrammarApp || {});

  const SPEAKING_TRAPS = [
    { re: /\bi\s+am\s+agree\b/i, note: '"I am agree" emas — "I agree" deng.' },
    { re: /\b(he|she|it)\s+don['’]?t\b/i, note: 'he/she/it bilan "doesn‘t" ishlating.' },
    { re: /\bmore\s+better\b/i, note: '"more better" emas — faqat "better" deng.' },
    { re: /\binformations\b/i, note: '"information" ko‘plik "-s" olmaydi.' },
    { re: /\badvices\b/i, note: '"advice" ko‘plik "-s" olmaydi ("some advice").' },
    { re: /\bdiscuss\s+about\b/i, note: '"discuss" dan keyin "about" ishlatilmaydi.' },
    { re: /\bdepend\s+from\b/i, note: '"depend from" emas — "depend on" deng.' },
    { re: /\bmarried\s+with\b/i, note: '"married with" emas — "married to" deng.' },
    { re: /\bpeople\s+is\b/i, note: '"people" ko‘plik — "people are" ishlating.' },
    { re: /\bdidn['’]?t\s+(went|saw|ate|came|took|made|did)\b/i, note: '"didn‘t" dan keyin feʼlning V1 shaklini ishlating.' },
    { re: /\blisten\s+music\b/i, note: '"listen music" emas — "listen to music" deng.' }
  ];

  const FILLER_PATTERNS = [
    { label: 'um', re: /\bum+\b/gi },
    { label: 'uh', re: /\buh+\b/gi },
    { label: 'er', re: /\berm?\b/gi },
    { label: 'like', re: /\blike\b/gi },
    { label: 'you know', re: /\byou\s+know\b/gi },
    { label: 'basically', re: /\bbasically\b/gi },
    { label: 'actually', re: /\bactually\b/gi }
  ];

  const LINKERS = [
    'however', 'although', 'therefore', 'because', 'firstly', 'secondly',
    'finally', 'for example', 'for instance', 'on the one hand', 'on the other hand',
    'in addition', 'moreover', 'recently', 'meanwhile', 'as a result', 'whereas'
  ];

  const TARGET_WPM_BY_LEVEL = {
    A1: [55, 105],
    A2: [70, 120],
    B1: [90, 145],
    B2: [105, 155],
    C1: [115, 165],
    C2: [120, 170]
  };

  function countWords(text) {
    const t = String(text || '').trim();
    if (!t) return 0;
    return t.split(/\s+/).filter(Boolean).length;
  }

  function formatTime(sec) {
    const safe = Math.max(0, Math.floor(sec || 0));
    const m = String(Math.floor(safe / 60)).padStart(2, '0');
    const s = String(safe % 60).padStart(2, '0');
    return m + ':' + s;
  }

  function pickSupportedMimeType() {
    if (typeof global.MediaRecorder === 'undefined' || typeof global.MediaRecorder.isTypeSupported !== 'function') {
      return '';
    }
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus'
    ];
    for (let i = 0; i < candidates.length; i += 1) {
      try {
        if (global.MediaRecorder.isTypeSupported(candidates[i])) {
          return candidates[i];
        }
      } catch (e) {
        // Ignore probe errors in restricted WebViews
      }
    }
    return '';
  }

  function getSpeechRecognitionCtor() {
    return global.SpeechRecognition || global.webkitSpeechRecognition || null;
  }

  function supportsMicRecording() {
    return Boolean(
      global.navigator &&
      global.navigator.mediaDevices &&
      typeof global.navigator.mediaDevices.getUserMedia === 'function' &&
      typeof global.MediaRecorder !== 'undefined'
    );
  }

  function analyzeSpeakingLocally(transcript, prompt, durationSec) {
    const trimmed = String(transcript || '').trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const safeDur = Math.max(1, Math.round(durationSec || 0));
    const wpm = durationSec > 0 && wordCount > 0 ? Math.round((wordCount / safeDur) * 60) : 0;
    const level = (prompt && prompt.level) || 'B1';
    const targetWords = (prompt && prompt.targetWords) || 80;
    const range = TARGET_WPM_BY_LEVEL[level] || [90, 150];

    const issues = [];
    let rewrite = trimmed;

    SPEAKING_TRAPS.forEach(function (t) {
      if (t.re.test(trimmed)) issues.push(t.note);
    });

    if (/(^|[\s,(])i([\s,.!?'’]|$)/.test(trimmed)) {
      rewrite = rewrite.replace(/(^|[\s,(])i(?=[\s,.!?'’]|$)/g, '$1I');
    }
    if (trimmed && /^[a-z]/.test(trimmed)) {
      rewrite = rewrite.charAt(0).toUpperCase() + rewrite.slice(1);
    }
    if (trimmed && !/[.!?]$/.test(trimmed)) {
      rewrite += '.';
    }
    rewrite = rewrite
      .replace(/\bi\s+am\s+agree\b/gi, 'I agree')
      .replace(/\bmore\s+better\b/gi, 'better')
      .replace(/\binformations\b/gi, 'information')
      .replace(/\badvices\b/gi, 'advice')
      .replace(/\bdiscuss\s+about\b/gi, 'discuss')
      .replace(/\bdepend\s+from\b/gi, 'depend on')
      .replace(/\bmarried\s+with\b/gi, 'married to')
      .replace(/\bpeople\s+is\b/gi, 'people are')
      .replace(/\blisten\s+music\b/gi, 'listen to music')
      .replace(/\benglish\b/g, 'English')
      .replace(/\buzbek\b/g, 'Uzbek');

    const fillersFound = [];
    let totalFillers = 0;
    FILLER_PATTERNS.forEach(function (fp) {
      const m = trimmed.match(fp.re);
      if (m && m.length > 0) {
        // Ignore single casual "like" (e.g., "I like coffee") unless repeated >= 3
        if (fp.label === 'like' && m.length < 3) return;
        totalFillers += m.length;
        fillersFound.push({ label: fp.label, count: m.length });
      }
    });

    const lower = trimmed.toLowerCase();
    const usedLinkers = LINKERS.filter(function (l) {
      return lower.indexOf(l) !== -1;
    });

    const uniqueWords = Object.keys(
      words.reduce(function (acc, w) {
        const clean = w.toLowerCase().replace(/[^a-z']/g, '');
        if (clean) acc[clean] = 1;
        return acc;
      }, {})
    ).length;

    const grammarScore = wordCount > 0 ? Math.max(48, Math.min(96, 92 - issues.length * 9)) : 0;
    const lexicalRatio = wordCount > 0 ? uniqueWords / wordCount : 0;
    const vocabScore = wordCount > 0
      ? Math.max(46, Math.min(95, Math.round(52 + lexicalRatio * 34 + usedLinkers.length * 4)))
      : 0;

    let fluencyScore = 60;
    if (wordCount === 0) {
      fluencyScore = 0;
    } else if (wpm > 0) {
      if (wpm >= range[0] && wpm <= range[1]) fluencyScore = 90;
      else if (wpm < range[0]) fluencyScore = Math.max(48, Math.round(90 - (range[0] - wpm) * 0.7));
      else fluencyScore = Math.max(58, Math.round(90 - (wpm - range[1]) * 0.4));
    } else if (wordCount >= targetWords * 0.75) {
      fluencyScore = 78;
    }
    fluencyScore = Math.max(wordCount > 0 ? 45 : 0, Math.min(96, fluencyScore - totalFillers * 4));

    let naturalScore = wordCount > 0 ? 64 : 0;
    if (wordCount > 0) {
      if (wordCount >= targetWords * 0.75) naturalScore += 12;
      if (usedLinkers.length >= 2) naturalScore += 10;
      if (totalFillers === 0) naturalScore += 6;
      else naturalScore -= Math.min(18, totalFillers * 3);
      naturalScore = Math.max(45, Math.min(95, naturalScore));
    }

    const vocabTips = [];
    if (usedLinkers.length === 0) {
      vocabTips.push('Nutqni ravon bog‘lash uchun "however, because, for example, finally" kabi iboralarni qo‘shing.');
    } else {
      vocabTips.push('Yaxshi bog‘lovchilar ishlatilgan: ' + usedLinkers.slice(0, 4).join(', ') + '.');
    }
    if (wordCount > 0 && wordCount < targetWords) {
      vocabTips.push('So‘z hajmi maqsaddan kam (' + wordCount + '/' + targetWords + ' so‘z) — yana 1–2 ta tafsilot qo‘shing.');
    }

    const naturalTips = [];
    if (wpm > 0) {
      let paceNote = 'meʼyorda';
      if (wpm < range[0]) paceNote = 'biroz sekin — pauzalarni qisqartiring';
      else if (wpm > range[1]) paceNote = 'tez — asosiy so‘zlarda urg‘u bilan gapiring';
      naturalTips.push('Temp: ' + wpm + ' WPM (' + level + ' uchun maqsad ' + range[0] + '–' + range[1] + ' WPM, ' + paceNote + ').');
    }
    if (fillersFound.length > 0) {
      naturalTips.push(
        'Parazit so‘zlar: ' + fillersFound.map(function (f) { return f.label + ' (' + f.count + 'x)'; }).join(', ') + '. O‘rniga qisqa sokin pauza qiling.'
      );
    } else if (wordCount > 0) {
      naturalTips.push('Parazit so‘zlar (um, uh, er) aniqlanmadi — nutq toza.');
    }

    const uzSummary = wordCount > 0
      ? 'Lokal tahlil ' + wordCount + ' ta so‘z' + (durationSec > 0 ? ' va ' + formatTime(durationSec) + ' nutq' : '') + 'ni tekshirdi. ' +
        (issues.length > 0 ? issues.length + ' ta grammatik nuqta topildi.' : 'Asosiy grammatika yaxshi.') +
        ' Chuqur AI talaffuz/uslub tahlili uchun server endpoint ulanadi.'
      : 'Faqat taymer/audio saqlandi (' + formatTime(durationSec) + '). Matnli tahlil olish uchun transkript yozib qayta tekshiring.';

    return {
      scores: {
        grammar: grammarScore,
        vocab: vocabScore,
        natural: naturalScore,
        fluency: fluencyScore
      },
      wpm: wpm,
      fillers: fillersFound,
      grammar: wordCount === 0
        ? 'Transkript kiritilmagani uchun grammatika tahlili bajarilmadi.'
        : (issues.length > 0 ? issues.join(' ') : 'Keng tarqalgan qo‘pol grammatik xatolar topilmadi.'),
      vocab: wordCount === 0
        ? 'Ovozdan matnga o‘girish ishlamasa, aytgan gapingizni pastdagi maydonga yozishingiz mumkin.'
        : vocabTips.join(' '),
      natural: naturalTips.join(' ') || 'Audio qayta tinglab, talaffuz va ohangni tekshiring.',
      uzSummary: uzSummary,
      rewrite: wordCount > 0 ? rewrite : ''
    };
  }

  async function requestAiSpeakingCheck(payload) {
    const cfg = App.data.AI_CONFIG || {};
    if (!cfg.endpoint) {
      return { ok: false, skipped: true };
    }
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller
      ? setTimeout(function () { controller.abort(); }, cfg.timeoutMs || 12000)
      : null;

    try {
      const resp = await fetch(cfg.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'speaking_check',
          level: payload.level,
          prompt: payload.promptTitle,
          transcript: payload.transcript,
          durationSec: payload.durationSec,
          initData: App.telegram.getInitData()
        }),
        signal: controller ? controller.signal : undefined
      });
      if (timer) clearTimeout(timer);
      if (!resp.ok) {
        let serverDetail = '';
        try {
          const errBody = await resp.json();
          if (errBody && (errBody.code || errBody.error)) {
            serverDetail = (errBody.code ? ' [' + errBody.code + ']' : '') + (errBody.error ? ' ' + errBody.error : '');
          }
        } catch (parseErr) {
          // Ignore non-JSON error body
        }
        return { ok: false, error: 'AI xato (' + resp.status + ')' + serverDetail + ' — Lokal tahlil ishlatildi.' };
      }
      const data = await resp.json();
      if (!data || !data.grammar || !data.uzSummary) {
        return { ok: false, error: 'AI javob formati noto‘g‘ri. Lokal tahlil ishlatildi.' };
      }
      return { ok: true, feedback: data };
    } catch (e) {
      if (timer) clearTimeout(timer);
      if (e && e.name === 'AbortError') {
        return { ok: false, error: 'AI javobi kechikdi (timeout). Lokal tahlil ishlatildi.' };
      }
      return { ok: false, error: 'AI serverga ulanib bo‘lmadi. Lokal tahlil ishlatildi.' };
    }
  }

  function renderSpeaking(container, ctx) {
    const ui = App.ui;
    const data = App.data;
    const store = App.store;
    const tg = App.telegram;

    const firstPrompt = (data.SPEAKING_PROMPTS && data.SPEAKING_PROMPTS[0]) || null;
    const sState = ctx.state || {
      mode: 'studio', // 'studio' | 'history'
      level: firstPrompt ? firstPrompt.level : 'A1',
      promptId: firstPrompt ? firstPrompt.id : '',
      phase: 'idle', // 'idle' | 'prep' | 'recording' | 'review'
      paused: false,
      prepRemaining: firstPrompt ? firstPrompt.prepSec : 15,
      elapsedSec: 0,
      targetSec: firstPrompt ? firstPrompt.speakSec : 60,
      transcript: '',
      interimText: '',
      micMode: 'none', // 'none' | 'live' | 'timer-only'
      speechSupported: Boolean(getSpeechRecognitionCtor()),
      micNotice: '',
      audioMime: '',
      audioUrl: '',
      checking: false,
      feedback: null,
      feedbackSource: 'local',
      errorMsg: '',
      runtime: null
    };
    ctx.setState(sState);

    if (!sState.runtime) {
      sState.runtime = {
        timerId: null,
        rafId: null,
        stream: null,
        mediaRecorder: null,
        chunks: [],
        audioCtx: null,
        analyser: null,
        freqData: null,
        recognition: null,
        phaseStartedAt: 0,
        accumulatedMs: 0,
        canvasEl: null,
        timerNode: null,
        ringNode: null,
        liveStatusNode: null,
        transcriptNode: null,
        interimNode: null,
        wavePhase: 0,
        destroyed: false
      };
    }

    const rt = sState.runtime;
    rt.destroyed = false;

    function stopTimers() {
      if (rt.timerId) {
        clearInterval(rt.timerId);
        rt.timerId = null;
      }
      if (rt.rafId) {
        cancelAnimationFrame(rt.rafId);
        rt.rafId = null;
      }
    }

    function stopRecognition() {
      if (rt.recognition) {
        try {
          rt.recognition.onresult = null;
          rt.recognition.onerror = null;
          rt.recognition.onend = null;
          rt.recognition.stop();
        } catch (e) {
          // Already stopped
        }
        rt.recognition = null;
      }
    }

    function stopMediaTracks() {
      if (rt.stream) {
        try {
          rt.stream.getTracks().forEach(function (t) { t.stop(); });
        } catch (e) {
          // Ignore track stop failure
        }
        rt.stream = null;
      }
      if (rt.audioCtx) {
        try {
          rt.audioCtx.close().catch(function () {});
        } catch (e) {
          // Ignore close error
        }
        rt.audioCtx = null;
        rt.analyser = null;
        rt.freqData = null;
      }
    }

    function revokeAudioUrl() {
      if (sState.audioUrl) {
        try {
          URL.revokeObjectURL(sState.audioUrl);
        } catch (e) {
          // Ignore revoke failure
        }
        sState.audioUrl = '';
      }
    }

    function stopActiveRecorder(discardAudio) {
      return new Promise(function (resolve) {
        const rec = rt.mediaRecorder;
        if (!rec || rec.state === 'inactive') {
          rt.mediaRecorder = null;
          resolve(false);
          return;
        }
        let settled = false;
        const done = function () {
          if (settled) return;
          settled = true;
          rt.mediaRecorder = null;
          resolve(true);
        };
        const safety = setTimeout(done, 800);
        rec.onstop = function () {
          clearTimeout(safety);
          if (!discardAudio && rt.chunks.length > 0 && !rt.destroyed) {
            try {
              const mime = rec.mimeType || sState.audioMime || 'audio/webm';
              const blob = new Blob(rt.chunks, { type: mime });
              if (blob.size > 0) {
                revokeAudioUrl();
                sState.audioUrl = URL.createObjectURL(blob);
                sState.audioMime = mime;
              }
            } catch (e) {
              sState.micNotice = 'Audio faylni tayyorlab bo‘lmadi — matnli transkriptdan foydalaning.';
            }
          }
          rt.chunks = [];
          done();
        };
        try {
          rec.stop();
        } catch (e) {
          clearTimeout(safety);
          done();
        }
      });
    }

    function cleanupAll() {
      rt.destroyed = true;
      stopTimers();
      stopRecognition();
      if (rt.mediaRecorder && rt.mediaRecorder.state !== 'inactive') {
        try {
          rt.mediaRecorder.onstop = null;
          rt.mediaRecorder.stop();
        } catch (e) {
          // Ignore
        }
        rt.mediaRecorder = null;
      }
      rt.chunks = [];
      stopMediaTracks();
      revokeAudioUrl();
      if (sState.phase === 'prep' || sState.phase === 'recording') {
        sState.phase = 'idle';
        sState.paused = false;
      }
    }

    if (typeof ctx.onCleanup === 'function') {
      ctx.onCleanup(cleanupAll);
    }

    function getPrompts() {
      return data.getSpeakingPromptsByLevel ? data.getSpeakingPromptsByLevel(sState.level) : [];
    }

    const promptsForLevel = getPrompts();
    const activePrompt = promptsForLevel.find(function (p) { return p.id === sState.promptId; }) || promptsForLevel[0] || firstPrompt;
    if (activePrompt) {
      sState.promptId = activePrompt.id;
      sState.targetSec = activePrompt.speakSec || 60;
    }

    const hasEndpoint = Boolean(data.AI_CONFIG && data.AI_CONFIG.endpoint);

    function drawWaveform() {
      const canvas = rt.canvasEl;
      if (!canvas) return;
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      const cssW = canvas.clientWidth || 300;
      const cssH = canvas.clientHeight || 68;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      const c = canvas.getContext('2d');
      if (!c) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, cssW, cssH);

      const style = global.getComputedStyle(document.documentElement);
      const accent = style.getPropertyValue('--accent').trim() || '#e11d48';
      const hint = style.getPropertyValue('--hint').trim() || '#71717a';
      const isActive = sState.phase === 'recording' && !sState.paused;
      const lowMotion = document.documentElement.classList.contains('low-motion');

      const barCount = 32;
      const gap = 4;
      const barW = Math.max(3, (cssW - gap * (barCount - 1)) / barCount);
      const midY = cssH / 2;

      if (rt.analyser && rt.freqData && isActive) {
        rt.analyser.getByteFrequencyData(rt.freqData);
      }
      rt.wavePhase += 0.14;

      for (let i = 0; i < barCount; i += 1) {
        let ratio = 0.12;
        if (isActive) {
          if (rt.analyser && rt.freqData) {
            const idx = Math.min(rt.freqData.length - 1, Math.floor((i / barCount) * (rt.freqData.length * 0.65)));
            ratio = Math.max(0.12, rt.freqData[idx] / 255);
          } else if (lowMotion) {
            ratio = 0.35 + (i % 3) * 0.12;
          } else {
            // Smooth fallback speaking rhythm when mic stream is unavailable
            const wave = Math.abs(Math.sin(rt.wavePhase + i * 0.42)) * 0.52 + Math.abs(Math.cos(rt.wavePhase * 0.6 + i * 0.25)) * 0.22;
            ratio = Math.max(0.14, Math.min(0.92, wave));
          }
        } else if (sState.phase === 'prep') {
          ratio = 0.16 + Math.abs(Math.sin(rt.wavePhase * 0.4 + i * 0.3)) * 0.14;
        } else {
          ratio = 0.1 + (i % 4 === 0 ? 0.08 : 0.02);
        }

        const barH = Math.max(5, ratio * (cssH - 12));
        const x = i * (barW + gap);
        const y = midY - barH / 2;
        c.fillStyle = isActive ? accent : hint;
        c.globalAlpha = isActive ? (0.45 + ratio * 0.55) : 0.32;
        c.beginPath();
        if (typeof c.roundRect === 'function') {
          c.roundRect(x, y, barW, barH, barW / 2);
        } else {
          c.rect(x, y, barW, barH);
        }
        c.fill();
      }
      c.globalAlpha = 1;

      if (!rt.destroyed && (sState.phase === 'recording' || sState.phase === 'prep') && !lowMotion && !sState.paused) {
        rt.rafId = requestAnimationFrame(drawWaveform);
      } else {
        rt.rafId = null;
      }
    }

    function syncTimerVisual() {
      if (rt.timerNode) {
        if (sState.phase === 'prep') {
          rt.timerNode.textContent = formatTime(sState.prepRemaining);
        } else {
          rt.timerNode.textContent = formatTime(sState.elapsedSec);
        }
      }
      if (rt.ringNode) {
        const total = sState.phase === 'prep'
          ? Math.max(1, (activePrompt && activePrompt.prepSec) || 15)
          : Math.max(1, sState.targetSec || 60);
        const pct = sState.phase === 'prep'
          ? Math.max(0, Math.min(100, Math.round((sState.prepRemaining / total) * 100)))
          : Math.max(0, Math.min(100, Math.round((sState.elapsedSec / total) * 100)));
        const r = 40;
        const circumference = 2 * Math.PI * r;
        const offset = circumference - (pct / 100) * circumference;
        rt.ringNode.setAttribute('stroke-dashoffset', String(offset));
      }
    }

    function startPrepCountdown() {
      stopTimers();
      sState.phase = 'prep';
      sState.paused = false;
      sState.prepRemaining = (activePrompt && activePrompt.prepSec) || 15;
      sState.errorMsg = '';
      sState.micNotice = '';
      sState.feedback = null;
      tg.hapticSelect();
      renderSpeaking(container, ctx);

      rt.timerId = setInterval(function () {
        if (rt.destroyed || sState.phase !== 'prep') {
          stopTimers();
          return;
        }
        sState.prepRemaining -= 1;
        syncTimerVisual();
        if (sState.prepRemaining <= 0) {
          stopTimers();
          beginRecording();
        }
      }, 1000);
      drawWaveform();
    }

    function startSpeechRecognition() {
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) return;
      try {
        const rec = new Ctor();
        rec.lang = 'en-US';
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = function (evt) {
          let finalAdd = '';
          let interim = '';
          for (let i = evt.resultIndex; i < evt.results.length; i += 1) {
            const res = evt.results[i];
            if (res.isFinal) {
              finalAdd += res[0].transcript + ' ';
            } else {
              interim += res[0].transcript;
            }
          }
          if (finalAdd) {
            sState.transcript = (sState.transcript + ' ' + finalAdd).replace(/\s+/g, ' ').trim();
            if (rt.transcriptNode) rt.transcriptNode.textContent = sState.transcript;
          }
          sState.interimText = interim;
          if (rt.interimNode) rt.interimNode.textContent = interim;
        };
        rec.onerror = function (evt) {
          if (evt && (evt.error === 'not-allowed' || evt.error === 'service-not-allowed')) {
            sState.speechSupported = false;
            sState.micNotice = 'Brauzer ovozdan matnga o‘girishga ruxsat bermadi — yozuv tugagach matnni qo‘lda kiriting.';
          }
        };
        rec.start();
        rt.recognition = rec;
      } catch (e) {
        sState.speechSupported = false;
      }
    }

    async function beginRecording() {
      stopTimers();
      stopRecognition();
      stopMediaTracks();
      revokeAudioUrl();
      rt.chunks = [];
      rt.accumulatedMs = 0;
      rt.phaseStartedAt = Date.now();
      sState.elapsedSec = 0;
      sState.paused = false;
      sState.interimText = '';
      sState.errorMsg = '';
      sState.feedback = null;
      sState.micMode = 'timer-only';
      sState.micNotice = '';

      if (supportsMicRecording()) {
        try {
          const stream = await global.navigator.mediaDevices.getUserMedia({ audio: true });
          if (rt.destroyed) {
            stream.getTracks().forEach(function (t) { t.stop(); });
            return;
          }
          rt.stream = stream;
          const preferredMime = pickSupportedMimeType();
          const recorderOpts = preferredMime ? { mimeType: preferredMime } : undefined;
          const recorder = recorderOpts ? new global.MediaRecorder(stream, recorderOpts) : new global.MediaRecorder(stream);
          sState.audioMime = recorder.mimeType || preferredMime || 'audio/webm';
          recorder.ondataavailable = function (evt) {
            if (evt.data && evt.data.size > 0) {
              rt.chunks.push(evt.data);
            }
          };
          recorder.start(250);
          rt.mediaRecorder = recorder;
          sState.micMode = 'live';

          // Web Audio API live frequency analyzer
          const AudioCtx = global.AudioContext || global.webkitAudioContext;
          if (AudioCtx) {
            try {
              const audioCtx = new AudioCtx();
              const source = audioCtx.createMediaStreamSource(stream);
              const analyser = audioCtx.createAnalyser();
              analyser.fftSize = 128;
              analyser.smoothingTimeConstant = 0.78;
              source.connect(analyser);
              rt.audioCtx = audioCtx;
              rt.analyser = analyser;
              rt.freqData = new Uint8Array(analyser.frequencyBinCount);
            } catch (e) {
              // Waveform smoothly falls back to synthetic rhythm
            }
          }
        } catch (err) {
          const errName = err && err.name ? err.name : '';
          if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
            sState.micNotice = 'Mikrofonga ruxsat berilmadi. Taymer + qo‘lda transkript fallback rejimi faollashtirildi.';
          } else {
            sState.micNotice = 'Mikrofon topilmadi yoki Telegram WebView audio yozishni chekladi. Taymer + transkript rejimi ishlayapti.';
          }
          sState.micMode = 'timer-only';
        }
      } else {
        sState.micNotice = 'Bu brauzerda ovoz yozish (MediaRecorder) qo‘llab-quvvatlanmaydi. Taymer + matnli transkript rejimidan foydalaning.';
        sState.micMode = 'timer-only';
      }

      if (sState.micMode === 'live' && getSpeechRecognitionCtor()) {
        startSpeechRecognition();
      } else if (sState.micMode === 'live' && !getSpeechRecognitionCtor()) {
        sState.micNotice = 'Audio yozilmoqda! Bu brauzer avtomatik transkriptni qo‘llab-quvvatlamaydi — tugagach matnni qo‘lda yozing.';
      }

      sState.phase = 'recording';
      tg.hapticImpact('medium');
      renderSpeaking(container, ctx);

      rt.timerId = setInterval(function () {
        if (rt.destroyed || sState.phase !== 'recording') {
          stopTimers();
          return;
        }
        if (sState.paused) return;
        const totalMs = rt.accumulatedMs + (Date.now() - rt.phaseStartedAt);
        sState.elapsedSec = Math.floor(totalMs / 1000);
        syncTimerVisual();
        if (sState.elapsedSec >= sState.targetSec) {
          finishRecording();
        }
      }, 250);

      drawWaveform();
    }

    function togglePauseRecording() {
      if (sState.phase !== 'recording') return;
      tg.hapticSelect();
      if (!sState.paused) {
        rt.accumulatedMs += Date.now() - rt.phaseStartedAt;
        sState.paused = true;
        if (rt.mediaRecorder && rt.mediaRecorder.state === 'recording' && typeof rt.mediaRecorder.pause === 'function') {
          try { rt.mediaRecorder.pause(); } catch (e) {}
        }
        stopRecognition();
        stopTimers();
        renderSpeaking(container, ctx);
        drawWaveform();
      } else {
        rt.phaseStartedAt = Date.now();
        sState.paused = false;
        if (rt.mediaRecorder && rt.mediaRecorder.state === 'paused' && typeof rt.mediaRecorder.resume === 'function') {
          try { rt.mediaRecorder.resume(); } catch (e) {}
        }
        if (sState.micMode === 'live' && getSpeechRecognitionCtor()) {
          startSpeechRecognition();
        }
        renderSpeaking(container, ctx);
        rt.timerId = setInterval(function () {
          if (rt.destroyed || sState.phase !== 'recording' || sState.paused) return;
          const totalMs = rt.accumulatedMs + (Date.now() - rt.phaseStartedAt);
          sState.elapsedSec = Math.floor(totalMs / 1000);
          syncTimerVisual();
          if (sState.elapsedSec >= sState.targetSec) {
            finishRecording();
          }
        }, 250);
        drawWaveform();
      }
    }

    async function finishRecording() {
      if (sState.phase !== 'recording') return;
      if (!sState.paused) {
        rt.accumulatedMs += Date.now() - rt.phaseStartedAt;
      }
      sState.elapsedSec = Math.max(1, Math.round(rt.accumulatedMs / 1000));
      sState.paused = false;
      stopTimers();
      stopRecognition();
      await stopActiveRecorder(false);
      stopMediaTracks();
      if (rt.destroyed) return;
      sState.interimText = '';
      sState.phase = 'review';
      tg.hapticNotification('success');
      renderSpeaking(container, ctx);
    }

    async function resetSession() {
      stopTimers();
      stopRecognition();
      await stopActiveRecorder(true);
      stopMediaTracks();
      revokeAudioUrl();
      sState.phase = 'idle';
      sState.paused = false;
      sState.elapsedSec = 0;
      sState.prepRemaining = (activePrompt && activePrompt.prepSec) || 15;
      sState.interimText = '';
      sState.micMode = 'none';
      sState.micNotice = '';
      sState.errorMsg = '';
      sState.feedback = null;
      tg.hapticSelect();
      renderSpeaking(container, ctx);
    }

    // Header actions
    const historyBtn = ui.el('button', 'icon-btn' + (sState.mode === 'history' ? ' is-active' : ''));
    historyBtn.type = 'button';
    historyBtn.id = 'speaking-history-toggle';
    historyBtn.setAttribute('aria-label', sState.mode === 'history' ? 'Studiyaga qaytish' : 'Nutq mashqlari tarixi');
    historyBtn.appendChild(ui.icon(sState.mode === 'history' ? 'mic' : 'history', 19));
    historyBtn.addEventListener('click', function () {
      if (sState.phase === 'recording' || sState.phase === 'prep') {
        resetSession();
      }
      tg.hapticSelect();
      sState.mode = sState.mode === 'history' ? 'studio' : 'history';
      renderSpeaking(container, ctx);
    });

    ui.setHeader({
      eyebrow: 'AI Speaking Studio',
      title: sState.mode === 'history' ? 'Nutq tarixi' : 'Nutq studiyasi',
      actions: [historyBtn]
    });

    ui.clear(container);

    // HISTORY VIEW
    if (sState.mode === 'history') {
      ui.setPrimaryCta({
        visible: true,
        label: 'Yangi nutq mashqi',
        icon: 'mic',
        onClick: function () {
          tg.hapticSelect();
          sState.mode = 'studio';
          sState.phase = 'idle';
          sState.transcript = '';
          sState.feedback = null;
          renderSpeaking(container, ctx);
        }
      });

      const items = store.getSpeakingHistory();
      if (items.length === 0) {
        container.appendChild(
          ui.buildStateCard({
            icon: 'mic',
            title: 'Hali nutq mashqlari yo‘q',
            desc: 'Taymer bilan gapirib ko‘ring yoki transkriptni tahlil qiling — natijalar shu yerda saqlanadi (audio fayl saqlanmaydi).',
            actionLabel: 'Studiyani ochish',
            onAction: function () {
              sState.mode = 'studio';
              renderSpeaking(container, ctx);
            }
          })
        );
        return;
      }

      container.appendChild(ui.el('p', 'section-label', 'Saqlangan urinishlar: ' + items.length + ' ta'));
      const list = ui.el('div', 'rules-list');
      items.forEach(function (item, idx) {
        const card = ui.el('article', 'draft-card');
        ui.tagStagger(card, idx);

        const head = ui.el('div', 'rule-head');
        const left = ui.el('div', 'level-badge-row');
        left.appendChild(ui.el('span', 'level-pill', item.level || 'B1'));
        left.appendChild(ui.el('span', 'rule-title', item.promptTitle || 'Erkin nutq'));
        head.appendChild(left);
        head.appendChild(ui.el('span', 'mini-tag is-saved', formatTime(item.durationSec)));
        card.appendChild(head);

        const metaLine = item.wordCount + ' so‘z' + (item.wpm ? ' · ' + item.wpm + ' WPM' : '') + ' · ' + (item.source === 'ai' ? 'AI' : 'Lokal');
        card.appendChild(ui.el('span', 'section-meta', metaLine));
        if (item.transcript) {
          card.appendChild(ui.el('p', 'draft-preview', item.transcript));
        }

        const actions = ui.el('div', 'draft-actions-row');
        const openBtn = ui.el('button', 'btn-secondary btn-inline', 'Ochish');
        openBtn.type = 'button';
        openBtn.addEventListener('click', function () {
          tg.hapticSelect();
          revokeAudioUrl();
          sState.mode = 'studio';
          sState.level = item.level || 'B1';
          sState.promptId = item.promptId || '';
          sState.phase = 'review';
          sState.elapsedSec = item.durationSec || 0;
          sState.transcript = item.transcript || '';
          sState.feedback = item.feedback || null;
          sState.feedbackSource = item.source || 'local';
          renderSpeaking(container, ctx);
        });

        const delBtn = ui.el('button', 'btn-ghost btn-inline', 'O‘chirish');
        delBtn.type = 'button';
        delBtn.addEventListener('click', async function () {
          const res = await store.deleteSpeakingAttempt(item.id);
          if (!res.ok) {
            ui.showBanner(res.error || 'O‘chirib bo‘lmadi.', 'error');
            return;
          }
          tg.hapticImpact('light');
          ui.showBanner('Nutq yozuvi o‘chirildi.', 'success');
          renderSpeaking(container, ctx);
        });

        actions.appendChild(openBtn);
        actions.appendChild(delBtn);
        card.appendChild(actions);
        list.appendChild(card);
      });
      container.appendChild(list);
      return;
    }

    // STUDIO VIEW
    const statusRow = ui.el('div', 'section-row');
    const modeBadge = ui.el('span', 'mode-badge' + (hasEndpoint ? ' is-live' : ''));
    modeBadge.appendChild(ui.icon(hasEndpoint ? 'check' : 'spark', 13));
    modeBadge.appendChild(ui.el('span', '', hasEndpoint ? 'AI endpoint ulangan' : 'Lokal tahlil rejimi'));
    statusRow.appendChild(modeBadge);
    statusRow.appendChild(ui.el('span', 'section-meta', store.getSpeakingHistory().length + ' ta urinish'));
    container.appendChild(statusRow);

    // Level selector chips (locked while actively recording)
    const levelChips = ui.el('div', 'chip-scroll');
    data.LEVELS.forEach(function (lvl) {
      const chip = ui.el('button', 'chip' + (sState.level === lvl.id ? ' is-active' : ''), lvl.id);
      chip.type = 'button';
      chip.disabled = sState.phase === 'recording' || sState.phase === 'prep';
      chip.setAttribute('data-speaking-level', lvl.id);
      chip.addEventListener('click', function () {
        if (sState.phase === 'recording' || sState.phase === 'prep') return;
        tg.hapticSelect();
        sState.level = lvl.id;
        const list = data.getSpeakingPromptsByLevel(lvl.id);
        sState.promptId = list[0] ? list[0].id : '';
        sState.prepRemaining = list[0] ? list[0].prepSec : 15;
        sState.targetSec = list[0] ? list[0].speakSec : 60;
        renderSpeaking(container, ctx);
      });
      levelChips.appendChild(chip);
    });
    container.appendChild(levelChips);

    // Active prompt card
    if (activePrompt) {
      const pCard = ui.el('section', 'hero-card stagger-item');
      const pTop = ui.el('div', 'rule-head');
      pTop.appendChild(
        ui.el('span', 'editorial-kicker', sState.level + ' · Tayyorgarlik ' + activePrompt.prepSec + 's · Nutq ' + formatTime(activePrompt.speakSec))
      );
      if (promptsForLevel.length > 1 && sState.phase !== 'recording' && sState.phase !== 'prep') {
        const swapBtn = ui.el('button', 'btn-ghost btn-inline', 'Boshqa mavzu');
        swapBtn.type = 'button';
        swapBtn.style.minHeight = '36px';
        swapBtn.style.padding = '5px 10px';
        swapBtn.style.fontSize = '12.5px';
        swapBtn.addEventListener('click', function () {
          tg.hapticSelect();
          const idx = promptsForLevel.findIndex(function (p) { return p.id === activePrompt.id; });
          const next = promptsForLevel[(idx + 1) % promptsForLevel.length];
          sState.promptId = next.id;
          sState.prepRemaining = next.prepSec;
          sState.targetSec = next.speakSec;
          renderSpeaking(container, ctx);
        });
        pTop.appendChild(swapBtn);
      }
      pCard.appendChild(pTop);
      pCard.appendChild(ui.el('h2', 'detail-title', activePrompt.title));
      pCard.appendChild(ui.el('p', 'block-text', activePrompt.uzHint));
      pCard.appendChild(ui.el('span', 'rule-formula', 'Boshlash: "' + activePrompt.sampleOpener + '"'));
      container.appendChild(pCard);
    }

    // Studio Recorder Stage (Ring timer + Live waveform + Controls)
    const stageCard = ui.el('section', 'card speaking-stage');
    const stageTop = ui.el('div', 'speaking-stage-top');

    const phaseLabel =
      sState.phase === 'prep' ? 'Tayyorgarlik'
        : sState.phase === 'recording' ? (sState.paused ? 'Pauzada' : (sState.micMode === 'live' ? 'Yozilmoqda' : 'Taymer ishlayapti'))
          : sState.phase === 'review' ? 'Tekshirishga tayyor'
            : 'Tayyor';

    const phasePill = ui.el('span', 'speaking-phase-pill' + (sState.phase === 'recording' && !sState.paused ? ' is-rec' : ''));
    if (sState.phase === 'recording' && !sState.paused) {
      phasePill.appendChild(ui.el('span', 'rec-dot'));
    }
    phasePill.appendChild(ui.el('span', '', phaseLabel));
    stageTop.appendChild(phasePill);

    const capText = sState.micMode === 'live'
      ? 'Mikrofon faol'
      : (supportsMicRecording() ? 'Mikrofon tayyor' : 'Taymer fallback');
    stageTop.appendChild(ui.el('span', 'section-meta', capText));
    stageCard.appendChild(stageTop);

    // Timer ring dial (custom live reference for smooth ticks without full rerender)
    const timerRow = ui.el('div', 'speaking-timer-row');
    const ringWrap = ui.el('div', 'ring-dial is-lg');
    const svgNs = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNs, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('aria-hidden', 'true');

    const r = 40;
    const circ = 2 * Math.PI * r;
    const track = document.createElementNS(svgNs, 'circle');
    track.setAttribute('class', 'ring-track');
    track.setAttribute('cx', '50');
    track.setAttribute('cy', '50');
    track.setAttribute('r', String(r));
    track.setAttribute('fill', 'none');
    track.setAttribute('stroke-width', '7');
    svg.appendChild(track);

    const prog = document.createElementNS(svgNs, 'circle');
    prog.setAttribute('class', 'ring-progress' + (sState.phase === 'review' ? ' is-success' : ''));
    prog.setAttribute('cx', '50');
    prog.setAttribute('cy', '50');
    prog.setAttribute('r', String(r));
    prog.setAttribute('fill', 'none');
    prog.setAttribute('stroke-width', '7');
    prog.setAttribute('stroke-linecap', 'round');
    prog.setAttribute('stroke-dasharray', String(circ));
    prog.setAttribute('stroke-dashoffset', String(circ));
    prog.setAttribute('transform', 'rotate(-90 50 50)');
    svg.appendChild(prog);
    ringWrap.appendChild(svg);

    const center = ui.el('div', 'ring-center');
    const timerText = ui.el(
      'span',
      'ring-value tabular-nums',
      sState.phase === 'prep' ? formatTime(sState.prepRemaining) : formatTime(sState.elapsedSec)
    );
    timerText.id = 'speaking-timer-readout';
    center.appendChild(timerText);
    center.appendChild(
      ui.el(
        'span',
        'ring-label',
        sState.phase === 'prep' ? 'tayyorlaning' : ('maqsad ' + formatTime(sState.targetSec))
      )
    );
    ringWrap.appendChild(center);
    timerRow.appendChild(ringWrap);
    stageCard.appendChild(timerRow);

    rt.timerNode = timerText;
    rt.ringNode = prog;
    syncTimerVisual();

    // Waveform canvas
    const waveWrap = ui.el('div', 'waveform-box');
    const canvas = document.createElement('canvas');
    canvas.id = 'speaking-waveform';
    canvas.className = 'waveform-canvas';
    canvas.setAttribute('aria-label', 'Ovoz to‘lqini vizualizatsiyasi');
    waveWrap.appendChild(canvas);
    stageCard.appendChild(waveWrap);
    rt.canvasEl = canvas;

    // Inline control buttons
    const ctrlRow = ui.el('div', 'speaking-controls');
    if (sState.phase === 'idle') {
      const prepBtn = ui.el('button', 'btn-secondary btn-inline');
      prepBtn.type = 'button';
      prepBtn.id = 'speaking-prep-btn';
      prepBtn.appendChild(ui.icon('history', 16));
      prepBtn.appendChild(ui.el('span', '', 'Tayyorgarlik (' + ((activePrompt && activePrompt.prepSec) || 15) + 's)'));
      prepBtn.addEventListener('click', startPrepCountdown);
      ctrlRow.appendChild(prepBtn);
    } else if (sState.phase === 'prep') {
      const cancelBtn = ui.el('button', 'btn-ghost btn-inline', 'Bekor qilish');
      cancelBtn.type = 'button';
      cancelBtn.addEventListener('click', resetSession);
      ctrlRow.appendChild(cancelBtn);
    } else if (sState.phase === 'recording') {
      const pauseBtn = ui.el('button', 'btn-secondary btn-inline');
      pauseBtn.type = 'button';
      pauseBtn.id = 'speaking-pause-btn';
      pauseBtn.appendChild(ui.icon(sState.paused ? 'play' : 'pause', 16));
      pauseBtn.appendChild(ui.el('span', '', sState.paused ? 'Davom etish' : 'Pauza'));
      pauseBtn.addEventListener('click', togglePauseRecording);
      ctrlRow.appendChild(pauseBtn);

      const cancelBtn = ui.el('button', 'btn-ghost btn-inline', 'Qayta boshlash');
      cancelBtn.type = 'button';
      cancelBtn.addEventListener('click', resetSession);
      ctrlRow.appendChild(cancelBtn);
    } else if (sState.phase === 'review') {
      const retryBtn = ui.el('button', 'btn-secondary btn-inline');
      retryBtn.type = 'button';
      retryBtn.id = 'speaking-retry-btn';
      retryBtn.appendChild(ui.icon('refresh', 16));
      retryBtn.appendChild(ui.el('span', '', 'Qayta yozish'));
      retryBtn.addEventListener('click', resetSession);
      ctrlRow.appendChild(retryBtn);
    }
    stageCard.appendChild(ctrlRow);

    if (sState.micNotice) {
      const note = ui.el('div', 'endpoint-box');
      note.textContent = sState.micNotice;
      stageCard.appendChild(note);
    }

    // Playback audio element (when real MediaRecorder blob is available)
    if (sState.audioUrl && sState.phase === 'review') {
      const audioWrap = ui.el('div', 'audio-preview-box');
      audioWrap.appendChild(ui.el('span', 'feedback-title', 'Yozilgan audio (faqat shu sessiyada)'));
      const audioEl = document.createElement('audio');
      audioEl.controls = true;
      audioEl.preload = 'metadata';
      audioEl.src = sState.audioUrl;
      audioEl.className = 'audio-player';
      audioWrap.appendChild(audioEl);
      stageCard.appendChild(audioWrap);
    }

    container.appendChild(stageCard);

    // Live interim speech recognition box while recording
    if (sState.phase === 'recording') {
      const liveCard = ui.el('section', 'card');
      liveCard.appendChild(ui.el('h3', 'block-heading', 'Jonli transkript'));
      const liveFinal = ui.el('p', 'block-text', sState.transcript || 'Gapiring...');
      const liveInterim = ui.el('p', 'example-uz', sState.interimText || '');
      rt.transcriptNode = liveFinal;
      rt.interimNode = liveInterim;
      liveCard.appendChild(liveFinal);
      liveCard.appendChild(liveInterim);
      container.appendChild(liveCard);
    } else {
      rt.transcriptNode = null;
      rt.interimNode = null;
    }

    // Editable transcript card (always available in idle/review as universal fallback)
    let transcriptArea = null;
    if (sState.phase === 'idle' || sState.phase === 'review') {
      const tCard = ui.el('section', 'card');
      const tHead = ui.el('div', 'rule-head');
      tHead.appendChild(ui.el('h3', 'block-heading', 'Transkript / Qo‘lda kiritish'));
      const wcBadge = ui.el('span', 'section-meta', countWords(sState.transcript) + ' so‘z');
      tHead.appendChild(wcBadge);
      tCard.appendChild(tHead);

      transcriptArea = ui.el('textarea', 'textarea-field');
      transcriptArea.id = 'speaking-transcript-input';
      transcriptArea.placeholder = 'Aytgan gapingizni shu yerga yozing yoki avtomatik matnni tahrirlang...';
      transcriptArea.setAttribute('aria-label', 'Nutq transkripti');
      transcriptArea.value = sState.transcript;
      transcriptArea.addEventListener('input', function () {
        sState.transcript = transcriptArea.value;
        wcBadge.textContent = countWords(sState.transcript) + ' so‘z';
        if (sState.errorMsg) {
          sState.errorMsg = '';
          const errNode = tCard.querySelector('.note-feedback.is-error');
          if (errNode) errNode.remove();
        }
      });
      tCard.appendChild(transcriptArea);

      if (sState.errorMsg) {
        tCard.appendChild(ui.el('p', 'note-feedback is-error', sState.errorMsg));
      }
      container.appendChild(tCard);
    }

    // Feedback section
    if (sState.checking) {
      container.appendChild(ui.buildSkeletonCards(2));
    } else if (sState.feedback) {
      const fb = sState.feedback;
      const fbCard = ui.el('section', 'card stagger-item');
      const fbHead = ui.el('div', 'rule-head');
      const h = ui.el('h3', 'block-heading');
      h.style.margin = '0';
      h.appendChild(ui.icon('spark', 16));
      h.appendChild(ui.el('span', '', sState.feedbackSource === 'ai' ? 'AI Nutq tahlili' : 'Lokal nutq tahlili'));
      fbHead.appendChild(h);
      if (fb.wpm > 0) {
        fbHead.appendChild(ui.el('span', 'mini-tag is-saved', fb.wpm + ' WPM'));
      }
      fbCard.appendChild(fbHead);

      if (fb.scores) {
        const sRow = ui.el('div', 'writing-score-row speaking-score-grid');
        sRow.style.marginTop = '12px';
        [
          { label: 'Grammatika', val: fb.scores.grammar },
          { label: 'Lug‘at', val: fb.scores.vocab },
          { label: 'Ravonlik', val: fb.scores.fluency !== undefined ? fb.scores.fluency : fb.scores.natural }
        ].forEach(function (item) {
          const box = ui.el('div', 'score-mini');
          box.appendChild(ui.el('div', 'score-mini-num', (item.val || 0) + '%'));
          box.appendChild(ui.el('div', 'score-mini-label', item.label));
          sRow.appendChild(box);
        });
        fbCard.appendChild(sRow);
      }

      if (Array.isArray(fb.fillers) && fb.fillers.length > 0) {
        const fRow = ui.el('div', 'chip-group');
        fRow.style.marginTop = '10px';
        fb.fillers.forEach(function (fl) {
          fRow.appendChild(ui.el('span', 'mini-tag is-warn', '"' + fl.label + '" × ' + fl.count));
        });
        fbCard.appendChild(fRow);
      }

      [
        { title: 'Grammatika', body: fb.grammar },
        { title: 'Lug‘at va bog‘lovchilar', body: fb.vocab },
        { title: 'Temp va tabiiylik', body: fb.natural },
        { title: 'O‘zbekcha xulosa', body: fb.uzSummary, ok: true }
      ].forEach(function (b) {
        if (!b.body) return;
        const blk = ui.el('div', 'feedback-block' + (b.ok ? ' is-ok' : ''));
        blk.style.marginTop = '10px';
        blk.appendChild(ui.el('span', 'feedback-title', b.title));
        blk.appendChild(ui.el('p', 'feedback-body', b.body));
        fbCard.appendChild(blk);
      });

      if (fb.rewrite) {
        const rw = ui.el('div', 'feedback-block');
        rw.style.marginTop = '10px';
        rw.appendChild(ui.el('span', 'feedback-title', 'Tozalangan matn'));
        rw.appendChild(ui.el('p', 'feedback-body', fb.rewrite));
        const copyBtn = ui.el('button', 'btn-secondary btn-inline');
        copyBtn.type = 'button';
        copyBtn.style.marginTop = '6px';
        copyBtn.appendChild(ui.icon('copy', 15));
        copyBtn.appendChild(ui.el('span', '', 'Nusxalash'));
        copyBtn.addEventListener('click', async function () {
          const ok = await tg.copyText(fb.rewrite);
          if (ok) {
            tg.hapticNotification('success');
            ui.showBanner('Matn nusxalandi.', 'success');
          } else {
            ui.showBanner('Nusxalab bo‘lmadi.', 'error');
          }
        });
        rw.appendChild(copyBtn);
        fbCard.appendChild(rw);
      }

      container.appendChild(fbCard);
    }

    // Honest privacy & AI status note
    if (!hasEndpoint) {
      const infoBox = ui.el('div', 'endpoint-box');
      infoBox.appendChild(ui.el('strong', '', 'Maxfiylik va AI holati: '));
      infoBox.appendChild(document.createTextNode('Ovoz yozuvi faqat telefoningizda qoladi, CloudStorage ga faqat transkript va ball saqlanadi. Haqiqiy AI tahlil uchun deploydan keyin '));
      infoBox.appendChild(ui.el('span', 'endpoint-code', 'AI_CONFIG.endpoint = \'/api/ai\''));
      infoBox.appendChild(document.createTextNode(' yoqiladi.'));
      container.appendChild(infoBox);
    }

    // Single Primary CTA matched to current phase
    if (sState.phase === 'idle') {
      ui.setPrimaryCta({
        visible: true,
        label: 'Gapirishni boshlash',
        icon: 'mic',
        onClick: beginRecording
      });
    } else if (sState.phase === 'prep') {
      ui.setPrimaryCta({
        visible: true,
        label: 'Hoziroq gapirish',
        icon: 'mic',
        onClick: beginRecording
      });
    } else if (sState.phase === 'recording') {
      ui.setPrimaryCta({
        visible: true,
        label: 'To‘xtatish va ko‘rib chiqish',
        icon: 'stop',
        onClick: finishRecording
      });
    } else {
      ui.setPrimaryCta({
        visible: true,
        label: sState.checking ? 'Tekshirilmoqda...' : 'Tahlil qilish va saqlash',
        icon: 'spark',
        disabled: sState.checking,
        onClick: async function () {
          if (sState.checking) return;
          const cleanText = transcriptArea ? transcriptArea.value.trim() : sState.transcript.trim();
          const maxChars = (data.AI_CONFIG && data.AI_CONFIG.maxChars) || 3500;
          if (!cleanText && sState.elapsedSec < 1) {
            tg.hapticNotification('error');
            sState.errorMsg = 'Avval ovoz yozing yoki kamida bir gap kiriting.';
            renderSpeaking(container, ctx);
            return;
          }
          if (cleanText.length > maxChars) {
            tg.hapticNotification('error');
            sState.errorMsg = 'Transkript juda uzun (maksimum ' + maxChars + ' belgi).';
            renderSpeaking(container, ctx);
            return;
          }

          sState.transcript = cleanText;
          sState.errorMsg = '';
          sState.checking = true;
          renderSpeaking(container, ctx);

          let fbResult = null;
          let source = 'local';
          let aiWarning = '';

          if (cleanText.length >= 12) {
            const aiRes = await requestAiSpeakingCheck({
              level: sState.level,
              promptTitle: activePrompt ? activePrompt.title : 'Erkin nutq',
              transcript: cleanText,
              durationSec: sState.elapsedSec
            });
            if (aiRes.ok && aiRes.feedback) {
              fbResult = aiRes.feedback;
              source = 'ai';
            } else if (aiRes.error) {
              aiWarning = aiRes.error;
            }
          }

          if (!fbResult) {
            await new Promise(function (resolve) { setTimeout(resolve, 220); });
            fbResult = analyzeSpeakingLocally(cleanText, activePrompt, sState.elapsedSec);
            source = 'local';
          }

          const saveRes = await store.saveSpeakingAttempt({
            level: sState.level,
            promptId: activePrompt ? activePrompt.id : '',
            promptTitle: activePrompt ? activePrompt.title : 'Erkin nutq',
            transcript: cleanText,
            durationSec: sState.elapsedSec,
            feedback: fbResult,
            source: source
          });

          sState.checking = false;
          sState.feedback = fbResult;
          sState.feedbackSource = source;
          renderSpeaking(container, ctx);

          if (aiWarning) {
            ui.showBanner(aiWarning, 'error');
          } else if (!saveRes.ok) {
            ui.showBanner(saveRes.error || 'Tahlil tayyor, lekin saqlanmadi.', 'error');
          } else {
            tg.hapticNotification('success');
            ui.showBanner('Nutq tahlili saqlandi! Streak yangilandi.', 'success');
          }
        }
      });
    }

    // Draw initial waveform frame
    requestAnimationFrame(drawWaveform);
  }

  App.screens = App.screens || {};
  App.screens.speaking = renderSpeaking;
  // Export pure analyzer helper for automated QA tests
  App.speakingUtils = {
    analyzeSpeakingLocally: analyzeSpeakingLocally,
    formatTime: formatTime,
    countWords: countWords
  };
})(window);
