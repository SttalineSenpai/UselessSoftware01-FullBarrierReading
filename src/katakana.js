(() => {
  'use strict';

  const EN_DICT = {
    google: 'グーグル', github: 'ギットハブ', youtube: 'ユーチューブ', bilibili: 'ビリビリ',
    twitter: 'ツイッター', facebook: 'フェイスブック', reddit: 'レディット', discord: 'ディスコード',
    steam: 'スチーム', chrome: 'クローム', edge: 'エッジ', firefox: 'ファイアフォックス',
    windows: 'ウィンドウズ', linux: 'リナックス', apple: 'アップル', android: 'アンドロイド',
    microsoft: 'マイクロソフト', amazon: 'アマゾン', netflix: 'ネットフリックス',
    openai: 'オープンエーアイ', gemini: 'ジェミニ', claude: 'クロード', deepseek: 'ディープシーク',
    login: 'ログイン', logout: 'ログアウト', account: 'アカウント', profile: 'プロフィール',
    settings: 'セッティングス', home: 'ホーム', search: 'サーチ', download: 'ダウンロード',
    upload: 'アップロード', share: 'シェア', like: 'ライク', comment: 'コメント',
    subscribe: 'サブスクライブ', follow: 'フォロー', message: 'メッセージ', chat: 'チャット',
    video: 'ビデオ', music: 'ミュージック', news: 'ニュース', menu: 'メニュー', page: 'ページ',
    link: 'リンク', click: 'クリック', open: 'オープン', close: 'クローズ', save: 'セーブ',
    delete: 'デリート', edit: 'エディット', copy: 'コピー', paste: 'ペースト',
    update: 'アップデート', version: 'バージョン', system: 'システム', error: 'エラー',
    server: 'サーバー', browser: 'ブラウザ', cloud: 'クラウド', data: 'データ',
    file: 'ファイル', code: 'コード', project: 'プロジェクト', test: 'テスト',
    hello: 'ハロー', world: 'ワールド', welcome: 'ウェルカム', free: 'フリー',
    pro: 'プロ', vip: 'ブイアイピー', api: 'エーピーアイ', ai: 'エーアイ',
    javascript: 'ジャバスクリプト', python: 'パイソン', rust: 'ラスト'
  };

  // Compact Mandarin Pinyin -> Japanese Katakana approximation (powered by pinyin-pro for 100% CJK coverage)
  const PY_ONSET = {
    zh: 'j', ch: 'ch', sh: 'sh', b: 'b', p: 'p', m: 'm', f: 'f',
    d: 'd', t: 't', n: 'n', l: 'r', g: 'g', k: 'k', h: 'h',
    j: 'j', q: 'ch', x: 'sh', r: 'r', z: 'z', c: 'ts', s: 's', y: 'y', w: 'w'
  };

  const CV_TABLE = {
    '': { a: 'ア', i: 'イ', u: 'ウ', e: 'エ', o: 'オ' },
    k: { a: 'カ', i: 'キ', u: 'ク', e: 'ケ', o: 'コ' },
    c: { a: 'カ', i: 'シ', u: 'ク', e: 'セ', o: 'コ' },
    q: { a: 'クァ', i: 'クイ', u: 'ク', e: 'クェ', o: 'クォ' },
    s: { a: 'サ', i: 'シ', u: 'ス', e: 'セ', o: 'ソ' },
    t: { a: 'タ', i: 'ティ', u: 'トゥ', e: 'テ', o: 'ト' },
    n: { a: 'ナ', i: 'ニ', u: 'ヌ', e: 'ネ', o: 'ノ' },
    h: { a: 'ハ', i: 'ヒ', u: 'フ', e: 'ヘ', o: 'ホ' },
    f: { a: 'ファ', i: 'フィ', u: 'フ', e: 'フェ', o: 'フォ' },
    m: { a: 'マ', i: 'ミ', u: 'ム', e: 'メ', o: 'モ' },
    y: { a: 'ヤ', i: 'イ', u: 'ユ', e: 'イェ', o: 'ヨ' },
    r: { a: 'ラ', i: 'リ', u: 'ル', e: 'レ', o: 'ロ' },
    l: { a: 'ラ', i: 'リ', u: 'ル', e: 'レ', o: 'ロ' },
    w: { a: 'ワ', i: 'ウィ', u: 'ウ', e: 'ウェ', o: 'ウォ' },
    g: { a: 'ガ', i: 'ギ', u: 'グ', e: 'ゲ', o: 'ゴ' },
    z: { a: 'ザ', i: 'ジ', u: 'ズ', e: 'ゼ', o: 'ゾ' },
    j: { a: 'ジャ', i: 'ジ', u: 'ジュ', e: 'ジェ', o: 'ジョ' },
    d: { a: 'ダ', i: 'ディ', u: 'ドゥ', e: 'デ', o: 'ド' },
    b: { a: 'バ', i: 'ビ', u: 'ブ', e: 'ベ', o: 'ボ' },
    p: { a: 'パ', i: 'ピ', u: 'プ', e: 'ペ', o: 'ポ' },
    v: { a: 'ヴァ', i: 'ヴィ', u: 'ヴ', e: 'ヴェ', o: 'ヴォ' },
    x: { a: 'クサ', i: 'クシ', u: 'クス', e: 'クセ', o: 'クソ' },
    sh: { a: 'シャ', i: 'シ', u: 'シュ', e: 'シェ', o: 'ショ' },
    ch: { a: 'チャ', i: 'チ', u: 'チュ', e: 'チェ', o: 'チョ' },
    th: { a: 'サ', i: 'シ', u: 'ス', e: 'セ', o: 'ソ' },
    ph: { a: 'ファ', i: 'フィ', u: 'フ', e: 'フェ', o: 'フォ' },
    ts: { a: 'ツァ', i: 'ツィ', u: 'ツ', e: 'ツェ', o: 'ツォ' }
  };

  const LONE_C = {
    b: 'ブ', c: 'ク', d: 'ド', f: 'フ', g: 'グ', h: 'フ', j: 'ジ', k: 'ク',
    l: 'ル', m: 'ム', n: 'ン', p: 'プ', q: 'ク', r: 'ー', s: 'ス', t: 'ト',
    v: 'ヴ', w: 'ウ', x: 'クス', y: 'イ', z: 'ズ', sh: 'シュ', ch: 'チ',
    th: 'ス', ph: 'フ', ts: 'ツ'
  };

  const LETTER_KATA = {
    a: 'エー', b: 'ビー', c: 'シー', d: 'ディー', e: 'イー', f: 'エフ',
    g: 'ジー', h: 'エイチ', i: 'アイ', j: 'ジェイ', k: 'ケイ', l: 'エル',
    m: 'エム', n: 'エヌ', o: 'オー', p: 'ピー', q: 'キュー', r: 'アール',
    s: 'エス', t: 'ティー', u: 'ユー', v: 'ブイ', w: 'ダブリュー',
    x: 'エックス', y: 'ワイ', z: 'ゼット'
  };

  const isVowel = (ch) => ch === 'a' || ch === 'i' || ch === 'u' || ch === 'e' || ch === 'o';
  const CJK_RE = /[\u4e00-\u9fff]+/g;
  const HIRA_RE = /[\u3041-\u3096]+/g;
  const EN_RE = /[A-Za-z]+/g;
  const enKataCache = new Map();
  const pyKataCache = new Map();

  function latinToKatakana(s) {
    let out = '';
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === 'ー') {
        if (!out.endsWith('ー')) out += 'ー';
        i++;
        continue;
      }
      if (isVowel(ch)) {
        out += CV_TABLE[''][ch];
        i++;
        continue;
      }
      const two = s.slice(i, i + 2);
      let cons = ch;
      let step = 1;
      if (two === 'ng') {
        out += 'ン';
        i += 2;
        continue;
      }
      if (two === 'sh' || two === 'ch' || two === 'th' || two === 'ph' || two === 'ts') {
        cons = two;
        step = 2;
      } else if (s[i + 1] === ch && ch !== 'n') {
        out += 'ッ';
        i++;
        continue;
      }
      const next = s[i + step];
      if (next && isVowel(next) && CV_TABLE[cons]) {
        out += CV_TABLE[cons][next];
        i += step + 1;
      } else {
        out += LONE_C[cons] || '';
        i += step;
      }
    }
    return out;
  }

  function pinyinSyllableToKatakana(py) {
    const cached = pyKataCache.get(py);
    if (cached !== undefined) return cached;
    let s = py.toLowerCase().replace(/ü|v/g, 'yu');
    const m = s.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])(.*)$/);
    if (m) s = (PY_ONSET[m[1]] || m[1]) + m[2];
    s = s.replace(/ian$/, 'ien').replace(/ong$/, 'on').replace(/eng$/, 'en').replace(/ang$/, 'an');
    const out = latinToKatakana(s) || py;
    if (pyKataCache.size > 1000) pyKataCache.clear();
    pyKataCache.set(py, out);
    return out;
  }

  function englishWordToKatakana(word) {
    const cached = enKataCache.get(word);
    if (cached !== undefined) return cached;
    const lower = word.toLowerCase();
    let out;
    if (EN_DICT[lower]) {
      out = EN_DICT[lower];
    } else if (word.length === 1) {
      out = LETTER_KATA[lower] || word;
    } else if (word.length <= 4 && word === word.toUpperCase() && !/[AEIOU]/.test(word)) {
      out = lower.split('').map((c) => LETTER_KATA[c] || c).join('');
    } else {
      const norm = lower
        .replace(/tion\b/g, 'shon')
        .replace(/sion\b/g, 'jon')
        .replace(/ing\b/g, 'ingu')
        .replace(/ck/g, 'k')
        .replace(/qu/g, 'kw')
        .replace(/ee|ea/g, 'iー')
        .replace(/oo/g, 'uー')
        .replace(/ou/g, 'au')
        .replace(/ai/g, 'ei')
        .replace(/([a-z])e\b/g, '$1');
      out = latinToKatakana(norm) || word;
    }
    if (enKataCache.size > 3000) enKataCache.clear();
    enKataCache.set(word, out);
    return out;
  }

  function transformChineseToKatakana(text, intensity = 100) {
    const engine = window.pinyinPro && window.pinyinPro.pinyin;
    if (!engine) return text;
    const should = window.HardmodeShared.shouldTransform;

    return text.replace(CJK_RE, (run) => {
      if (!should(run, intensity)) return run;
      const arr = engine(run, { toneType: 'none', type: 'array' });
      let out = '';
      for (let i = 0; i < arr.length; i++) {
        out += pinyinSyllableToKatakana(arr[i]);
      }
      return out;
    });
  }

  function transformHiraganaToKatakana(text, intensity = 100) {
    const should = window.HardmodeShared.shouldTransform;
    return text.replace(HIRA_RE, (run) => {
      if (!should(run, intensity)) return run;
      let out = '';
      for (let i = 0; i < run.length; i++) {
        out += String.fromCharCode(run.charCodeAt(i) + 0x60);
      }
      return out;
    });
  }

  function transformEnglishToKatakana(text, intensity = 100) {
    const should = window.HardmodeShared.shouldTransform;
    return text.replace(EN_RE, (word) => (should(word, intensity) ? englishWordToKatakana(word) : word));
  }

  window.HardmodeKatakana = {
    englishWordToKatakana,
    transformChineseToKatakana,
    transformHiraganaToKatakana,
    transformEnglishToKatakana
  };
})();
