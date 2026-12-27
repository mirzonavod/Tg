(function (global) {
  'use strict';

  const App = (global.GrammarApp = global.GrammarApp || {});

  function buildThemeToggleButton() {
    const tg = App.telegram;
    const isDark = tg.getActiveTheme() === 'dark';
    const btn = App.ui.el('button', 'icon-btn');
    btn.type = 'button';
    btn.id = 'theme-toggle-btn';
    btn.setAttribute('aria-label', isDark ? 'Yorug‘ rejimga o‘tish' : 'Qorong‘i rejimga o‘tish');
    btn.appendChild(App.ui.icon(isDark ? 'sun' : 'moon', 19));
    btn.addEventListener('click', function () {
      tg.hapticSelect();
      const next = tg.toggleTheme();
      App.ui.clear(btn);
      btn.appendChild(App.ui.icon(next === 'dark' ? 'sun' : 'moon', 19));
      btn.setAttribute('aria-label', next === 'dark' ? 'Yorug‘ rejimga o‘tish' : 'Qorong‘i rejimga o‘tish');
    });
    return btn;
  }

  function buildBackupButton(onRestored) {
    const btn = App.ui.el('button', 'icon-btn');
    btn.type = 'button';
    btn.id = 'backup-btn';
    btn.setAttribute('aria-label', 'Zaxira nusxa (Export / Backup)');
    btn.appendChild(App.ui.icon('download', 19));
    btn.addEventListener('click', function () {
      App.telegram.hapticSelect();
      if (App.backup && typeof App.backup.open === 'function') {
        App.backup.open({ onRestored: onRestored });
      }
    });
    return btn;
  }

  function renderHome(container, ctx) {
    const ui = App.ui;
    const data = App.data;
    const store = App.store;
    const tg = App.telegram;

    const screenState = ctx.state || {
      query: '',
      filter: 'all' // 'all' | 'saved' | 'learned'
    };
    ctx.setState(screenState);

    ui.setHeader({
      eyebrow: 'A1 – C2 · Editorial Studio',
      title: data.TEXTS.appTitle,
      actions: [
        buildBackupButton(function () {
          renderHome(container, ctx);
        }),
        buildThemeToggleButton()
      ]
    });

    const mistakeCount = store.getMistakeCount();
    ui.setPrimaryCta({
      visible: true,
      label: mistakeCount > 0 ? 'Xatolar ustida ishlash (' + mistakeCount + ')' : data.TEXTS.generalQuizLabel,
      icon: mistakeCount > 0 ? 'target' : 'quiz',
      onClick: function () {
        tg.hapticImpact('medium');
        ctx.switchTab('quiz', { scope: mistakeCount > 0 ? 'MISTAKES' : 'ALL' });
      }
    });

    function buildRuleItem(rule, idx) {
      const btn = ui.el('button', 'rule-item');
      btn.type = 'button';
      btn.setAttribute('data-rule-id', rule.id);
      ui.tagStagger(btn, idx);

      const head = ui.el('div', 'rule-head');
      const left = ui.el('div', 'level-badge-row');
      left.appendChild(ui.el('span', 'level-pill', rule.level));
      left.appendChild(ui.el('span', 'rule-title', rule.title));

      const right = ui.el('div', 'rule-badges');
      const errCount = store.getMistakeCountForRule(rule.id);
      if (errCount > 0) {
        const mTag = ui.el('span', 'mini-tag is-danger', errCount + 'x');
        right.appendChild(mTag);
      }
      if (store.isLearned(rule.id)) {
        const tag = ui.el('span', 'mini-tag is-learned');
        tag.appendChild(ui.icon('check', 12));
        right.appendChild(tag);
      }
      if (store.isBookmarked(rule.id)) {
        const tag = ui.el('span', 'mini-tag is-saved');
        tag.appendChild(ui.icon('bookmarkFilled', 12));
        right.appendChild(tag);
      }
      const chev = ui.el('span', 'chevron-hint');
      chev.appendChild(ui.icon('chevronRight', 18));
      right.appendChild(chev);

      head.appendChild(left);
      head.appendChild(right);

      btn.appendChild(head);
      btn.appendChild(ui.el('div', 'rule-formula', rule.formula));
      btn.appendChild(ui.el('p', 'rule-summary', rule.summary));

      btn.addEventListener('click', function () {
        tg.hapticSelect();
        ctx.navigate('rule', { ruleId: rule.id });
      });

      return btn;
    }

    function renderListArea(listHost) {
      ui.clear(listHost);

      const q = screenState.query.trim().toLowerCase();
      if (q.length > 160) {
        listHost.appendChild(
          ui.buildStateCard({
            isError: true,
            icon: 'alert',
            title: 'Qidiruv matni juda uzun',
            desc: 'Iltimos, qidirish uchun qisqaroq kalit so‘z yoki mavzu nomini kiriting.',
            actionLabel: 'Qidiruvni tozalash',
            onAction: function () {
              screenState.query = '';
              renderHome(container, ctx);
            }
          })
        );
        return;
      }

      const showFilteredRules = q.length > 0 || screenState.filter !== 'all';

      if (!showFilteredRules) {
        const secRow = ui.el('div', 'section-row');
        secRow.appendChild(ui.el('p', 'section-label', 'CEFR darajalari'));
        secRow.appendChild(ui.el('span', 'section-meta', 'A1 – C2 · ' + data.RULES.length + ' qoida'));
        listHost.appendChild(secRow);

        const levelsWrap = ui.el('div', 'levels-list');
        data.LEVELS.forEach(function (lvl, idx) {
          const rules = data.getRulesByLevel(lvl.id);
          const learnedInLevel = rules.filter(function (r) {
            return store.isLearned(r.id);
          }).length;
          const pct = rules.length > 0 ? Math.round((learnedInLevel / rules.length) * 100) : 0;

          const card = ui.el('button', 'level-card');
          card.type = 'button';
          card.setAttribute('data-level-id', lvl.id);
          ui.tagStagger(card, idx);

          const head = ui.el('div', 'level-head');
          const badgeRow = ui.el('div', 'level-badge-row');
          badgeRow.appendChild(ui.el('span', 'level-pill', lvl.id));
          badgeRow.appendChild(ui.el('span', 'level-name', lvl.name));
          head.appendChild(badgeRow);

          const rightMeta = ui.el('div', 'rule-badges');
          if (pct === 100 && rules.length > 0) {
            const doneTag = ui.el('span', 'mini-tag is-learned');
            doneTag.appendChild(ui.icon('check', 12));
            rightMeta.appendChild(doneTag);
          }
          const chev = ui.el('span', 'chevron-hint');
          chev.appendChild(ui.icon('chevronRight', 18));
          rightMeta.appendChild(chev);
          head.appendChild(rightMeta);

          card.appendChild(head);
          card.appendChild(ui.el('p', 'level-desc', lvl.shortDesc));
          card.appendChild(ui.buildProgressBar(pct, pct === 100 && rules.length > 0));

          const meta = ui.el('div', 'level-meta-row');
          meta.appendChild(ui.el('span', '', learnedInLevel + ' / ' + rules.length + ' o‘rganildi'));
          meta.appendChild(ui.el('span', '', pct + '%'));
          card.appendChild(meta);

          card.addEventListener('click', function () {
            tg.hapticSelect();
            ctx.navigate('level', { levelId: lvl.id });
          });

          levelsWrap.appendChild(card);
        });

        listHost.appendChild(levelsWrap);
        return;
      }

      const matched = data.RULES.filter(function (rule) {
        if (screenState.filter === 'saved' && !store.isBookmarked(rule.id)) return false;
        if (screenState.filter === 'learned' && !store.isLearned(rule.id)) return false;
        if (!q) return true;
        const haystack = [
          rule.level,
          rule.title,
          rule.formula,
          rule.summary,
          rule.rule,
          rule.usage.join(' '),
          rule.encounters.join(' ')
        ]
          .join(' ')
          .toLowerCase();
        return haystack.indexOf(q) !== -1;
      });

      if (matched.length === 0) {
        let emptyTitle = 'Mos qoidalar topilmadi';
        let emptyDesc = 'Boshqa kalit so‘z bilan qidirib ko‘ring yoki filtrlarni tiklang.';
        if (screenState.filter === 'saved' && !q) {
          emptyTitle = 'Saqlangan qoidalar yo‘q';
          emptyDesc = 'Istalgan qoidani ochib, yuqoridagi belgi orqali saqlab qo‘yishingiz mumkin.';
        } else if (screenState.filter === 'learned' && !q) {
          emptyTitle = 'Hali o‘rganilgan qoidalar yo‘q';
          emptyDesc = 'Biror darajani ochib, qoidani o‘qib chiqqach "O‘rgandim" tugmasini bosing.';
        }
        listHost.appendChild(
          ui.buildStateCard({
            icon: 'search',
            title: emptyTitle,
            desc: emptyDesc,
            actionLabel: 'Barcha darajalarga qaytish',
            onAction: function () {
              tg.hapticSelect();
              screenState.query = '';
              screenState.filter = 'all';
              renderHome(container, ctx);
            }
          })
        );
        return;
      }

      listHost.appendChild(ui.el('p', 'section-label', 'Topilgan qoidalar: ' + matched.length + ' ta'));
      const rulesWrap = ui.el('div', 'rules-list');
      matched.forEach(function (rule, idx) {
        rulesWrap.appendChild(buildRuleItem(rule, idx));
      });
      listHost.appendChild(rulesWrap);
    }

    ui.clear(container);

    // 1. Editorial Hero Card with crimson radial orb, geometric X mark & SVG Ring Dial
    const totalRules = data.RULES.length;
    const learnedCount = store.getLearnedCount();
    const savedCount = store.getBookmarkCount();
    const overallPct = totalRules > 0 ? Math.round((learnedCount / totalRules) * 100) : 0;
    const streak = store.getStreak();
    const bestGeneral = store.getBestQuiz('ALL');

    const hero = ui.el('section', 'hero-card stagger-item');
    const backdrop = ui.el('div', 'hero-backdrop');
    backdrop.appendChild(ui.el('div', 'hero-orb'));
    const geo = ui.el('div', 'hero-geo-mark');
    geo.appendChild(ui.icon('geoCross', 86));
    backdrop.appendChild(geo);
    hero.appendChild(backdrop);

    const heroContent = ui.el('div', 'hero-content');
    const heroText = ui.el('div', 'hero-text');
    const kicker = ui.el('div', 'editorial-kicker');
    kicker.appendChild(ui.el('span', 'editorial-dot'));
    kicker.appendChild(document.createTextNode('CEFR Mastery'));
    heroText.appendChild(kicker);

    const headline = ui.el('h2', 'display-headline');
    headline.appendChild(document.createTextNode('O‘zlashtirish '));
    headline.appendChild(ui.el('span', 'display-accent', 'holati'));
    heroText.appendChild(headline);

    const subBits = [learnedCount + ' / ' + totalRules + ' qoida'];
    if (bestGeneral) {
      subBits.push('Rekord: ' + bestGeneral.percent + '%');
    } else {
      subBits.push(savedCount + ' saqlangan');
    }
    heroText.appendChild(ui.el('p', 'hero-sub', subBits.join(' · ')));

    heroContent.appendChild(heroText);
    heroContent.appendChild(
      ui.buildRingDial(overallPct, 'tayyor', {
        isSuccess: learnedCount === totalRules && totalRules > 0
      })
    );
    hero.appendChild(heroContent);
    container.appendChild(hero);

    // 2. Daily Streak & Mistakes Bank Tiles
    const statsGrid = ui.el('div', 'stats-grid stagger-item');
    statsGrid.style.setProperty('--stagger', '1');

    // Streak tile
    const streakTile = ui.el('div', 'stat-tile');
    const sTop = ui.el('div', 'stat-tile-top');
    sTop.appendChild(ui.el('span', 'stat-tile-label', 'Streak'));
    const sIcon = ui.el('span', 'stat-tile-icon');
    sIcon.appendChild(ui.icon('flame', 17));
    sTop.appendChild(sIcon);
    streakTile.appendChild(sTop);
    streakTile.appendChild(ui.el('div', 'stat-tile-value', streak.current + ' kun'));
    const goalPct = Math.min(100, Math.round((streak.todayCount / streak.dailyGoal) * 100));
    streakTile.appendChild(ui.buildProgressBar(goalPct, streak.goalDone));
    streakTile.appendChild(
      ui.el(
        'span',
        'stat-tile-meta',
        streak.goalDone
          ? 'Bugungi maqsad bajarildi'
          : 'Bugun: ' + streak.todayCount + ' / ' + streak.dailyGoal + ' vazifa'
      )
    );
    statsGrid.appendChild(streakTile);

    // Mistakes Bank tile (interactive — 1 tap to re-test weak rules!)
    const mistakesTile = ui.el('button', 'stat-tile' + (mistakeCount > 0 ? ' is-danger-focus' : ''));
    mistakesTile.type = 'button';
    mistakesTile.id = 'mistakes-bank-tile';
    const mTop = ui.el('div', 'stat-tile-top');
    mTop.appendChild(ui.el('span', 'stat-tile-label', 'Xatolar banki'));
    const mIcon = ui.el('span', 'stat-tile-icon');
    mIcon.appendChild(ui.icon(mistakeCount > 0 ? 'target' : 'check', 17));
    mTop.appendChild(mIcon);
    mistakesTile.appendChild(mTop);
    mistakesTile.appendChild(ui.el('div', 'stat-tile-value', mistakeCount + ' ta'));
    mistakesTile.appendChild(
      ui.el(
        'span',
        'stat-tile-meta',
        mistakeCount > 0 ? 'Qayta sinab ko‘rish uchun bosing' : 'Toza! Hali xatolar yo‘q'
      )
    );
    mistakesTile.addEventListener('click', function () {
      tg.hapticImpact('light');
      ctx.switchTab('quiz', { scope: mistakeCount > 0 ? 'MISTAKES' : 'ALL' });
    });
    statsGrid.appendChild(mistakesTile);
    container.appendChild(statsGrid);

    if (learnedCount === totalRules && totalRules > 0) {
      const doneNote = ui.el('div', 'status-banner is-success');
      doneNote.style.margin = '0';
      doneNote.appendChild(ui.icon('check', 18));
      doneNote.appendChild(
        ui.el('span', 'status-banner-text', 'Ajoyib! A1 dan C2 gacha barcha qoidalarni yakunladingiz.')
      );
      container.appendChild(doneNote);
    }

    // 3. Search input (>=16px)
    const searchBox = ui.el('div', 'search-box');
    const searchIcon = ui.el('span', 'search-icon');
    searchIcon.appendChild(ui.icon('search', 18));
    searchBox.appendChild(searchIcon);

    const searchInput = ui.el('input', 'input-field');
    searchInput.type = 'search';
    searchInput.id = 'rule-search-input';
    searchInput.placeholder = 'Qoida qidirish (passive, wish...)';
    searchInput.setAttribute('aria-label', 'Qoida qidirish');
    searchInput.value = screenState.query;
    searchBox.appendChild(searchInput);

    const clearBtn = ui.el('button', 'clear-input-btn' + (screenState.query ? '' : ' hidden'));
    clearBtn.type = 'button';
    clearBtn.setAttribute('aria-label', 'Qidiruvni tozalash');
    clearBtn.appendChild(ui.icon('close', 18));
    searchBox.appendChild(clearBtn);
    container.appendChild(searchBox);

    // 4. Filter chips
    const chips = ui.el('div', 'chip-group');
    const filterDefs = [
      { key: 'all', label: 'Darajalar (6)' },
      { key: 'saved', label: 'Saqlangan (' + savedCount + ')' },
      { key: 'learned', label: 'O‘rganilgan (' + learnedCount + ')' }
    ];

    const listHost = ui.el('div', 'levels-list');

    filterDefs.forEach(function (f) {
      const chip = ui.el('button', 'chip' + (screenState.filter === f.key ? ' is-active' : ''), f.label);
      chip.type = 'button';
      chip.setAttribute('data-filter', f.key);
      chip.addEventListener('click', function () {
        tg.hapticSelect();
        screenState.filter = f.key;
        Array.prototype.forEach.call(chips.children, function (btn) {
          btn.classList.toggle('is-active', btn.getAttribute('data-filter') === f.key);
        });
        renderListArea(listHost);
      });
      chips.appendChild(chip);
    });
    container.appendChild(chips);
    container.appendChild(listHost);

    searchInput.addEventListener('input', function () {
      screenState.query = searchInput.value;
      clearBtn.classList.toggle('hidden', screenState.query.length === 0);
      renderListArea(listHost);
    });

    clearBtn.addEventListener('click', function () {
      tg.hapticSelect();
      screenState.query = '';
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      renderListArea(listHost);
      searchInput.focus();
    });

    renderListArea(listHost);
  }

  App.screens = App.screens || {};
  App.screens.home = renderHome;
})(window);
