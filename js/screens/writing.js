(function (global) {
  'use strict';

  const App = (global.GrammarApp = global.GrammarApp || {});

  // Real local fallback analyzer tailored for Uzbek learners writing in English
  const COMMON_TRAPS = [
    {
      re: /\bi\s+am\s+agree\b/i,
      fix: 'I agree',
      note: '"agree" feʼl bo‘lgani uchun oldiga "am" qo‘yilmaydi: "I agree" deng.'
    },
    {
      re: /\b(he|she|it)\s+don['’]?t\b/i,
      fix: 'he/she/it doesn‘t',
      note: '3-shaxs birlik (he/she/it) bilan "don‘t" emas, "doesn‘t" ishlatiladi.'
    },
    {
      re: /\bmore\s+better\b/i,
      fix: 'better',
      note: '"better" o‘zi qiyosiy daraja — "more" so‘zini qo‘shish ortiqcha.'
    },
    {
      re: /\bmore\s+easier\b/i,
      fix: 'easier',
      note: '"easier" allaqachon qiyosiy shakl — "more" ishlatilmaydi.'
    },
    {
      re: /\binformations\b/i,
      fix: 'information',
      note: '"information" sanalmaydigan ot: oxiriga "-s" qo‘shilmaydi.'
    },
    {
      re: /\badvices\b/i,
      fix: 'advice / pieces of advice',
      note: '"advice" sanalmaydigan ot: ko‘plik "-s" qo‘shilmaydi.'
    },
    {
      re: /\bdiscuss\s+about\b/i,
      fix: 'discuss',
      note: '"discuss" feʼlidan keyin "about" predlogi ishlatilmaydi.'
    },
    {
      re: /\bmarried\s+with\b/i,
      fix: 'married to',
      note: 'Ingliz tilida "turmush qurgan" maʼnosida "married to" qo‘llanadi.'
    },
    {
      re: /\bdepend\s+from\b/i,
      fix: 'depend on',
      note: '"bog‘liq bo‘lmoq" iborasi "depend on" shaklida yoziladi.'
    },
    {
      re: /\bdidn['’]?t\s+(went|saw|ate|came|took|made|did)\b/i,
      fix: 'didn‘t + V1',
      note: '"didn‘t" dan keyin feʼlning asosiy (V1) shakli keladi (go, see, eat...).'
    },
    {
      re: /\bpeople\s+is\b/i,
      fix: 'people are',
      note: '"people" ko‘plik ot bo‘lgani uchun "are" bilan keladi.'
    },
    {
      re: /\bevery\s+day\s+i\b/,
      fix: 'every day I',
      note: 'Ingliz tilida "I" (men) olmoshi gapning istalgan joyida katta harf bilan yoziladi.'
    },
    {
      re: /\blisten\s+(music|to\s+the\s+radio)\b/i,
      fix: 'listen to music',
      note: '"listen" feʼli obʼekt bilan kelganda "to" predlogini talab qiladi: "listen to music".'
    }
  ];

  const LINKERS = [
    'however', 'although', 'therefore', 'moreover', 'furthermore', 'because',
    'since', 'while', 'whereas', 'firstly', 'secondly', 'finally', 'for example',
    'in addition', 'as a result', 'on the other hand', 'consequently', 'nevertheless'
  ];

  function countWords(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).filter(Boolean).length;
  }

  function analyzeLocally(text, prompt) {
    const trimmed = String(text || '').trim();
    const words = trimmed.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const target = (prompt && prompt.targetWords) || 80;
    const sentences = trimmed
      .split(/[.!?]+/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);

    const issues = [];
    let rewritten = trimmed;

    COMMON_TRAPS.forEach(function (trap) {
      if (trap.re.test(trimmed)) {
        issues.push(trap.note + ' (' + trap.fix + ')');
      }
    });

    // Standalone lowercase "i"
    const hasLowerI = /(^|[\s,(])i([\s,.!?'’]|$)/.test(trimmed);
    if (hasLowerI) {
      issues.push('"I" (men) olmoshi har doim bosh harf bilan yozilishi kerak.');
      rewritten = rewritten.replace(/(^|[\s,(])i(?=[\s,.!?'’]|$)/g, '$1I');
    }

    // Capitalization at start of text
    if (trimmed.length > 0 && /^[a-z]/.test(trimmed)) {
      issues.push('Gap bosh harf bilan boshlanishi kerak.');
      rewritten = rewritten.charAt(0).toUpperCase() + rewritten.slice(1);
    }

    // Ending punctuation
    if (trimmed.length > 0 && !/[.!?]$/.test(trimmed)) {
      issues.push('Matn oxirida nuqta (yoki ! / ?) qoldirilmagan.');
      rewritten += '.';
    }

    // Common clean rewrite helpers
    rewritten = rewritten
      .replace(/\bi\s+am\s+agree\b/gi, 'I agree')
      .replace(/\bmore\s+better\b/gi, 'better')
      .replace(/\bmore\s+easier\b/gi, 'easier')
      .replace(/\binformations\b/gi, 'information')
      .replace(/\badvices\b/gi, 'advice')
      .replace(/\bdiscuss\s+about\b/gi, 'discuss')
      .replace(/\bmarried\s+with\b/gi, 'married to')
      .replace(/\bdepend\s+from\b/gi, 'depend on')
      .replace(/\bpeople\s+is\b/gi, 'people are')
      .replace(/\blisten\s+music\b/gi, 'listen to music')
      .replace(/\benglish\b/g, 'English')
      .replace(/\buzbek\b/g, 'Uzbek');

    if (/\benglish\b/.test(trimmed) || /\buzbek\b/.test(trimmed)) {
      issues.push('Til nomlari (English, Uzbek) bosh harf bilan yoziladi.');
    }

    // Repeated words check
    const freq = {};
    let topRepeat = null;
    const stopWords = { the: 1, a: 1, an: 1, is: 1, are: 1, was: 1, to: 1, of: 1, in: 1, on: 1, and: 1, for: 1, that: 1, it: 1, i: 1, my: 1, with: 1 };
    words.forEach(function (w) {
      const clean = w.toLowerCase().replace(/[^a-z']/g, '');
      if (clean.length < 4 || stopWords[clean]) return;
      freq[clean] = (freq[clean] || 0) + 1;
      if (freq[clean] >= 4 && (!topRepeat || freq[clean] > topRepeat.count)) {
        topRepeat = { word: clean, count: freq[clean] };
      }
    });

    const lowerAll = trimmed.toLowerCase();
    const usedLinkers = LINKERS.filter(function (l) {
      return lowerAll.indexOf(l) !== -1;
    });

    const avgLen = sentences.length > 0 ? Math.round(wordCount / sentences.length) : wordCount;
    const grammarScore = Math.max(45, Math.min(96, 92 - issues.length * 9));
    const uniqueWords = Object.keys(
      words.reduce(function (acc, w) {
        const clean = w.toLowerCase().replace(/[^a-z']/g, '');
        if (clean) acc[clean] = 1;
        return acc;
      }, {})
    ).length;
    const lexicalRatio = wordCount > 0 ? uniqueWords / wordCount : 0;
    const vocabScore = Math.max(45, Math.min(95, Math.round(52 + lexicalRatio * 34 + usedLinkers.length * 4)));
    let naturalScore = 62;
    if (wordCount >= target * 0.75) naturalScore += 14;
    if (usedLinkers.length >= 2) naturalScore += 10;
    if (avgLen >= 7 && avgLen <= 22) naturalScore += 8;
    if (topRepeat) naturalScore -= 7;
    naturalScore = Math.max(45, Math.min(95, naturalScore));

    const vocabTips = [];
    if (usedLinkers.length === 0) {
      vocabTips.push('Bog‘lovchi so‘zlardan foydalaning: however, although, therefore, for example.');
    } else {
      vocabTips.push('Bog‘lovchi so‘zlar ishlatilgan: ' + usedLinkers.slice(0, 4).join(', ') + '.');
    }
    if (topRepeat) {
      vocabTips.push('"' + topRepeat.word + '" so‘zi ' + topRepeat.count + ' marta takrorlangan — sinonim bilan almashtiring.');
    }
    if (wordCount < target) {
      vocabTips.push('Hajm maqsaddan kam (' + wordCount + '/' + target + ' so‘z). Yana 1–2 ta misol qo‘shing.');
    }

    const naturalTips = [];
    if (sentences.length <= 1 && wordCount > 24) {
      naturalTips.push('Uzoq matnni 2–3 ta aniqroq gapga bo‘ling — o‘qilishi osonlashadi.');
    } else {
      naturalTips.push('O‘rtacha gap uzunligi: ' + avgLen + ' so‘z (' + sentences.length + ' ta gap).');
    }
    if (avgLen < 6 && sentences.length >= 3) {
      naturalTips.push('Ayrim qisqa gaplarni "because / which / while" bilan birlashtiring.');
    } else {
      naturalTips.push('Fikr ketma-ketligi tushunarli. Yana chuqurroq tahlil uchun AI endpoint ulanadi.');
    }

    return {
      scores: {
        grammar: grammarScore,
        vocab: vocabScore,
        natural: naturalScore
      },
      grammar: issues.length > 0 ? issues.join(' ') : 'Keng tarqalgan qo‘pol grammatik xatolar topilmadi. Ajoyib!',
      vocab: vocabTips.join(' '),
      natural: naturalTips.join(' '),
      uzSummary:
        'Lokal tahlil ' + wordCount + ' ta so‘z va ' + sentences.length + ' ta gapni tekshirdi. ' +
        (issues.length > 0
          ? issues.length + ' ta eʼtibor berish kerak bo‘lgan nuqta topildi.'
          : 'Asosiy qoidalar yaxshi qo‘llangan.') +
        ' Chuqur AI tahlil uchun server endpoint ulanmagan (quyida ko‘rsatma bor).',
      rewrite: rewritten
    };
  }

  async function requestAiCheck(payload) {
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
          task: 'writing_check',
          level: payload.level,
          prompt: payload.promptTitle,
          text: payload.text,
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

  function renderWriting(container, ctx) {
    const ui = App.ui;
    const data = App.data;
    const store = App.store;
    const tg = App.telegram;

    const firstPrompt = data.WRITING_PROMPTS[0];
    const wState = ctx.state || {
      mode: 'editor', // 'editor' | 'history'
      level: firstPrompt ? firstPrompt.level : 'B1',
      promptId: firstPrompt ? firstPrompt.id : '',
      text: '',
      checking: false,
      errorMsg: '',
      feedback: null,
      feedbackSource: 'local',
      lastSavedId: ''
    };
    ctx.setState(wState);

    const hasEndpoint = Boolean(data.AI_CONFIG && data.AI_CONFIG.endpoint);

    const historyBtn = ui.el('button', 'icon-btn' + (wState.mode === 'history' ? ' is-active' : ''));
    historyBtn.type = 'button';
    historyBtn.id = 'writing-history-toggle';
    historyBtn.setAttribute('aria-label', wState.mode === 'history' ? 'Yozishga qaytish' : 'Saqlangan qoralamalar');
    historyBtn.appendChild(ui.icon(wState.mode === 'history' ? 'edit' : 'history', 19));
    historyBtn.addEventListener('click', function () {
      tg.hapticSelect();
      wState.mode = wState.mode === 'history' ? 'editor' : 'history';
      renderWriting(container, ctx);
    });

    ui.setHeader({
      eyebrow: 'AI Writing Lab',
      title: wState.mode === 'history' ? 'Qoralamalar tarixi' : 'Yozish laboratoriyasi',
      actions: [historyBtn]
    });

    ui.clear(container);

    // HISTORY VIEW
    if (wState.mode === 'history') {
      ui.setPrimaryCta({
        visible: true,
        label: 'Yangi matn yozish',
        icon: 'edit',
        onClick: function () {
          tg.hapticSelect();
          wState.mode = 'editor';
          wState.text = '';
          wState.feedback = null;
          wState.errorMsg = '';
          renderWriting(container, ctx);
        }
      });

      const drafts = store.getWritingDrafts();
      if (drafts.length === 0) {
        container.appendChild(
          ui.buildStateCard({
            icon: 'history',
            title: 'Hali saqlangan matnlar yo‘q',
            desc: 'Matn yozib "Tekshirish va saqlash" tugmasini bossangiz, barcha natijalar shu yerda saqlanadi.',
            actionLabel: 'Yozishni boshlash',
            onAction: function () {
              wState.mode = 'editor';
              renderWriting(container, ctx);
            }
          })
        );
        return;
      }

      container.appendChild(ui.el('p', 'section-label', 'Saqlangan qoralamalar: ' + drafts.length + ' ta'));
      const list = ui.el('div', 'rules-list');
      drafts.forEach(function (draft, idx) {
        const card = ui.el('article', 'draft-card');
        ui.tagStagger(card, idx);

        const head = ui.el('div', 'rule-head');
        const left = ui.el('div', 'level-badge-row');
        left.appendChild(ui.el('span', 'level-pill', draft.level || 'B1'));
        left.appendChild(ui.el('span', 'rule-title', draft.promptTitle || 'Erkin mavzu'));
        head.appendChild(left);
        head.appendChild(ui.el('span', 'mini-tag is-saved', (draft.wordCount || 0) + ' so‘z'));
        card.appendChild(head);

        card.appendChild(ui.el('p', 'draft-preview', draft.text));

        const actionsRow = ui.el('div', 'draft-actions-row');
        const openBtn = ui.el('button', 'btn-secondary btn-inline', 'Ochish');
        openBtn.type = 'button';
        openBtn.addEventListener('click', function () {
          tg.hapticSelect();
          wState.mode = 'editor';
          wState.level = draft.level || 'B1';
          wState.promptId = draft.promptId || '';
          wState.text = draft.text || '';
          wState.feedback = draft.feedback || null;
          wState.feedbackSource = draft.source || 'local';
          wState.errorMsg = '';
          renderWriting(container, ctx);
        });

        const delBtn = ui.el('button', 'btn-ghost btn-inline', 'O‘chirish');
        delBtn.type = 'button';
        delBtn.addEventListener('click', async function () {
          const res = await store.deleteWritingDraft(draft.id);
          if (!res.ok) {
            ui.showBanner(res.error || 'O‘chirib bo‘lmadi.', 'error');
            return;
          }
          tg.hapticImpact('light');
          ui.showBanner('Qoralama o‘chirildi.', 'success');
          renderWriting(container, ctx);
        });

        actionsRow.appendChild(openBtn);
        actionsRow.appendChild(delBtn);
        card.appendChild(actionsRow);
        list.appendChild(card);
      });
      container.appendChild(list);
      return;
    }

    // EDITOR VIEW
    const promptsForLevel = data.getWritingPromptsByLevel(wState.level);
    let activePrompt = promptsForLevel.find(function (p) { return p.id === wState.promptId; }) || promptsForLevel[0] || null;
    if (activePrompt) {
      wState.promptId = activePrompt.id;
    }

    // Mode status pill (honest, never fake AI)
    const statusRow = ui.el('div', 'section-row');
    const modeBadge = ui.el('span', 'mode-badge' + (hasEndpoint ? ' is-live' : ''));
    modeBadge.appendChild(ui.icon(hasEndpoint ? 'check' : 'spark', 13));
    modeBadge.appendChild(
      ui.el('span', '', hasEndpoint ? 'AI endpoint ulangan' : 'Lokal tahlil rejimi')
    );
    statusRow.appendChild(modeBadge);
    statusRow.appendChild(
      ui.el('span', 'section-meta', store.getWritingDrafts().length + ' ta saqlangan')
    );
    container.appendChild(statusRow);

    // Level selector chips
    const levelChips = ui.el('div', 'chip-scroll');
    data.LEVELS.forEach(function (lvl) {
      const chip = ui.el('button', 'chip' + (wState.level === lvl.id ? ' is-active' : ''), lvl.id);
      chip.type = 'button';
      chip.setAttribute('data-writing-level', lvl.id);
      chip.addEventListener('click', function () {
        tg.hapticSelect();
        wState.level = lvl.id;
        const nextList = data.getWritingPromptsByLevel(lvl.id);
        wState.promptId = nextList[0] ? nextList[0].id : '';
        renderWriting(container, ctx);
      });
      levelChips.appendChild(chip);
    });
    container.appendChild(levelChips);

    // Prompt Card
    if (activePrompt) {
      const pCard = ui.el('section', 'hero-card stagger-item');
      const pTop = ui.el('div', 'rule-head');
      pTop.appendChild(ui.el('span', 'editorial-kicker', wState.level + ' · Maqsad: ' + activePrompt.targetWords + ' so‘z'));
      if (promptsForLevel.length > 1) {
        const swapBtn = ui.el('button', 'btn-ghost btn-inline', 'Boshqa mavzu');
        swapBtn.type = 'button';
        swapBtn.style.minHeight = '36px';
        swapBtn.style.padding = '5px 10px';
        swapBtn.style.fontSize = '12.5px';
        swapBtn.addEventListener('click', function () {
          tg.hapticSelect();
          const curIdx = promptsForLevel.findIndex(function (p) { return p.id === activePrompt.id; });
          const next = promptsForLevel[(curIdx + 1) % promptsForLevel.length];
          wState.promptId = next.id;
          renderWriting(container, ctx);
        });
        pTop.appendChild(swapBtn);
      }
      pCard.appendChild(pTop);
      pCard.appendChild(ui.el('h2', 'detail-title', activePrompt.title));
      pCard.appendChild(ui.el('p', 'block-text', activePrompt.uzHint));
      pCard.appendChild(ui.el('span', 'rule-formula', 'Fokus: ' + activePrompt.focus));
      container.appendChild(pCard);
    }

    // Textarea + live counter
    const editorCard = ui.el('section', 'card');
    const textarea = ui.el('textarea', 'textarea-field is-tall');
    textarea.id = 'writing-input';
    textarea.placeholder = 'Inglizcha javobingizni shu yerga yozing...';
    textarea.setAttribute('aria-label', 'Inglizcha matn');
    textarea.value = wState.text;
    editorCard.appendChild(textarea);

    const metaBar = ui.el('div', 'writing-meta-bar');
    const wordCounter = ui.el('span', '', '');
    const charCounter = ui.el('span', '', '');
    metaBar.appendChild(wordCounter);
    metaBar.appendChild(charCounter);
    editorCard.appendChild(metaBar);

    const targetWords = (activePrompt && activePrompt.targetWords) || 80;
    const progressWrap = ui.el('div', '');
    progressWrap.style.marginTop = '8px';
    const progressTrack = ui.el('div', 'progress-track');
    const progressFill = ui.el('div', 'progress-fill');
    progressTrack.appendChild(progressFill);
    progressWrap.appendChild(progressTrack);
    editorCard.appendChild(progressWrap);

    function syncCounters() {
      const wc = countWords(textarea.value);
      const cc = textarea.value.length;
      const pct = Math.min(100, Math.round((wc / targetWords) * 100));
      wordCounter.textContent = wc + ' / ' + targetWords + ' so‘z';
      charCounter.textContent = cc + ' belgi';
      progressFill.classList.toggle('is-success', wc >= targetWords);
      progressFill.style.transform = 'scaleX(' + (pct / 100).toFixed(3) + ')';
    }
    syncCounters();

    textarea.addEventListener('input', function () {
      wState.text = textarea.value;
      if (wState.errorMsg) {
        wState.errorMsg = '';
        const errNode = editorCard.querySelector('.note-feedback.is-error');
        if (errNode) errNode.remove();
      }
      syncCounters();
    });

    if (wState.errorMsg) {
      editorCard.appendChild(ui.el('p', 'note-feedback is-error', wState.errorMsg));
    }

    container.appendChild(editorCard);

    // Loading state while analyzing
    if (wState.checking) {
      container.appendChild(ui.buildSkeletonCards(2));
    } else if (wState.feedback) {
      // Structured feedback card
      const fb = wState.feedback;
      const fbCard = ui.el('section', 'card stagger-item');
      const fbHead = ui.el('div', 'rule-head');
      const heading = ui.el('h3', 'block-heading');
      heading.style.margin = '0';
      heading.appendChild(ui.icon('spark', 16));
      heading.appendChild(ui.el('span', '', wState.feedbackSource === 'ai' ? 'AI Tahlil natijasi' : 'Lokal tahlil natijasi'));
      fbHead.appendChild(heading);
      fbCard.appendChild(fbHead);

      if (fb.scores) {
        const sRow = ui.el('div', 'writing-score-row');
        sRow.style.marginTop = '12px';
        [
          { label: 'Grammatika', val: fb.scores.grammar },
          { label: 'Lug‘at', val: fb.scores.vocab },
          { label: 'Tabiiylik', val: fb.scores.natural }
        ].forEach(function (item) {
          const box = ui.el('div', 'score-mini');
          box.appendChild(ui.el('div', 'score-mini-num', (item.val || 0) + '%'));
          box.appendChild(ui.el('div', 'score-mini-label', item.label));
          sRow.appendChild(box);
        });
        fbCard.appendChild(sRow);
      }

      const blocks = [
        { title: 'Grammatika', body: fb.grammar },
        { title: 'Lug‘at va bog‘lovchilar', body: fb.vocab },
        { title: 'Tabiiylik', body: fb.natural },
        { title: 'O‘zbekcha xulosa', body: fb.uzSummary, ok: true }
      ];
      blocks.forEach(function (b) {
        if (!b.body) return;
        const block = ui.el('div', 'feedback-block' + (b.ok ? ' is-ok' : ''));
        block.style.marginTop = '10px';
        block.appendChild(ui.el('span', 'feedback-title', b.title));
        block.appendChild(ui.el('p', 'feedback-body', b.body));
        fbCard.appendChild(block);
      });

      if (fb.rewrite) {
        const rwBlock = ui.el('div', 'feedback-block');
        rwBlock.style.marginTop = '10px';
        rwBlock.appendChild(ui.el('span', 'feedback-title', 'Tozalangan variant'));
        rwBlock.appendChild(ui.el('p', 'feedback-body', fb.rewrite));
        const rwActions = ui.el('div', 'draft-actions-row');
        rwActions.style.marginTop = '8px';

        const copyBtn = ui.el('button', 'btn-secondary btn-inline');
        copyBtn.type = 'button';
        copyBtn.appendChild(ui.icon('copy', 15));
        copyBtn.appendChild(ui.el('span', '', 'Nusxalash'));
        copyBtn.addEventListener('click', async function () {
          const ok = await tg.copyText(fb.rewrite);
          if (ok) {
            tg.hapticNotification('success');
            ui.showBanner('Variant nusxalandi.', 'success');
          } else {
            ui.showBanner('Nusxalab bo‘lmadi — matnni qo‘lda belgilang.', 'error');
          }
        });
        rwActions.appendChild(copyBtn);
        rwBlock.appendChild(rwActions);
        fbCard.appendChild(rwBlock);
      }

      container.appendChild(fbCard);
    }

    // Honest AI setup box when endpoint isn't wired yet
    if (!hasEndpoint) {
      const infoBox = ui.el('div', 'endpoint-box');
      infoBox.appendChild(ui.el('strong', '', 'AI ulash holati: '));
      infoBox.appendChild(
        document.createTextNode('Hozir lokal tahlil ishlamoqda va qoralamalar saqlanadi. ')
      );
      infoBox.appendChild(ui.el('span', 'endpoint-code', 'api/ai.mjs'));
      infoBox.appendChild(document.createTextNode(' tayyor; Vercel deploydan keyin '));
      infoBox.appendChild(ui.el('span', 'endpoint-code', 'js/data.js > AI_CONFIG.endpoint'));
      infoBox.appendChild(document.createTextNode(' ni \'/api/ai\' ga o‘zgartiring. Kalitlar frontendga hech qachon yozilmaydi.'));
      container.appendChild(infoBox);
    }

    ui.setPrimaryCta({
      visible: true,
      label: wState.checking ? 'Tekshirilmoqda...' : 'Tekshirish va saqlash',
      icon: 'spark',
      disabled: wState.checking,
      onClick: async function () {
        if (wState.checking) return;
        const raw = textarea.value.trim();
        const maxChars = (data.AI_CONFIG && data.AI_CONFIG.maxChars) || 3500;
        if (raw.length < 12) {
          tg.hapticNotification('error');
          wState.errorMsg = 'Iltimos, kamida 12 belgili inglizcha gap yozing.';
          renderWriting(container, ctx);
          return;
        }
        if (raw.length > maxChars) {
          tg.hapticNotification('error');
          wState.errorMsg = 'Matn juda uzun (maksimum ' + maxChars + ' belgi).';
          renderWriting(container, ctx);
          return;
        }

        wState.text = raw;
        wState.errorMsg = '';
        wState.checking = true;
        renderWriting(container, ctx);

        let fbResult = null;
        let source = 'local';
        let aiWarning = '';

        const aiRes = await requestAiCheck({
          level: wState.level,
          promptTitle: activePrompt ? activePrompt.title : 'Erkin mavzu',
          text: raw
        });

        if (aiRes.ok && aiRes.feedback) {
          fbResult = aiRes.feedback;
          source = 'ai';
        } else {
          if (aiRes.error) aiWarning = aiRes.error;
          // Tiny visual rhythm pause so skeleton shimmer registers smoothly
          await new Promise(function (resolve) { setTimeout(resolve, 260); });
          fbResult = analyzeLocally(raw, activePrompt);
          source = 'local';
        }

        const saveRes = await store.saveWritingDraft({
          level: wState.level,
          promptId: activePrompt ? activePrompt.id : '',
          promptTitle: activePrompt ? activePrompt.title : 'Erkin mavzu',
          text: raw,
          wordCount: countWords(raw),
          feedback: fbResult,
          source: source
        });

        wState.checking = false;
        wState.feedback = fbResult;
        wState.feedbackSource = source;
        renderWriting(container, ctx);

        if (aiWarning) {
          ui.showBanner(aiWarning, 'error');
        } else if (!saveRes.ok) {
          ui.showBanner(saveRes.error || 'Tahlil tayyor, lekin saqlanmadi.', 'error');
        } else {
          tg.hapticNotification('success');
          ui.showBanner('Tekshirildi va qoralamalar tarixiga saqlandi!', 'success');
        }
      }
    });
  }

  App.screens = App.screens || {};
  App.screens.writing = renderWriting;
})(window);
