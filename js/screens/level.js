(function (global) {
  'use strict';

  const App = (global.GrammarApp = global.GrammarApp || {});

  function renderLevel(container, ctx) {
    const ui = App.ui;
    const data = App.data;
    const store = App.store;
    const tg = App.telegram;

    const levelId = ctx.params && ctx.params.levelId;
    const level = data.getLevelById(levelId);

    ui.clear(container);

    if (!level) {
      ui.setHeader({
        eyebrow: 'Xatolik',
        title: 'Daraja topilmadi',
        actions: []
      });
      ui.setPrimaryCta({
        visible: true,
        label: 'Asosiy sahifaga qaytish',
        icon: 'back',
        onClick: function () {
          ctx.goBack();
        }
      });
      container.appendChild(
        ui.buildStateCard({
          isError: true,
          icon: 'alert',
          title: 'Bunday daraja topilmadi',
          desc: 'Tanlangan CEFR darajasi mavjud emas. Asosiy ro‘yxatga qayting.',
          actionLabel: 'Asosiy sahifaga qaytish',
          onAction: function () {
            ctx.switchTab('home');
          }
        })
      );
      return;
    }

    const screenState = ctx.state || { filter: 'all' }; // 'all' | 'unlearned' | 'learned' | 'saved'
    ctx.setState(screenState);

    const rules = data.getRulesByLevel(level.id);
    const learnedInLevel = rules.filter(function (r) {
      return store.isLearned(r.id);
    }).length;
    const pct = rules.length > 0 ? Math.round((learnedInLevel / rules.length) * 100) : 0;

    ui.setHeader({
      eyebrow: level.id + ' darajasi',
      title: level.name,
      actions: []
    });

    ui.setPrimaryCta({
      visible: true,
      label: level.id + ' bo‘yicha sinov testi',
      icon: 'quiz',
      onClick: function () {
        tg.hapticImpact('medium');
        ctx.navigate('quiz', { scope: level.id });
      }
    });

    // Editorial level hero card with ring dial
    const hero = ui.el('section', 'hero-card stagger-item');
    const heroContent = ui.el('div', 'hero-content');
    const heroText = ui.el('div', 'hero-text');
    heroText.appendChild(ui.el('div', 'editorial-kicker', level.id + ' · ' + rules.length + ' qoida'));
    heroText.appendChild(ui.el('h2', 'display-headline', level.name));
    heroText.appendChild(ui.el('p', 'hero-sub', level.shortDesc));

    const bestLevel = store.getBestQuiz(level.id);
    heroText.appendChild(
      ui.el(
        'p',
        'hero-sub',
        bestLevel ? 'Eng yaxshi test: ' + bestLevel.percent + '%' : 'Test hali yechilmagan'
      )
    );

    heroContent.appendChild(heroText);
    heroContent.appendChild(
      ui.buildRingDial(pct, learnedInLevel + '/' + rules.length, {
        isSuccess: rules.length > 0 && learnedInLevel === rules.length
      })
    );
    hero.appendChild(heroContent);
    container.appendChild(hero);

    if (rules.length > 0 && learnedInLevel === rules.length) {
      const successBanner = ui.el('div', 'status-banner is-success');
      successBanner.style.margin = '0';
      successBanner.appendChild(ui.icon('check', 18));
      successBanner.appendChild(
        ui.el('span', 'status-banner-text', 'Tabriklaymiz! ' + level.id + ' darajasidagi barcha qoidalar o‘rganildi.')
      );
      container.appendChild(successBanner);
    }

    // Filter chips
    const chips = ui.el('div', 'chip-scroll');
    const filterItems = [
      { key: 'all', label: 'Barchasi (' + rules.length + ')' },
      { key: 'unlearned', label: 'Yangi' },
      { key: 'learned', label: 'O‘rganilgan' },
      { key: 'saved', label: 'Saqlangan' }
    ];

    const listHost = ui.el('div', 'rules-list');

    function renderRulesList() {
      ui.clear(listHost);
      const filtered = rules.filter(function (r) {
        if (screenState.filter === 'unlearned') return !store.isLearned(r.id);
        if (screenState.filter === 'learned') return store.isLearned(r.id);
        if (screenState.filter === 'saved') return store.isBookmarked(r.id);
        return true;
      });

      if (filtered.length === 0) {
        listHost.appendChild(
          ui.buildStateCard({
            icon: 'book',
            title: 'Bu filtrda qoidalar yo‘q',
            desc: 'Barcha ' + level.id + ' qoidalarini ko‘rish uchun filtrni o‘zgartiring.',
            actionLabel: 'Barcha qoidalarni ko‘rsatish',
            onAction: function () {
              tg.hapticSelect();
              screenState.filter = 'all';
              Array.prototype.forEach.call(chips.children, function (btn) {
                btn.classList.toggle('is-active', btn.getAttribute('data-filter') === 'all');
              });
              renderRulesList();
            }
          })
        );
        return;
      }

      filtered.forEach(function (rule, index) {
        const card = ui.el('button', 'rule-item');
        card.type = 'button';
        card.setAttribute('data-rule-id', rule.id);
        ui.tagStagger(card, index);

        const head = ui.el('div', 'rule-head');
        const rowLeft = ui.el('div', 'level-badge-row');
        rowLeft.appendChild(ui.el('span', 'level-pill', String(index + 1).padStart(2, '0')));
        rowLeft.appendChild(ui.el('span', 'rule-title', rule.title));
        head.appendChild(rowLeft);

        const badges = ui.el('div', 'rule-badges');
        const errCount = store.getMistakeCountForRule(rule.id);
        if (errCount > 0) {
          badges.appendChild(ui.el('span', 'mini-tag is-danger', errCount + 'x'));
        }
        if (store.isLearned(rule.id)) {
          const lTag = ui.el('span', 'mini-tag is-learned');
          lTag.appendChild(ui.icon('check', 12));
          badges.appendChild(lTag);
        }
        if (store.isBookmarked(rule.id)) {
          const sTag = ui.el('span', 'mini-tag is-saved');
          sTag.appendChild(ui.icon('bookmarkFilled', 12));
          badges.appendChild(sTag);
        }
        const chev = ui.el('span', 'chevron-hint');
        chev.appendChild(ui.icon('chevronRight', 18));
        badges.appendChild(chev);
        head.appendChild(badges);

        card.appendChild(head);
        card.appendChild(ui.el('div', 'rule-formula', rule.formula));
        card.appendChild(ui.el('p', 'rule-summary', rule.summary));

        card.addEventListener('click', function () {
          tg.hapticSelect();
          ctx.navigate('rule', { ruleId: rule.id });
        });

        listHost.appendChild(card);
      });
    }

    filterItems.forEach(function (item) {
      const btn = ui.el('button', 'chip' + (screenState.filter === item.key ? ' is-active' : ''), item.label);
      btn.type = 'button';
      btn.setAttribute('data-filter', item.key);
      btn.addEventListener('click', function () {
        tg.hapticSelect();
        screenState.filter = item.key;
        Array.prototype.forEach.call(chips.children, function (c) {
          c.classList.toggle('is-active', c.getAttribute('data-filter') === item.key);
        });
        renderRulesList();
      });
      chips.appendChild(btn);
    });

    container.appendChild(chips);
    container.appendChild(listHost);
    renderRulesList();
  }

  App.screens = App.screens || {};
  App.screens.level = renderLevel;
})(window);
