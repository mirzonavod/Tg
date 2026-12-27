(function (global) {
  'use strict';

  const App = (global.GrammarApp = global.GrammarApp || {});
  const THEME_OVERRIDE_KEY = 'en_grammar_theme_override';
  let activeBackHandler = null;
  let themeOverride = 'auto';

  function getTg() {
    return global.Telegram && global.Telegram.WebApp ? global.Telegram.WebApp : null;
  }

  function isInsideTelegram() {
    const tg = getTg();
    return Boolean(tg && tg.platform && tg.platform !== 'unknown');
  }

  function isVersionAtLeast(minVersion) {
    const tg = getTg();
    if (!tg || typeof tg.isVersionAtLeast !== 'function') {
      return false;
    }
    try {
      return Boolean(tg.isVersionAtLeast(String(minVersion)));
    } catch (e) {
      return false;
    }
  }

  function getInitData() {
    const tg = getTg();
    if (!tg || typeof tg.initData !== 'string') return '';
    return tg.initData;
  }

  function parseHexColor(hex) {
    if (typeof hex !== 'string') return null;
    const clean = hex.trim().replace(/^#/, '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function isDarkHex(hex) {
    const rgb = parseHexColor(hex);
    if (!rgb) return null;
    const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    return luminance < 0.48;
  }

  function loadThemeOverride() {
    try {
      const saved = global.localStorage.getItem(THEME_OVERRIDE_KEY);
      if (saved === 'dark' || saved === 'light') {
        themeOverride = saved;
      }
    } catch (e) {
      themeOverride = 'auto';
    }
  }

  function detectSystemTheme() {
    const tg = getTg();
    if (tg && tg.themeParams && tg.themeParams.bg_color) {
      const darkFromBg = isDarkHex(tg.themeParams.bg_color);
      if (darkFromBg !== null) {
        return darkFromBg ? 'dark' : 'light';
      }
    }
    if (isInsideTelegram() && (tg.colorScheme === 'dark' || tg.colorScheme === 'light')) {
      return tg.colorScheme;
    }
    if (global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    // Default editorial dark obsidian outside Telegram when no preference is dark/light
    return 'dark';
  }

  function getActiveTheme() {
    if (themeOverride === 'dark' || themeOverride === 'light') {
      return themeOverride;
    }
    return detectSystemTheme();
  }

  function syncThemeVariables(tg, useOverride) {
    const rootStyle = document.documentElement.style;
    if (useOverride || !tg || !tg.themeParams) {
      rootStyle.removeProperty('--tg-theme-bg-color');
      rootStyle.removeProperty('--tg-theme-secondary-bg-color');
      rootStyle.removeProperty('--tg-theme-text-color');
      rootStyle.removeProperty('--tg-theme-hint-color');
      rootStyle.removeProperty('--tg-theme-button-color');
      rootStyle.removeProperty('--tg-theme-button-text-color');
      return;
    }
    const tp = tg.themeParams;
    if (tp.bg_color) rootStyle.setProperty('--tg-theme-bg-color', tp.bg_color);
    if (tp.secondary_bg_color) rootStyle.setProperty('--tg-theme-secondary-bg-color', tp.secondary_bg_color);
    if (tp.text_color) rootStyle.setProperty('--tg-theme-text-color', tp.text_color);
    if (tp.hint_color) rootStyle.setProperty('--tg-theme-hint-color', tp.hint_color);
    if (tp.button_color) rootStyle.setProperty('--tg-theme-button-color', tp.button_color);
    if (tp.button_text_color) rootStyle.setProperty('--tg-theme-button-text-color', tp.button_text_color);
  }

  function applyTheme() {
    const tg = getTg();
    const useOverride = themeOverride === 'dark' || themeOverride === 'light';
    syncThemeVariables(tg, useOverride);
    const theme = getActiveTheme();
    document.documentElement.setAttribute('data-theme', theme);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#09090b' : '#ededf0');
    }

    if (tg && isInsideTelegram() && isVersionAtLeast('6.1')) {
      try {
        const bgHex = theme === 'dark' ? '#09090b' : '#ededf0';
        if (typeof tg.setHeaderColor === 'function') {
          tg.setHeaderColor(bgHex);
        }
        if (typeof tg.setBackgroundColor === 'function') {
          tg.setBackgroundColor(bgHex);
        }
      } catch (e) {
        // Unsupported in older containers
      }
    }
  }

  function toggleTheme() {
    const current = getActiveTheme();
    themeOverride = current === 'dark' ? 'light' : 'dark';
    try {
      global.localStorage.setItem(THEME_OVERRIDE_KEY, themeOverride);
    } catch (e) {
      // Ignore storage error
    }
    applyTheme();
    return themeOverride;
  }

  function detectLowMotion() {
    try {
      const reduced =
        global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const nav = global.navigator || {};
      const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
      const lowCpu = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2;
      const saveData = Boolean(nav.connection && nav.connection.saveData);
      const isLow = Boolean(reduced || lowMemory || lowCpu || saveData);
      document.documentElement.classList.toggle('low-motion', isLow);
      return isLow;
    } catch (e) {
      return false;
    }
  }

  function init() {
    loadThemeOverride();
    const tg = getTg();
    if (tg) {
      try {
        if (typeof tg.ready === 'function') tg.ready();
        if (typeof tg.expand === 'function') tg.expand();
        if (typeof tg.onEvent === 'function') {
          tg.onEvent('themeChanged', function () {
            if (themeOverride === 'auto') applyTheme();
          });
        }
      } catch (e) {
        // Continue cleanly in non-standard WebViews
      }
    }

    if (global.matchMedia) {
      const mq = global.matchMedia('(prefers-color-scheme: dark)');
      const onThemeChange = function () {
        if (themeOverride === 'auto') applyTheme();
      };
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onThemeChange);
      } else if (typeof mq.addListener === 'function') {
        mq.addListener(onThemeChange);
      }

      const motionMq = global.matchMedia('(prefers-reduced-motion: reduce)');
      if (typeof motionMq.addEventListener === 'function') {
        motionMq.addEventListener('change', detectLowMotion);
      } else if (typeof motionMq.addListener === 'function') {
        motionMq.addListener(detectLowMotion);
      }
    }

    detectLowMotion();
    applyTheme();
  }

  function hasNativeBackButton() {
    const tg = getTg();
    return Boolean(tg && isInsideTelegram() && isVersionAtLeast('6.1') && tg.BackButton);
  }

  function setBackButton(visible, handler) {
    const tg = getTg();
    if (!hasNativeBackButton()) {
      activeBackHandler = null;
      return false;
    }

    try {
      if (activeBackHandler && typeof tg.BackButton.offClick === 'function') {
        tg.BackButton.offClick(activeBackHandler);
      }
      activeBackHandler = null;

      if (visible && typeof handler === 'function') {
        activeBackHandler = handler;
        tg.BackButton.onClick(handler);
        tg.BackButton.show();
      } else {
        tg.BackButton.hide();
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function hapticImpact(style) {
    const tg = getTg();
    if (!tg || !isInsideTelegram() || !isVersionAtLeast('6.1') || !tg.HapticFeedback) return;
    try {
      if (typeof tg.HapticFeedback.impactOccurred === 'function') {
        tg.HapticFeedback.impactOccurred(style || 'light');
      }
    } catch (e) {
      // Ignore haptic failures
    }
  }

  function hapticNotification(type) {
    const tg = getTg();
    if (!tg || !isInsideTelegram() || !isVersionAtLeast('6.1') || !tg.HapticFeedback) return;
    try {
      if (typeof tg.HapticFeedback.notificationOccurred === 'function') {
        tg.HapticFeedback.notificationOccurred(type || 'success');
      }
    } catch (e) {
      // Ignore haptic failures
    }
  }

  function hapticSelect() {
    const tg = getTg();
    if (!tg || !isInsideTelegram() || !isVersionAtLeast('6.1') || !tg.HapticFeedback) return;
    try {
      if (typeof tg.HapticFeedback.selectionChanged === 'function') {
        tg.HapticFeedback.selectionChanged();
      }
    } catch (e) {
      // Ignore haptic failures
    }
  }

  function canUseCloudStorage() {
    const tg = getTg();
    return Boolean(
      tg &&
        isInsideTelegram() &&
        isVersionAtLeast('6.9') &&
        tg.CloudStorage &&
        typeof tg.CloudStorage.getItem === 'function' &&
        typeof tg.CloudStorage.setItem === 'function'
    );
  }

  function cloudGetItem(key) {
    const tg = getTg();
    return new Promise(function (resolve, reject) {
      if (!canUseCloudStorage()) {
        reject(new Error('CloudStorage mavjud emas'));
        return;
      }
      let settled = false;
      const timer = setTimeout(function () {
        if (!settled) {
          settled = true;
          reject(new Error('CloudStorage javob bermadi'));
        }
      }, 2000);

      try {
        tg.CloudStorage.getItem(key, function (err, value) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (err) {
            reject(new Error(String(err)));
          } else {
            resolve(value === undefined || value === '' ? null : value);
          }
        });
      } catch (e) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(e);
        }
      }
    });
  }

  function cloudSetItem(key, value) {
    const tg = getTg();
    return new Promise(function (resolve, reject) {
      if (!canUseCloudStorage()) {
        reject(new Error('CloudStorage mavjud emas'));
        return;
      }
      let settled = false;
      const timer = setTimeout(function () {
        if (!settled) {
          settled = true;
          reject(new Error('CloudStorage saqlash vaqti tugadi'));
        }
      }, 2500);

      try {
        tg.CloudStorage.setItem(key, value, function (err, ok) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (err || ok === false) {
            reject(new Error(err ? String(err) : 'Saqlab bo‘lmadi'));
          } else {
            resolve(true);
          }
        });
      } catch (e) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(e);
        }
      }
    });
  }

  function cloudRemoveItem(key) {
    const tg = getTg();
    return new Promise(function (resolve) {
      if (!canUseCloudStorage() || typeof tg.CloudStorage.removeItem !== 'function') {
        resolve(false);
        return;
      }
      let settled = false;
      const timer = setTimeout(function () {
        if (!settled) {
          settled = true;
          resolve(false);
        }
      }, 1500);

      try {
        tg.CloudStorage.removeItem(key, function () {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            resolve(true);
          }
        });
      } catch (e) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(false);
        }
      }
    });
  }

  async function copyText(text) {
    const str = String(text || '');
    if (!str) return false;
    try {
      if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
        await global.navigator.clipboard.writeText(str);
        return true;
      }
    } catch (e) {
      // Fallback below
    }
    try {
      const area = document.createElement('textarea');
      area.value = str;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return Boolean(ok);
    } catch (e) {
      return false;
    }
  }

  App.telegram = {
    init: init,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    getActiveTheme: getActiveTheme,
    detectLowMotion: detectLowMotion,
    getInitData: getInitData,
    isInsideTelegram: isInsideTelegram,
    isVersionAtLeast: isVersionAtLeast,
    hasNativeBackButton: hasNativeBackButton,
    setBackButton: setBackButton,
    hapticImpact: hapticImpact,
    hapticNotification: hapticNotification,
    hapticSelect: hapticSelect,
    canUseCloudStorage: canUseCloudStorage,
    cloudGetItem: cloudGetItem,
    cloudSetItem: cloudSetItem,
    cloudRemoveItem: cloudRemoveItem,
    copyText: copyText
  };
})(window);
