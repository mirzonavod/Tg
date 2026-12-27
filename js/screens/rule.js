(function (global) {
  'use strict';

  const App = (global.GrammarApp = global.GrammarApp || {});

  function renderRule(container, ctx) {
    const ui = App.ui;
    const data = App.data;
    const store = App.store;
    const tg = App.telegram;

    const ruleId = ctx.params && ctx.params.ruleId;
    const rule = data.getRuleById(ruleId);

    ui.clear(container);

    if (!rule) {
      ui.setHeader({
        eyebrow: 'Xatolik',
        title: 'Qoida topilmadi',
        actions: []
      });
      ui.setPrimaryCta({
        visible: true,
        label: 'Orqaga qaytish',
        icon: 'back',
        onClick: function () {
          ctx.goBack();
        }
      });
      container.appendChild(
        ui.buildStateCard({
          isError: true,
          icon: 'alert',
          title: 'Tanlangan qoida topilmadi',
          desc: 'Ushbu qoida mavjud emas yoki manzili noto‘g‘ri.',
          actionLabel: 'Asosiy sahifaga qaytish',
          onAction: function () {
            ctx.switchTab('home');
          }
        })
      );
      return;
    }

    const rState = ctx.state || {
      selfCheckSelected: null
    };
    ctx.setState(rState);

    let isBusy = false;

    function buildBookmarkAction() {
      const saved = store.isBookmarked(rule.id);
      const btn = ui.el('button', 'icon-btn' + (saved ? ' is-active' : ''));
      btn.type = 'button';
      btn.id = 'bookmark-toggle-btn';
      btn.setAttribute('aria-label', saved ? 'Saqlanganlardan olib tashlash' : 'Qoidani saqlash');
      btn.appendChild(ui.icon(saved ? 'bookmarkFilled' : 'bookmark', 20));
      btn.addEventListener('click', async function () {
        if (isBusy) return;
        isBusy = true;
        const res = await store.toggleBookmark(rule.id);
        isBusy = false;
        if (!res.ok) {
          tg.hapticNotification('error');
          ui.showBanner(res.error || 'Saqlab bo‘lmadi.', 'error');
          return;
        }
        tg.hapticImpact('light');
        ui.showBanner(
          res.bookmarked ? 'Qoida "Saqlangan" ro‘yxatiga qo‘shildi.' : 'Qoida saqlanganlardan olib tashlandi.',
          'success'
        );
        renderRule(container, ctx);
      });
      return btn;
    }

    ui.setHeader({
      eyebrow: rule.level + ' darajasi · Qoida',
      title: rule.title,
      actions: [buildBookmarkAction()]
    });

    function syncBottomButton() {
      const learned = store.isLearned(rule.id);
      ui.setPrimaryCta({
        visible: true,
        label: learned ? 'O‘rganilgan (Bekor qilish)' : 'O‘rgandim deb belgilash',
        icon: 'check',
        disabled: isBusy,
        onClick: async function () {
          if (isBusy) return;
          isBusy = true;
          ui.setPrimaryCta({
            visible: true,
            label: 'Saqlanmoqda...',
            icon: 'check',
            disabled: true
          });
          const res = await store.toggleLearned(rule.id);
          isBusy = false;
          if (!res.ok) {
            tg.hapticNotification('error');
            ui.showBanner(res.error || 'Saqlashda xatolik yuz berdi.', 'error');
            syncBottomButton();
            return;
          }
          tg.hapticNotification('success');
          ui.showBanner(
            res.learned
              ? 'Qoida o‘rganildi! Streak: ' + res.streak.current + ' kun.'
              : 'O‘rganilgan belgisi olib tashlandi.',
            'success'
          );
          renderRule(container, ctx);
        }
      });
    }

    syncBottomButton();

    // 1. Hero card
    const hero = ui.el('section', 'card detail-hero stagger-item');
    const meta = ui.el('div', 'detail-meta');
    meta.appendChild(ui.el('span', 'level-pill', rule.level));
    const ruleMistakes = store.getMistakeCountForRule(rule.id);
    if (ruleMistakes > 0) {
      meta.appendChild(ui.el('span', 'mini-tag is-danger', ruleMistakes + 'x xato'));
    }
    if (store.isLearned(rule.id)) {
      const lTag = ui.el('span', 'mini-tag is-learned');
      lTag.appendChild(ui.icon('check', 12));
      lTag.appendChild(ui.el('span', '', 'O‘rganilgan'));
      meta.appendChild(lTag);
    }
    if (store.isBookmarked(rule.id)) {
      const sTag = ui.el('span', 'mini-tag is-saved');
      sTag.appendChild(ui.icon('bookmarkFilled', 12));
      sTag.appendChild(ui.el('span', '', 'Saqlangan'));
      meta.appendChild(sTag);
    }
    hero.appendChild(meta);
    hero.appendChild(ui.el('h2', 'detail-title', rule.title));
    hero.appendChild(ui.el('div', 'formula-box', rule.formula));
    hero.appendChild(ui.el('p', 'rule-summary', rule.summary));
    container.appendChild(hero);

    // 2. Qoida
    const ruleCard = ui.el('section', 'card stagger-item');
    ruleCard.style.setProperty('--stagger', '1');
    const ruleHeading = ui.el('h3', 'block-heading');
    ruleHeading.appendChild(ui.icon('book', 16));
    ruleHeading.appendChild(ui.el('span', '', 'Qoida va tuzilishi'));
    ruleCard.appendChild(ruleHeading);
    ruleCard.appendChild(ui.el('p', 'block-text', rule.rule));
    container.appendChild(ruleCard);

    // 3. Foydalanishi
    const usageCard = ui.el('section', 'card stagger-item');
    usageCard.style.setProperty('--stagger', '2');
    const usageHeading = ui.el('h3', 'block-heading');
    usageHeading.appendChild(ui.icon('layers', 16));
    usageHeading.appendChild(ui.el('span', '', 'Qachon va nima uchun foydalaniladi'));
    usageCard.appendChild(usageHeading);
    const usageList = ui.el('ul', 'clean-list');
    rule.usage.forEach(function (u) {
      usageList.appendChild(ui.el('li', '', u));
    });
    usageCard.appendChild(usageList);
    container.appendChild(usageCard);

    // 4. Uchrashi
    const encCard = ui.el('section', 'card stagger-item');
    encCard.style.setProperty('--stagger', '3');
    const encHeading = ui.el('h3', 'block-heading');
    encHeading.appendChild(ui.icon('compass', 16));
    encHeading.appendChild(ui.el('span', '', 'Hayotda va imtihonda uchrashi'));
    encCard.appendChild(encHeading);
    const encList = ui.el('ul', 'clean-list');
    rule.encounters.forEach(function (item) {
      encList.appendChild(ui.el('li', '', item));
    });
    encCard.appendChild(encList);
    container.appendChild(encCard);

    // 5. Misollar va tuzoq/eslatma
    const exCard = ui.el('section', 'card stagger-item');
    exCard.style.setProperty('--stagger', '4');
    const exHeading = ui.el('h3', 'block-heading');
    exHeading.appendChild(ui.icon('spark', 16));
    exHeading.appendChild(ui.el('span', '', 'Misollar va muhim tuzoqlar'));
    exCard.appendChild(exHeading);

    const exList = ui.el('div', 'examples-list');
    rule.examples.forEach(function (ex) {
      const box = ui.el('div', 'example-box');
      box.appendChild(ui.el('p', 'example-en', ex.en));
      box.appendChild(ui.el('p', 'example-uz', ex.uz));
      exList.appendChild(box);
    });
    exCard.appendChild(exList);

    const tipBox = ui.el('div', 'tip-box');
    tipBox.style.marginTop = '12px';
    tipBox.appendChild(ui.el('strong', '', 'Muhim eslatma / istisno: '));
    tipBox.appendChild(document.createTextNode(rule.tip));
    exCard.appendChild(tipBox);
    container.appendChild(exCard);

    // 6. Tezkor o‘zini tekshirish (Quick Self-Check linked to all 45/45 rules)
    const checkQ = data.getQuizQuestionByRuleId(rule.id);
    if (checkQ) {
      const LETTERS = ['A', 'B', 'C', 'D'];
      const checkCard = ui.el('section', 'card stagger-item');
      checkCard.style.setProperty('--stagger', '5');
      const checkHeading = ui.el('h3', 'block-heading');
      checkHeading.appendChild(ui.icon('target', 16));
      checkHeading.appendChild(ui.el('span', '', 'Tezkor o‘zini tekshirish'));
      checkCard.appendChild(checkHeading);
      checkCard.appendChild(ui.el('p', 'quiz-question', checkQ.question));

      const optsWrap = ui.el('div', 'options-list');
      const answered = rState.selfCheckSelected !== null;

      checkQ.options.forEach(function (optText, idx) {
        let extra = '';
        if (answered) {
          if (idx === checkQ.correctIndex) extra = ' is-correct';
          else if (idx === rState.selfCheckSelected) extra = ' is-wrong';
        }
        const optBtn = ui.el('button', 'option-btn' + extra);
        optBtn.type = 'button';
        optBtn.disabled = answered;
        optBtn.appendChild(ui.el('span', 'option-letter', LETTERS[idx] || String(idx + 1)));
        optBtn.appendChild(ui.el('span', '', optText));
        if (answered && (idx === checkQ.correctIndex || idx === rState.selfCheckSelected)) {
          const mark = ui.el('span', 'option-mark');
          mark.appendChild(ui.icon(idx === checkQ.correctIndex ? 'check' : 'cross', 18));
          optBtn.appendChild(mark);
        }
        optBtn.addEventListener('click', async function () {
          if (answered) return;
          rState.selfCheckSelected = idx;
          const ok = idx === checkQ.correctIndex;
          if (ok) {
            await store.resolveMistake(checkQ.id);
            tg.hapticNotification('success');
          } else {
            await store.recordMistake(checkQ);
            tg.hapticNotification('error');
          }
          renderRule(container, ctx);
        });
        optsWrap.appendChild(optBtn);
      });
      checkCard.appendChild(optsWrap);

      if (answered) {
        const right = rState.selfCheckSelected === checkQ.correctIndex;
        const exp = ui.el('div', 'explanation-box ' + (right ? 'is-correct' : 'is-wrong'));
        exp.appendChild(
          ui.el(
            'strong',
            '',
            right ? 'To‘g‘ri! Qoidani to‘g‘ri qo‘lladingiz.' : 'Xato — savol "Xatolar banki" ga qo‘shildi.'
          )
        );
        exp.appendChild(ui.el('p', 'block-text', checkQ.explanation));
        const retryBtn = ui.el('button', 'btn-secondary btn-inline', 'Qayta urinish');
        retryBtn.type = 'button';
        retryBtn.addEventListener('click', function () {
          rState.selfCheckSelected = null;
          renderRule(container, ctx);
        });
        exp.appendChild(retryBtn);
        checkCard.appendChild(exp);
      }

      container.appendChild(checkCard);
    }

    // 7. Shaxsiy eslatma (empty / loading / error / success)
    const noteCard = ui.el('section', 'card');
    const noteHeading = ui.el('h3', 'block-heading');
    noteHeading.appendChild(ui.icon('edit', 16));
    noteHeading.appendChild(ui.el('span', '', 'Shaxsiy eslatmam'));
    noteCard.appendChild(noteHeading);

    const existingNote = store.getNote(rule.id);
    const textarea = ui.el('textarea', 'textarea-field');
    textarea.id = 'rule-note-input';
    textarea.placeholder = 'O‘zingiz uchun misol yoki eslab qolish qoidasini yozing...';
    textarea.setAttribute('aria-label', 'Shaxsiy eslatma');
    textarea.value = existingNote;
    noteCard.appendChild(textarea);

    const feedback = ui.el(
      'p',
      'note-feedback is-muted',
      existingNote
        ? 'Saqlangan eslatma (' + existingNote.length + ' belgi).'
        : 'Hali eslatma yozilmagan. Muhim fikrni yozib saqlashingiz mumkin.'
    );
    noteCard.appendChild(feedback);

    const noteActions = ui.el('div', 'note-actions');
    const saveNoteBtn = ui.el('button', 'btn-secondary btn-inline', 'Eslatmani saqlash');
    saveNoteBtn.type = 'button';
    saveNoteBtn.id = 'save-note-btn';

    const delNoteBtn = ui.el('button', 'btn-secondary btn-inline' + (existingNote ? '' : ' hidden'), 'O‘chirish');
    delNoteBtn.type = 'button';
    delNoteBtn.id = 'delete-note-btn';

    noteActions.appendChild(saveNoteBtn);
    noteActions.appendChild(delNoteBtn);
    noteCard.appendChild(noteActions);
    container.appendChild(noteCard);

    saveNoteBtn.addEventListener('click', async function () {
      if (isBusy) return;
      isBusy = true;
      saveNoteBtn.disabled = true;
      saveNoteBtn.textContent = 'Saqlanmoqda...';
      feedback.className = 'note-feedback is-muted';
      feedback.textContent = 'Tekshirilmoqda va saqlanmoqda...';

      const res = await store.saveNote(rule.id, textarea.value);
      isBusy = false;
      saveNoteBtn.disabled = false;
      saveNoteBtn.textContent = 'Eslatmani saqlash';

      if (!res.ok) {
        tg.hapticNotification('error');
        feedback.className = 'note-feedback is-error';
        feedback.textContent = res.error;
        return;
      }

      tg.hapticNotification('success');
      textarea.value = res.text;
      delNoteBtn.classList.remove('hidden');
      feedback.className = 'note-feedback is-success';
      feedback.textContent = 'Eslatma saqlandi (' + res.text.length + ' belgi).';
    });

    delNoteBtn.addEventListener('click', async function () {
      if (isBusy) return;
      isBusy = true;
      delNoteBtn.disabled = true;
      const res = await store.deleteNote(rule.id);
      isBusy = false;
      delNoteBtn.disabled = false;

      if (!res.ok) {
        tg.hapticNotification('error');
        feedback.className = 'note-feedback is-error';
        feedback.textContent = res.error;
        return;
      }

      tg.hapticImpact('light');
      textarea.value = '';
      delNoteBtn.classList.add('hidden');
      feedback.className = 'note-feedback is-muted';
      feedback.textContent = 'Eslatma o‘chirildi. Hali eslatma yozilmagan.';
    });
  }

  App.screens = App.screens || {};
  App.screens.rule = renderRule;
})(window);
