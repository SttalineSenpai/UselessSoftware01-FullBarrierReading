(() => {
  'use strict';

  const { DEFAULT_SETTINGS } = window.HardmodeShared;
  let settings = { ...DEFAULT_SETTINGS };
  let currentHost = '';

  const $ = (id) => document.getElementById(id);

  const els = {
    enabled: $('enabled'),
    controls: $('controls'),
    zhNumerals: $('zhNumerals'),
    zhNumModeBtn: $('zhNumModeBtn'),
    zhTradBtn: $('zhTradBtn'),
    zhPinyin: $('zhPinyin'),
    zhPinyinTightBtn: $('zhPinyinTightBtn'),
    zhOtherText: $('zhOtherText'),
    zhOtherModeBtn: $('zhOtherModeBtn'),
    jaNumerals: $('jaNumerals'),
    jaNumStyleBtn: $('jaNumStyleBtn'),
    jaKatakana: $('jaKatakana'),
    jaEnglishKatakana: $('jaEnglishKatakana'),
    enIPA: $('enIPA'),
    enRoman: $('enRoman'),
    intensity: $('intensity'),
    intensityValue: $('intensityValue'),
    codeBtn: $('codeBtn'),
    siteToggle: $('siteToggle'),
    statsText: $('statsText')
  };

  function formatCounter(count) {
    const N = window.HardmodeNumerals;
    if (settings.lang === 'zh' && settings.zhNumerals) {
      return N.convertSingleNumber(String(count), {
        system: 'zh',
        mode: settings.zhNumeralMode,
        traditional: settings.zhTraditional
      });
    }
    if (settings.lang === 'ja' && settings.jaNumerals) {
      return N.convertSingleNumber(String(count), {
        system: 'ja',
        jaNumeralStyle: settings.jaNumeralStyle
      });
    }
    if (settings.lang === 'en' && settings.enRoman) {
      return N.convertSingleNumber(String(count), { system: 'roman' });
    }
    return String(count);
  }

  function render() {
    els.enabled.checked = settings.enabled;
    els.controls.classList.toggle('disabled', !settings.enabled);

    document.querySelectorAll('.lang-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.lang === settings.lang);
    });
    document.querySelectorAll('.lang-group').forEach((grp) => {
      grp.classList.toggle('active', grp.dataset.group === settings.lang);
    });

    // 中文
    els.zhNumerals.checked = settings.zhNumerals;
    els.zhNumModeBtn.textContent = settings.zhNumeralMode === 'reading' ? '讀數' : '逐位';
    els.zhNumModeBtn.disabled = !settings.zhNumerals;
    els.zhTradBtn.textContent = settings.zhTraditional ? '繁' : '簡';
    els.zhTradBtn.disabled = !settings.zhNumerals;
    els.zhPinyin.checked = settings.zhPinyin;
    els.zhPinyinTightBtn.textContent = settings.zhPinyinTight ? '連拼' : '空格';
    els.zhPinyinTightBtn.disabled = !settings.zhPinyin;
    els.zhOtherText.checked = settings.zhOtherText;
    els.zhOtherModeBtn.textContent = settings.zhOtherMode === 'ipa' ? '音標' : '片假';
    els.zhOtherModeBtn.disabled = !settings.zhOtherText;

    // 日語
    els.jaNumerals.checked = settings.jaNumerals;
    els.jaNumStyleBtn.textContent = settings.jaNumeralStyle === 'daiji' ? '大字' : '漢数';
    els.jaNumStyleBtn.disabled = !settings.jaNumerals;
    els.jaKatakana.checked = settings.jaKatakana;
    els.jaEnglishKatakana.checked = settings.jaEnglishKatakana;

    // 英語
    els.enIPA.checked = settings.enIPA;
    els.enRoman.checked = settings.enRoman;

    // 通用
    els.intensity.value = settings.intensity;
    els.intensityValue.textContent = `${settings.intensity}%`;
    els.codeBtn.classList.toggle('active', settings.skipCodeBlocks);

    const paused = Boolean(currentHost && settings.disabledHosts.includes(currentHost));
    els.siteToggle.classList.toggle('active', paused);
    els.siteToggle.title = paused ? '恢復目前網站' : '暫停目前網站';
    els.siteToggle.disabled = !currentHost;
  }

  function sendToActiveTab(message, updateHost = false) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs && tabs[0];
      if (!tab || !tab.id) {
        els.statsText.textContent = '—';
        return;
      }
      if (updateHost) {
        try { currentHost = new URL(tab.url || '').hostname || ''; } catch { currentHost = ''; }
        render();
      }
      chrome.tabs.sendMessage(tab.id, message, (resp) => {
        if (chrome.runtime.lastError || !resp) {
          els.statsText.textContent = '↻';
          els.statsText.title = '請重新整理頁面（F5）以套用新版插件';
          return;
        }
        els.statsText.title = '本頁已替換節點數';
        els.statsText.textContent = formatCounter(resp.count);
      });
    });
  }

  function save() {
    render();
    chrome.storage.sync.set(settings);
    sendToActiveTab({ type: 'HARDMODE_APPLY_SETTINGS', settings });
  }

  function fetchStats() {
    sendToActiveTab({ type: 'HARDMODE_GET_STATS' }, true);
  }

  function bindCheckbox(el, key) {
    el.addEventListener('change', () => {
      settings[key] = el.checked;
      save();
    });
  }

  function bind() {
    bindCheckbox(els.enabled, 'enabled');
    bindCheckbox(els.zhNumerals, 'zhNumerals');
    bindCheckbox(els.zhPinyin, 'zhPinyin');
    bindCheckbox(els.zhOtherText, 'zhOtherText');
    bindCheckbox(els.jaNumerals, 'jaNumerals');
    bindCheckbox(els.jaKatakana, 'jaKatakana');
    bindCheckbox(els.jaEnglishKatakana, 'jaEnglishKatakana');
    bindCheckbox(els.enIPA, 'enIPA');
    bindCheckbox(els.enRoman, 'enRoman');

    document.querySelectorAll('.lang-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        settings.lang = tab.dataset.lang;
        settings.enabled = true;
        save();
      });
    });

    els.zhNumModeBtn.addEventListener('click', () => {
      settings.zhNumeralMode = settings.zhNumeralMode === 'reading' ? 'digit' : 'reading';
      save();
    });
    els.zhTradBtn.addEventListener('click', () => {
      settings.zhTraditional = !settings.zhTraditional;
      save();
    });
    els.zhPinyinTightBtn.addEventListener('click', () => {
      settings.zhPinyinTight = !settings.zhPinyinTight;
      save();
    });
    els.zhOtherModeBtn.addEventListener('click', () => {
      settings.zhOtherMode = settings.zhOtherMode === 'ipa' ? 'katakana' : 'ipa';
      save();
    });
    els.jaNumStyleBtn.addEventListener('click', () => {
      settings.jaNumeralStyle = settings.jaNumeralStyle === 'daiji' ? 'kanji' : 'daiji';
      save();
    });

    els.intensity.addEventListener('input', () => {
      settings.intensity = Number(els.intensity.value);
      save();
    });
    els.codeBtn.addEventListener('click', () => {
      settings.skipCodeBlocks = !settings.skipCodeBlocks;
      save();
    });
    els.siteToggle.addEventListener('click', () => {
      if (!currentHost) return;
      const set = new Set(settings.disabledHosts);
      if (set.has(currentHost)) set.delete(currentHost);
      else set.add(currentHost);
      settings.disabledHosts = Array.from(set);
      save();
    });
  }

  chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => {
    settings = { ...DEFAULT_SETTINGS, ...stored };
    bind();
    render();
    fetchStats();
  });
})();
