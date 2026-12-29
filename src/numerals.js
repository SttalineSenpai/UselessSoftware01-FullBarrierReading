(() => {
  'use strict';

  const CJK_SYSTEMS = {
    zhTrad: {
      digits: ['零', '壹', '貳', '參', '肆', '伍', '陸', '柒', '捌', '玖'],
      units: ['', '拾', '佰', '仟'],
      big: ['', '萬', '億', '兆', '京'],
      dot: '點',
      omitOne: false,
      omitInnerZero: false
    },
    zhSimp: {
      digits: ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'],
      units: ['', '拾', '佰', '仟'],
      big: ['', '万', '亿', '兆', '京'],
      dot: '点',
      omitOne: false,
      omitInnerZero: false
    },
    jaDaiji: {
      digits: ['零', '壱', '弐', '参', '四', '五', '六', '七', '八', '九'],
      units: ['', '拾', '百', '阡'],
      big: ['', '萬', '億', '兆', '京'],
      dot: '・',
      omitOne: false,
      omitInnerZero: false
    },
    jaKanji: {
      digits: ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'],
      units: ['', '十', '百', '千'],
      big: ['', '万', '億', '兆', '京'],
      dot: '・',
      omitOne: true,
      omitInnerZero: true
    }
  };

  const ROMAN_PAIRS = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];

  const NUM_RE = /\d+(?:\.\d+){2,}|\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g;
  const FULLWIDTH_NUM_RE = /[\uff10-\uff19]/g;

  function digitsOnly(str, digits) {
    let out = '';
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      out += (code >= 48 && code <= 57) ? digits[code - 48] : str[i];
    }
    return out;
  }

  function convertSection4(sec, sys) {
    let res = '';
    let zeroPending = false;
    const len = sec.length;
    for (let i = 0; i < len; i++) {
      const d = sec.charCodeAt(i) - 48;
      const uIdx = len - 1 - i;
      if (d === 0) {
        zeroPending = true;
      } else {
        if (!sys.omitInnerZero && zeroPending && res.length > 0) res += sys.digits[0];
        zeroPending = false;
        res += (sys.omitOne && d === 1 && uIdx > 0)
          ? sys.units[uIdx]
          : sys.digits[d] + sys.units[uIdx];
      }
    }
    return res;
  }

  function convertCJKInt(intStr, sys) {
    if ((intStr.length > 1 && intStr[0] === '0') || intStr.length > 16) {
      return digitsOnly(intStr, sys.digits);
    }
    if (intStr === '0') return sys.digits[0];

    const sections = [];
    for (let end = intStr.length; end > 0; end -= 4) {
      sections.unshift(intStr.slice(Math.max(0, end - 4), end));
    }

    let res = '';
    let needZero = false;
    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      if (+sec === 0) {
        if (res.length > 0) needZero = true;
        continue;
      }
      if (!sys.omitInnerZero && res.length > 0 && (needZero || sec[0] === '0')) {
        res += sys.digits[0];
      }
      needZero = false;
      res += convertSection4(sec, sys) + (sys.big[sections.length - 1 - i] || '');
    }
    return res || sys.digits[0];
  }

  function intToRoman(n) {
    if (n === 0) return 'N';
    if (n < 0 || !Number.isFinite(n)) return String(n);
    if (n > 3999) {
      const high = Math.floor(n / 1000);
      const low = n % 1000;
      const highStr = high <= 3999 ? `(${intToRoman(high)})` : `(${high})`;
      return low === 0 ? highStr : highStr + intToRoman(low);
    }
    let rem = n;
    let out = '';
    for (let i = 0; i < ROMAN_PAIRS.length; i++) {
      const [val, sym] = ROMAN_PAIRS[i];
      while (rem >= val) {
        out += sym;
        rem -= val;
      }
    }
    return out;
  }

  function strToRoman(str) {
    return str.length > 9
      ? str.replace(/\d{1,3}/g, (chunk) => intToRoman(parseInt(chunk, 10)))
      : intToRoman(parseInt(str, 10));
  }

  function resolveCJKSystem(opts) {
    if (opts.system === 'ja') {
      return opts.jaNumeralStyle === 'kanji' ? CJK_SYSTEMS.jaKanji : CJK_SYSTEMS.jaDaiji;
    }
    return opts.traditional === false ? CJK_SYSTEMS.zhSimp : CJK_SYSTEMS.zhTrad;
  }

  function convertSingleNumber(raw, opts = {}) {
    const cleaned = raw.indexOf(',') !== -1 ? raw.replace(/,/g, '') : raw;
    const dotIdx = cleaned.indexOf('.');
    const intPart = dotIdx === -1 ? cleaned : cleaned.slice(0, dotIdx);
    const fracPart = dotIdx === -1 ? '' : cleaned.slice(dotIdx + 1);

    if (opts.system === 'roman') {
      // Only convert integers to Roman numerals (avoid ambiguous decimals like 0.1 / 0.01 -> N.I)
      if (fracPart) return raw;
      return strToRoman(intPart);
    }

    const sys = resolveCJKSystem(opts);
    const intOut = opts.mode === 'digit'
      ? digitsOnly(intPart, sys.digits)
      : convertCJKInt(intPart, sys);
    return fracPart ? intOut + sys.dot + digitsOnly(fracPart, sys.digits) : intOut;
  }

  function transformNumerals(text, opts = {}) {
    const intensity = opts.intensity ?? 100;
    const should = window.HardmodeShared.shouldTransform;
    const normalized = FULLWIDTH_NUM_RE.test(text)
      ? text.replace(FULLWIDTH_NUM_RE, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
      : text;

    return normalized.replace(NUM_RE, (match) => {
      if (!should(match, intensity)) return match;
      if (match.indexOf('.') !== match.lastIndexOf('.')) {
        return match.split('.').map((p) => convertSingleNumber(p, opts)).join('.');
      }
      return convertSingleNumber(match, opts);
    });
  }

  window.HardmodeNumerals = { transformNumerals, convertSingleNumber };
})();
