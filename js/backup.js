(function (global) {
  'use strict';

  const App = (global.GrammarApp = global.GrammarApp || {});

  let modalBackdrop = null;
  let lastTriggerEl = null;
  let onRestoredCallback = null;
  let modalMode = 'export'; // 'export' | 'restore'
  let exportFormat = 'json'; // 'json' | 'txt'
  let pendingRestoreText = '';
  let restoreVerifiedSummary = null;
  let restoreError = '';
  let modalStatus = '';
  let modalStatusType = '';

  function formatBackupFilename(ext) {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return 'gramma-backup-' + y + '-' + m + '-' + day + '.' + ext;
  }

  function getExportPayload() {
    if (exportFormat === 'txt') {
      return {
        ext: 'txt',
        mime: 'text/plain;charset=utf-8',
        text: App.store.buildExportText(App.data)
      };
    }
    return {
      ext: 'json',
      mime: 'application/json;charset=utf-8',
      text: JSON.stringify(App.store.buildExportData(), null, 2)
    };
  }

  function downloadTextFile(filename, mime, content) {
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1500);
      return true;
    } catch (e) {
      return false;
    }
  }

  function isOpen() {
    return Boolean(modalBackdrop);
  }

  function handleKeyDown(evt) {
    if (evt.key === 'Escape' && isOpen()) {
      evt.preventDefault();
      close();
    }
  }

  function close() {
    if (!modalBackdrop) return;
    document.removeEventListener('keydown', handleKeyDown);
    modalBackdrop.remove();
    modalBackdrop = null;
    document.body.classList.remove('has-modal');
    if (App.ui && typeof App.ui.syncBackButtons === 'function') {
      App.ui.syncBackButtons();
    }
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      try { lastTriggerEl.focus(); } catch (e) {}
    }
    lastTriggerEl = null;
  }

  function renderModalContent() {
    if (!modalBackdrop) return;
    const ui = App.ui;
    const store = App.store;
    const tg = App.telegram;
    const sheet = modalBackdrop.querySelector('.modal-sheet');
    if (!sheet) return;
    ui.clear(sheet);

    // Drag handle
    sheet.appendChild(ui.el('div', 'modal-handle'));

    // Header
    const head = ui.el('div', 'modal-header');
    const titleWrap = ui.el('div', 'topbar-titles');
    titleWrap.appendChild(ui.el('div', 'topbar-eyebrow', 'Progress & Zaxira'));
    const h = ui.el('h2', 'modal-title', 'Export / Backup');
    h.id = 'backup-modal-title';
    titleWrap.appendChild(h);
    head.appendChild(titleWrap);

    const closeBtn = ui.el('button', 'icon-btn');
    closeBtn.type = 'button';
    closeBtn.id = 'backup-modal-close';
    closeBtn.setAttribute('aria-label', 'Oynani yopish');
    closeBtn.appendChild(ui.icon('close', 19));
    closeBtn.addEventListener('click', function () {
      tg.hapticSelect();
      close();
    });
    head.appendChild(closeBtn);
    sheet.appendChild(head);

    // Mode tabs: Export vs Tiklash
    const modeRow = ui.el('div', 'segmented-bar');
    [
      { key: 'export', label: 'Yuklab olish' },
      { key: 'restore', label: 'Tiklash (JSON)' }
    ].forEach(function (tab) {
      const btn = ui.el('button', 'seg-btn' + (modalMode === tab.key ? ' is-active' : ''), tab.label);
      btn.type = 'button';
      btn.setAttribute('data-backup-mode', tab.key);
      btn.addEventListener('click', function () {
        tg.hapticSelect();
        modalMode = tab.key;
        modalStatus = '';
        restoreError = '';
        restoreVerifiedSummary = null;
        renderModalContent();
      });
      modeRow.appendChild(btn);
    });
    sheet.appendChild(modeRow);

    // Storage mode chip + counts grid
    const counts = [
      { label: 'Qoidalar', val: store.getLearnedCount() },
      { label: 'Saqlangan', val: store.getBookmarkCount() },
      { label: 'Eslatma', val: store.getNotesCount() },
      { label: 'Yozish', val: store.getWritingDrafts().length },
      { label: 'Nutq', val: store.getSpeakingHistory().length },
      { label: 'Xatolar', val: store.getMistakeCount() }
    ];
    const grid = ui.el('div', 'backup-stats-grid');
    counts.forEach(function (item) {
      const box = ui.el('div', 'score-mini');
      box.appendChild(ui.el('div', 'score-mini-num', String(item.val)));
      box.appendChild(ui.el('div', 'score-mini-label', item.label));
      grid.appendChild(box);
    });
    sheet.appendChild(grid);

    const storageLine = ui.el('div', 'section-row');
    storageLine.appendChild(
      ui.el(
        'span',
        'section-meta',
        'Xotira: ' + (store.getStorageMode() === 'cloud' ? 'Telegram CloudStorage' : 'Brauzer localStorage')
      )
    );
    storageLine.appendChild(ui.el('span', 'example-uz', 'v3 format'));
    sheet.appendChild(storageLine);

    if (modalStatus) {
      const banner = ui.el('div', 'status-banner is-' + (modalStatusType || 'info'));
      banner.style.margin = '0';
      banner.appendChild(ui.icon(modalStatusType === 'error' ? 'alert' : 'check', 17));
      banner.appendChild(ui.el('span', 'status-banner-text', modalStatus));
      sheet.appendChild(banner);
    }

    if (modalMode === 'export') {
      const fmtRow = ui.el('div', 'chip-group');
      [
        { key: 'json', label: 'JSON (to‘liq)' },
        { key: 'txt', label: 'Matn (.txt)' }
      ].forEach(function (f) {
        const chip = ui.el('button', 'chip' + (exportFormat === f.key ? ' is-active' : ''), f.label);
        chip.type = 'button';
        chip.setAttribute('data-export-format', f.key);
        chip.addEventListener('click', function () {
          tg.hapticSelect();
          exportFormat = f.key;
          modalStatus = '';
          renderModalContent();
        });
        fmtRow.appendChild(chip);
      });
      sheet.appendChild(fmtRow);

      const payload = getExportPayload();
      const preview = ui.el('textarea', 'textarea-field backup-preview' + (exportFormat === 'json' ? ' is-mono' : ''));
      preview.id = 'backup-preview-text';
      preview.readOnly = true;
      preview.setAttribute('aria-label', 'Zaxira nusxa matni');
      preview.value = payload.text;
      sheet.appendChild(preview);

      const actions = ui.el('div', 'backup-actions');
      const copyBtn = ui.el('button', 'btn-secondary');
      copyBtn.type = 'button';
      copyBtn.id = 'backup-copy-btn';
      copyBtn.appendChild(ui.icon('copy', 17));
      copyBtn.appendChild(ui.el('span', '', 'Nusxalash'));
      copyBtn.addEventListener('click', async function () {
        const ok = await tg.copyText(payload.text);
        if (ok) {
          tg.hapticNotification('success');
          modalStatus = 'Zaxira matni nusxalandi!';
          modalStatusType = 'success';
        } else {
          tg.hapticNotification('error');
          modalStatus = 'Nusxalab bo‘lmadi — matnni qo‘lda belgilang.';
          modalStatusType = 'error';
        }
        renderModalContent();
      });
      actions.appendChild(copyBtn);

      const dlBtn = ui.el('button', 'btn-primary');
      dlBtn.type = 'button';
      dlBtn.id = 'backup-download-btn';
      dlBtn.appendChild(ui.icon('download', 17));
      dlBtn.appendChild(ui.el('span', '', '.' + payload.ext.toUpperCase() + ' yuklab olish'));
      dlBtn.addEventListener('click', function () {
        const fname = formatBackupFilename(payload.ext);
        const ok = downloadTextFile(fname, payload.mime, payload.text);
        if (ok) {
          tg.hapticNotification('success');
          modalStatus = fname + ' yuklab olindi. Agar Telegram WebView yuklashni bloklasa, "Nusxalash" dan foydalaning.';
          modalStatusType = 'success';
        } else {
          tg.hapticNotification('error');
          modalStatus = 'Fayl yuklab bo‘lmadi — "Nusxalash" tugmasi orqali saqlang.';
          modalStatusType = 'error';
        }
        renderModalContent();
      });
      actions.appendChild(dlBtn);

      if (global.navigator && typeof global.navigator.share === 'function') {
        const shareBtn = ui.el('button', 'btn-ghost');
        shareBtn.type = 'button';
        shareBtn.id = 'backup-share-btn';
        shareBtn.appendChild(ui.icon('share', 16));
        shareBtn.appendChild(ui.el('span', '', 'Ulashish'));
        shareBtn.addEventListener('click', async function () {
          try {
            await global.navigator.share({
              title: 'GRAMMA Backup',
              text: payload.text.slice(0, 60000)
            });
            tg.hapticNotification('success');
          } catch (e) {
            if (e && e.name !== 'AbortError') {
              modalStatus = 'Ulashish ishlamadi — "Nusxalash" dan foydalaning.';
              modalStatusType = 'error';
              renderModalContent();
            }
          }
        });
        actions.appendChild(shareBtn);
      }

      sheet.appendChild(actions);
    } else {
      // RESTORE (JSON)
      const warnBox = ui.el('div', 'endpoint-box');
      warnBox.appendChild(ui.el('strong', '', 'Diqqat: '));
      warnBox.appendChild(
        document.createTextNode('Tiklash joriy progress, eslatmalar, yozish va nutq tarixini JSON dagi holatga almashtiradi. Avval joriy nusxani saqlab qo‘ying.')
      );
      sheet.appendChild(warnBox);

      const fileRow = ui.el('div', 'draft-actions-row');
      const fileLabel = ui.el('label', 'btn-secondary btn-inline');
      fileLabel.setAttribute('for', 'backup-file-input');
      fileLabel.appendChild(ui.icon('upload', 16));
      fileLabel.appendChild(ui.el('span', '', 'JSON fayl tanlash'));
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.id = 'backup-file-input';
      fileInput.accept = '.json,application/json,text/plain';
      fileInput.className = 'sr-only';
      fileInput.addEventListener('change', function () {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        if (file.size > 250000) {
          restoreError = 'Fayl juda katta (maksimum 250 KB).';
          restoreVerifiedSummary = null;
          renderModalContent();
          return;
        }
        const reader = new FileReader();
        reader.onload = function () {
          pendingRestoreText = String(reader.result || '');
          restoreError = '';
          restoreVerifiedSummary = null;
          renderModalContent();
        };
        reader.onerror = function () {
          restoreError = 'Faylni o‘qib bo‘lmadi.';
          renderModalContent();
        };
        reader.readAsText(file, 'utf-8');
      });
      fileRow.appendChild(fileLabel);
      fileRow.appendChild(fileInput);
      sheet.appendChild(fileRow);

      const area = ui.el('textarea', 'textarea-field backup-preview is-mono');
      area.id = 'backup-restore-input';
      area.placeholder = 'Yoki GRAMMA JSON zaxira matnini shu yerga qo‘ying...';
      area.setAttribute('aria-label', 'Tiklash uchun JSON matni');
      area.value = pendingRestoreText;
      area.addEventListener('input', function () {
        pendingRestoreText = area.value;
        restoreVerifiedSummary = null;
        restoreError = '';
      });
      sheet.appendChild(area);

      if (restoreError) {
        sheet.appendChild(ui.el('p', 'note-feedback is-error', restoreError));
      }

      if (restoreVerifiedSummary) {
        const okBox = ui.el('div', 'feedback-block is-ok');
        okBox.appendChild(ui.el('span', 'feedback-title', 'Fayl tekshirildi — tiklashga tayyor'));
        okBox.appendChild(
          ui.el(
            'p',
            'feedback-body',
            'Qoidalar: ' + restoreVerifiedSummary.learned +
              ', Saqlangan: ' + restoreVerifiedSummary.bookmarks +
              ', Eslatmalar: ' + restoreVerifiedSummary.notes +
              ', Yozish: ' + restoreVerifiedSummary.drafts +
              ', Nutq: ' + restoreVerifiedSummary.speaking + '.'
          )
        );
        sheet.appendChild(okBox);
      }

      const restoreActions = ui.el('div', 'backup-actions');
      if (!restoreVerifiedSummary) {
        const checkBtn = ui.el('button', 'btn-secondary');
        checkBtn.type = 'button';
        checkBtn.id = 'backup-verify-btn';
        checkBtn.textContent = 'JSON ni tekshirish';
        checkBtn.addEventListener('click', function () {
          const raw = area.value.trim();
          if (!raw) {
            restoreError = 'Avval JSON fayl tanlang yoki matn kiriting.';
            renderModalContent();
            return;
          }
          try {
            const p = JSON.parse(raw);
            if (!p || typeof p !== 'object' || Array.isArray(p) || (p.app && p.app !== 'GRAMMA')) {
              restoreError = 'Bu GRAMMA zaxira nusxasi emas.';
              renderModalContent();
              return;
            }
            const hasKnown =
              Array.isArray(p.learnedIds) ||
              Array.isArray(p.bookmarkIds) ||
              (p.notes && typeof p.notes === 'object') ||
              Array.isArray(p.writingDrafts) ||
              Array.isArray(p.speakingHistory);
            if (!hasKnown) {
              restoreError = 'Tanish GRAMMA maʼlumotlari topilmadi.';
              renderModalContent();
              return;
            }
            pendingRestoreText = raw;
            restoreError = '';
            restoreVerifiedSummary = {
              learned: Array.isArray(p.learnedIds) ? p.learnedIds.length : 0,
              bookmarks: Array.isArray(p.bookmarkIds) ? p.bookmarkIds.length : 0,
              notes: p.notes && typeof p.notes === 'object' ? Object.keys(p.notes).length : 0,
              drafts: Array.isArray(p.writingDrafts) ? p.writingDrafts.length : 0,
              speaking: Array.isArray(p.speakingHistory) ? p.speakingHistory.length : 0
            };
            tg.hapticSelect();
            renderModalContent();
          } catch (e) {
            restoreError = 'JSON sintaksisida xato bor. To‘liq matnni tekshiring.';
            renderModalContent();
          }
        });
        restoreActions.appendChild(checkBtn);
      } else {
        const confirmBtn = ui.el('button', 'btn-primary');
        confirmBtn.type = 'button';
        confirmBtn.id = 'backup-confirm-restore-btn';
        confirmBtn.appendChild(ui.icon('check', 17));
        confirmBtn.appendChild(ui.el('span', '', 'Tiklashni tasdiqlash'));
        confirmBtn.addEventListener('click', async function () {
          confirmBtn.disabled = true;
          confirmBtn.textContent = 'Tiklanmoqda...';
          const res = await store.importBackupData(pendingRestoreText);
          if (!res.ok) {
            tg.hapticNotification('error');
            restoreError = res.error || 'Tiklab bo‘lmadi.';
            restoreVerifiedSummary = null;
            renderModalContent();
            return;
          }
          tg.hapticNotification('success');
          pendingRestoreText = '';
          restoreVerifiedSummary = null;
          modalMode = 'export';
          modalStatus = 'Zaxira nusxa muvaffaqiyatli tiklandi!';
          modalStatusType = 'success';
          renderModalContent();
          if (typeof onRestoredCallback === 'function') {
            onRestoredCallback(res.summary);
          }
        });
        restoreActions.appendChild(confirmBtn);
      }
      sheet.appendChild(restoreActions);
    }

    const focusClose = sheet.querySelector('#backup-modal-close');
    if (focusClose && !modalStatus) {
      focusClose.focus();
    }
  }

  function open(opts) {
    if (isOpen()) return;
    lastTriggerEl = document.activeElement;
    onRestoredCallback = opts && typeof opts.onRestored === 'function' ? opts.onRestored : null;
    modalMode = (opts && opts.mode === 'restore') ? 'restore' : 'export';
    exportFormat = 'json';
    pendingRestoreText = '';
    restoreVerifiedSummary = null;
    restoreError = '';
    modalStatus = '';
    modalStatusType = '';

    modalBackdrop = App.ui.el('div', 'modal-backdrop');
    modalBackdrop.id = 'backup-modal';
    modalBackdrop.setAttribute('role', 'dialog');
    modalBackdrop.setAttribute('aria-modal', 'true');
    modalBackdrop.setAttribute('aria-labelledby', 'backup-modal-title');
    modalBackdrop.addEventListener('click', function (evt) {
      if (evt.target === modalBackdrop) {
        close();
      }
    });

    const sheet = App.ui.el('div', 'modal-sheet');
    modalBackdrop.appendChild(sheet);
    document.body.appendChild(modalBackdrop);
    document.body.classList.add('has-modal');
    document.addEventListener('keydown', handleKeyDown);

    renderModalContent();

    if (App.ui && typeof App.ui.syncBackButtons === 'function') {
      App.ui.syncBackButtons();
    }
  }

  App.backup = {
    open: open,
    close: close,
    isOpen: isOpen
  };
})(window);
