(function (global) {
  'use strict';

  const App = (global.GrammarApp = global.GrammarApp || {});

  function loadQuestionsForScope(scope) {
    const data = App.data;
    const store = App.store;
    if (scope === 'MISTAKES') {
      const mistakes = store.getMistakes();
      const qs = [];
      mistakes.forEach(function (m) {
        const q = data.getQuizQuestionById(m.questionId);
        if (q) qs.push(q);
      });
      return qs;
    }
    return data.getQuizQuestions(scope);
  }

  function renderQuiz(container, ctx) {
    const ui = App.ui;
    const data = App.data;
    const store = App.store;
    const tg = App.telegram;

    const initialScope = (ctx.params && ctx.params.scope) || 'ALL';
    if (!ctx.state) {
      ctx.setState({
        scope: initialScope,
        questions: loadQuestionsForScope(initialScope),
        index: 0,
        selectedIndex: null,
        answers: [], // { questionId, level, correct }
        finished: false,
        savingResult: false,
        saveError: '',
        saveSuccess: false,
        selectionError: '',
        resolvedCount: 0
      });
    }

    const qState = ctx.state;
    const LETTERS = ['A', 'B', 'C', 'D'];
    const currentMistakeCount = store.getMistakeCount();

    function switchScope(newScope) {
      tg.hapticSelect();
      qState.scope = newScope;
      qState.questions = loadQuestionsForScope(newScope);
      qState.index = 0;
      qState.selectedIndex = null;
      qState.answers = [];
      qState.finished = false;
      qState.savingResult = false;
      qState.saveError = '';
      qState.saveSuccess = false;
      qState.selectionError = '';
      qState.resolvedCount = 0;
      renderQuiz(container, ctx);
    }

    let eyebrow = 'Umumiy sinov testi';
    if (qState.scope === 'MISTAKES') eyebrow = 'Xatolar ustida ishlash';
    else if (qState.scope !== 'ALL') eyebrow = qState.scope + ' darajasi testi';

    ui.setHeader({
      eyebrow: eyebrow,
      title: qState.finished ? 'Test natijasi' : 'Grammatika sinovi',
      actions: []
    });

    ui.clear(container);

    // Scope selector chips (ALL, MISTAKES, A1-C2)
    const scopeChips = ui.el('div', 'chip-scroll');
    const scopes = [
      { key: 'ALL', label: 'Umumiy' },
      { key: 'MISTAKES', label: 'Xatolar (' + currentMistakeCount + ')', alert: currentMistakeCount > 0 }
    ];
    data.LEVELS.forEach(function (l) {
      scopes.push({ key: l.id, label: l.id });
    });

    scopes.forEach(function (s) {
      const cls = 'chip' + (s.alert ? ' is-alert' : '') + (qState.scope === s.key ? ' is-active' : '');
      const chip = ui.el('button', cls, s.label);
      chip.type = 'button';
      chip.setAttribute('data-quiz-scope', s.key);
      chip.addEventListener('click', function () {
        switchScope(s.key);
      });
      scopeChips.appendChild(chip);
    });
    container.appendChild(scopeChips);

    // Empty state (including clean Mistakes Bank empty state)
    if (!qState.questions || qState.questions.length === 0) {
      const isMistakeEmpty = qState.scope === 'MISTAKES';
      ui.setPrimaryCta({
        visible: true,
        label: 'Umumiy A1–C2 testni boshlash',
        icon: 'quiz',
        onClick: function () {
          switchScope('ALL');
        }
      });
      container.appendChild(
        ui.buildStateCard({
          icon: isMistakeEmpty ? 'check' : 'quiz',
          title: isMistakeEmpty ? 'Xatolar banki bo‘sh' : 'Savollar topilmadi',
          desc: isMistakeEmpty
            ? 'Zo‘r! Hozircha qayta ishlash uchun xato javoblar yo‘q. Istalgan testda xato qilsangiz, u shu yerga avtomatik tushadi.'
            : 'Tanlangan daraja uchun hozircha test savollari mavjud emas.',
          actionLabel: 'Umumiy testni ochish',
          onAction: function () {
            switchScope('ALL');
          }
        })
      );
      return;
    }

    // Loading state (skeleton shimmer — no frozen spinner!)
    if (qState.savingResult) {
      ui.setPrimaryCta({
        visible: true,
        label: 'Natija saqlanmoqda...',
        icon: 'check',
        disabled: true
      });
      container.appendChild(ui.buildSkeletonCards(2));
      return;
    }

    // Result screen
    if (qState.finished) {
      const total = qState.answers.length;
      const correctCount = qState.answers.filter(function (a) { return a.correct; }).length;
      const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      const bestRecord = qState.scope !== 'MISTAKES' ? store.getBestQuiz(qState.scope) : null;

      ui.setPrimaryCta({
        visible: true,
        label: qState.scope === 'MISTAKES' && store.getMistakeCount() === 0
          ? 'Umumiy testni boshlash'
          : 'Testni qayta ishlash',
        icon: 'refresh',
        onClick: function () {
          if (qState.scope === 'MISTAKES' && store.getMistakeCount() === 0) {
            switchScope('ALL');
          } else {
            switchScope(qState.scope);
          }
        }
      });

      const resCard = ui.el('section', 'hero-card result-hero stagger-item');
      resCard.appendChild(
        ui.el(
          'div',
          'editorial-kicker',
          qState.scope === 'MISTAKES'
            ? 'Xatolar tahlili'
            : qState.scope === 'ALL'
              ? 'Umumiy A1–C2 natija'
              : qState.scope + ' natijasi'
        )
      );
      resCard.appendChild(
        ui.buildRingDial(percent, correctCount + '/' + total, {
          large: true,
          isSuccess: percent >= 80
        })
      );
      resCard.appendChild(ui.el('div', 'result-score', correctCount + ' / ' + total));

      let verdict = 'Yaxshi boshlanish! Xato tushgan qoidalar "Xatolar banki" ga saqlandi.';
      if (qState.scope === 'MISTAKES' && qState.resolvedCount > 0) {
        verdict = qState.resolvedCount + ' ta zaif savol tozalandi! Qolganlari bo‘lsa yana urinib ko‘ring.';
      } else if (percent >= 85) {
        verdict = 'Aʼlo natija! Qoidalarni juda puxta o‘zlashtirgansiz.';
      } else if (percent >= 60) {
        verdict = 'Yaxshi natija! Xato chiqqan qoidalarni qayta sinab ko‘ring.';
      }
      resCard.appendChild(ui.el('p', 'block-text', verdict));

      if (bestRecord) {
        resCard.appendChild(
          ui.el('p', 'summary-sub', 'Eng yaxshi rekord: ' + bestRecord.score + '/' + bestRecord.total + ' (' + bestRecord.percent + '%)')
        );
      }

      if (qState.saveSuccess) {
        const okNote = ui.el('div', 'status-banner is-success');
        okNote.style.margin = '4px 0 0';
        okNote.style.width = '100%';
        okNote.appendChild(ui.icon('check', 18));
        okNote.appendChild(ui.el('span', 'status-banner-text', 'Natija va kunlik streak saqlandi.'));
        resCard.appendChild(okNote);
      } else if (qState.saveError) {
        const errNote = ui.el('div', 'status-banner is-error');
        errNote.style.margin = '4px 0 0';
        errNote.style.width = '100%';
        errNote.appendChild(ui.icon('alert', 18));
        errNote.appendChild(ui.el('span', 'status-banner-text', qState.saveError));
        resCard.appendChild(errNote);
      }

      container.appendChild(resCard);

      // Breakdown by CEFR level
      const breakdownCard = ui.el('section', 'card stagger-item');
      breakdownCard.style.setProperty('--stagger', '1');
      const bHead = ui.el('h3', 'block-heading');
      bHead.appendChild(ui.icon('layers', 16));
      bHead.appendChild(ui.el('span', '', 'Darajalar bo‘yicha tahlil'));
      breakdownCard.appendChild(bHead);

      const bList = ui.el('div', 'breakdown-list');
      data.LEVELS.forEach(function (lvl) {
        const lvlAnswers = qState.answers.filter(function (a) { return a.level === lvl.id; });
        if (lvlAnswers.length === 0) return;
        const lvlRight = lvlAnswers.filter(function (a) { return a.correct; }).length;
        const row = ui.el('div', 'breakdown-row');
        row.appendChild(ui.el('strong', '', lvl.id + ' — ' + lvl.name));
        row.appendChild(ui.el('span', '', lvlRight + ' / ' + lvlAnswers.length));
        bList.appendChild(row);
      });
      breakdownCard.appendChild(bList);
      container.appendChild(breakdownCard);

      if (store.getMistakeCount() > 0 && qState.scope !== 'MISTAKES') {
        const fixBtn = ui.el('button', 'btn-secondary', 'Xatolarni hozir qayta ishlash (' + store.getMistakeCount() + ')');
        fixBtn.type = 'button';
        fixBtn.addEventListener('click', function () {
          switchScope('MISTAKES');
        });
        container.appendChild(fixBtn);
      }
      return;
    }

    // Active Question View
    const q = qState.questions[qState.index];
    const totalQ = qState.questions.length;
    const isAnswered = qState.selectedIndex !== null;
    const isLast = qState.index === totalQ - 1;
    const progressPct = Math.round(((qState.index + (isAnswered ? 1 : 0)) / totalQ) * 100);

    const progressCard = ui.el('section', 'card summary-card');
    const progRow = ui.el('div', 'quiz-progress-row');
    progRow.appendChild(ui.el('span', '', 'Savol ' + (qState.index + 1) + ' / ' + totalQ));
    progRow.appendChild(ui.el('span', 'level-pill', q.level + ' · ' + q.topic));
    progressCard.appendChild(progRow);
    progressCard.appendChild(ui.buildProgressBar(progressPct, false));
    container.appendChild(progressCard);

    const qCard = ui.el('section', 'card');
    qCard.appendChild(ui.el('h2', 'quiz-question', q.question));

    const optionsWrap = ui.el('div', 'options-list');
    q.options.forEach(function (optText, idx) {
      let extraClass = '';
      if (isAnswered) {
        if (idx === q.correctIndex) extraClass = ' is-correct';
        else if (idx === qState.selectedIndex) extraClass = ' is-wrong';
      }

      const optBtn = ui.el('button', 'option-btn' + extraClass);
      optBtn.type = 'button';
      optBtn.setAttribute('data-option-index', String(idx));
      optBtn.disabled = isAnswered;

      optBtn.appendChild(ui.el('span', 'option-letter', LETTERS[idx] || String(idx + 1)));
      optBtn.appendChild(ui.el('span', '', optText));

      if (isAnswered && (idx === q.correctIndex || idx === qState.selectedIndex)) {
        const mark = ui.el('span', 'option-mark');
        mark.appendChild(ui.icon(idx === q.correctIndex ? 'check' : 'cross', 18));
        optBtn.appendChild(mark);
      }

      optBtn.addEventListener('click', async function () {
        if (isAnswered) return;
        qState.selectedIndex = idx;
        qState.selectionError = '';
        const isCorrect = idx === q.correctIndex;
        qState.answers.push({
          questionId: q.id,
          level: q.level,
          correct: isCorrect
        });

        if (isCorrect) {
          if (qState.scope === 'MISTAKES') {
            await store.resolveMistake(q.id);
            qState.resolvedCount += 1;
          }
          tg.hapticNotification('success');
        } else {
          await store.recordMistake(q);
          tg.hapticNotification('error');
        }

        renderQuiz(container, ctx);
      });

      optionsWrap.appendChild(optBtn);
    });
    qCard.appendChild(optionsWrap);

    if (qState.selectionError) {
      const selErr = ui.el('div', 'status-banner is-error');
      selErr.style.margin = '12px 0 0';
      selErr.appendChild(ui.icon('alert', 18));
      selErr.appendChild(ui.el('span', 'status-banner-text', qState.selectionError));
      qCard.appendChild(selErr);
    }

    if (isAnswered) {
      const rightSelected = qState.selectedIndex === q.correctIndex;
      const expBox = ui.el('div', 'explanation-box ' + (rightSelected ? 'is-correct' : 'is-wrong'));
      expBox.appendChild(
        ui.el(
          'strong',
          '',
          rightSelected
            ? (qState.scope === 'MISTAKES' ? 'To‘g‘ri! Xatolar bankidan olib tashlandi.' : 'To‘g‘ri javob! Izoh:')
            : 'Noto‘g‘ri (' + LETTERS[q.correctIndex] + ' to‘g‘ri). "Xatolar banki" ga saqlandi:'
        )
      );
      expBox.appendChild(ui.el('p', 'block-text', q.explanation));

      if (q.ruleId && data.getRuleById(q.ruleId)) {
        const openRuleBtn = ui.el('button', 'btn-secondary btn-inline', 'Shu qoidani ochish');
        openRuleBtn.type = 'button';
        openRuleBtn.addEventListener('click', function () {
          tg.hapticSelect();
          ctx.navigate('rule', { ruleId: q.ruleId });
        });
        expBox.appendChild(openRuleBtn);
      }

      qCard.appendChild(expBox);
    }

    container.appendChild(qCard);

    ui.setPrimaryCta({
      visible: true,
      label: isLast ? 'Natijani ko‘rish' : 'Keyingi savol',
      icon: isLast ? 'check' : 'chevronRight',
      onClick: async function () {
        if (!isAnswered) {
          tg.hapticNotification('error');
          qState.selectionError = 'Avval javob variantlaridan birini tanlang.';
          renderQuiz(container, ctx);
          return;
        }

        if (!isLast) {
          tg.hapticSelect();
          qState.index += 1;
          qState.selectedIndex = null;
          qState.selectionError = '';
          renderQuiz(container, ctx);
          return;
        }

        qState.savingResult = true;
        renderQuiz(container, ctx);

        const rightCount = qState.answers.filter(function (a) { return a.correct; }).length;
        const saveRes = await store.saveQuizResult(qState.scope, rightCount, qState.answers.length);
        qState.savingResult = false;
        qState.finished = true;
        if (saveRes.ok) {
          qState.saveSuccess = true;
          qState.saveError = '';
          tg.hapticNotification('success');
        } else {
          qState.saveSuccess = false;
          qState.saveError = saveRes.error || 'Natijani saqlab bo‘lmadi.';
          tg.hapticNotification('error');
        }
        renderQuiz(container, ctx);
      }
    });
  }

  App.screens = App.screens || {};
  App.screens.quiz = renderQuiz;
})(window);
