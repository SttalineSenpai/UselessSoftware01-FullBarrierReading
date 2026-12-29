(() => {
  'use strict';

  const DEFAULT_SETTINGS = {
    enabled: true,
    lang: 'zh', // 'zh' | 'ja' | 'en'
    intensity: 100,
    skipCodeBlocks: true,
    disabledHosts: [],

    // 中文模式
    zhNumerals: true,
    zhNumeralMode: 'reading', // 'reading' | 'digit'
    zhTraditional: true,
    zhPinyin: true,
    zhPinyinTight: false,
    zhOtherText: true,
    zhOtherMode: 'ipa', // 'ipa' | 'katakana'

    // 日語模式
    jaNumerals: true,
    jaNumeralStyle: 'daiji', // 'daiji' (壱弐参) | 'kanji' (一二三)
    jaKatakana: true,
    jaEnglishKatakana: true,

    // 英語模式
    enIPA: true,
    enRoman: true
  };

  function shouldTransform(token, intensity) {
    if (intensity >= 100) return true;
    if (intensity <= 0) return false;
    let hash = 2166136261;
    for (let i = 0; i < token.length; i++) {
      hash ^= token.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return ((hash >>> 0) % 100) < intensity;
  }

  window.HardmodeShared = {
    DEFAULT_SETTINGS,
    shouldTransform
  };
})();
