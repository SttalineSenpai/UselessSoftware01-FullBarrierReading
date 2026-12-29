(() => {
  'use strict';

  const CJK_RE = /[\u4e00-\u9fff]+/g;

  function transformChineseToPinyin(text, opts = {}) {
    const engine = window.pinyinPro && window.pinyinPro.pinyin;
    if (!engine) return text;

    const intensity = opts.intensity ?? 100;
    const spaced = opts.spaced !== false;
    const should = window.HardmodeShared.shouldTransform;

    return text.replace(CJK_RE, (run) => {
      if (!should(run, intensity)) return run;
      return engine(run, {
        toneType: 'symbol',
        separator: spaced ? ' ' : ''
      });
    });
  }

  window.HardmodePinyin = { transformChineseToPinyin };
})();
