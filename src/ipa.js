(() => {
  'use strict';

  // High-frequency English & web/tech dictionary -> IPA
  const IPA_DICT = {
    a: 'ə', an: 'æn', the: 'ðə', and: 'ænd', or: 'ɔːr', but: 'bʌt', not: 'nɒt',
    no: 'noʊ', yes: 'jɛs', ok: 'ˌoʊˈkeɪ', okay: 'ˌoʊˈkeɪ',
    i: 'aɪ', me: 'miː', my: 'maɪ', we: 'wiː', us: 'ʌs', our: 'aʊər',
    you: 'juː', your: 'jʊər', he: 'hiː', him: 'hɪm', his: 'hɪz',
    she: 'ʃiː', her: 'hɜːr', it: 'ɪt', its: 'ɪts', they: 'ðeɪ', them: 'ðɛm', their: 'ðɛər',
    is: 'ɪz', am: 'æm', are: 'ɑːr', was: 'wɒz', were: 'wɜːr', be: 'biː', been: 'bɪn', being: 'ˈbiːɪŋ',
    have: 'hæv', has: 'hæz', had: 'hæd', do: 'duː', does: 'dʌz', did: 'dɪd', done: 'dʌn',
    will: 'wɪl', would: 'wʊd', can: 'kæn', could: 'kʊd', should: 'ʃʊd', may: 'meɪ', might: 'maɪt', must: 'mʌst',
    this: 'ðɪs', that: 'ðæt', these: 'ðiːz', those: 'ðoʊz', here: 'hɪər', there: 'ðɛər',
    who: 'huː', what: 'wɒt', where: 'wɛər', when: 'wɛn', why: 'waɪ', how: 'haʊ', which: 'wɪtʃ',
    in: 'ɪn', on: 'ɒn', at: 'æt', to: 'tuː', for: 'fɔːr', of: 'ʌv', with: 'wɪð', by: 'baɪ',
    from: 'frʌm', about: 'əˈbaʊt', into: 'ˈɪntuː', out: 'aʊt', up: 'ʌp', down: 'daʊn',
    over: 'ˈoʊvər', under: 'ˈʌndər', again: 'əˈɡɛn', then: 'ðɛn', once: 'wʌns',
    all: 'ɔːl', any: 'ˈɛni', some: 'sʌm', more: 'mɔːr', most: 'moʊst', other: 'ˈʌðər',
    one: 'wʌn', two: 'tuː', three: 'θriː', four: 'fɔːr', five: 'faɪv',
    six: 'sɪks', seven: 'ˈsɛvən', eight: 'eɪt', nine: 'naɪn', ten: 'tɛn',
    new: 'njuː', old: 'oʊld', good: 'ɡʊd', bad: 'bæd', great: 'ɡreɪt', best: 'bɛst',
    big: 'bɪɡ', small: 'smɔːl', high: 'haɪ', low: 'loʊ', fast: 'fæst', slow: 'sloʊ',
    first: 'fɜːrst', last: 'læst', next: 'nɛkst', back: 'bæk', only: 'ˈoʊnli', also: 'ˈɔːlsoʊ',
    just: 'dʒʌst', now: 'naʊ', time: 'taɪm', day: 'deɪ', year: 'jɪər', today: 'təˈdeɪ',
    people: 'ˈpiːpəl', world: 'wɜːrld', life: 'laɪf', work: 'wɜːrk', way: 'weɪ',
    make: 'meɪk', get: 'ɡɛt', go: 'ɡoʊ', know: 'noʊ', take: 'teɪk', see: 'siː', come: 'kʌm',
    think: 'θɪŋk', look: 'lʊk', want: 'wɒnt', give: 'ɡɪv', use: 'juːz', find: 'faɪnd',
    tell: 'tɛl', ask: 'æsk', try: 'traɪ', call: 'kɔːl', need: 'niːd', feel: 'fiːl',
    hello: 'həˈloʊ', hi: 'haɪ', welcome: 'ˈwɛlkəm', thanks: 'θæŋks', please: 'pliːz', sorry: 'ˈsɒri',
    // Web & tech vocabulary
    google: 'ˈɡuːɡəl', github: 'ˈɡɪthʌb', youtube: 'ˈjuːtjuːb', bilibili: 'ˌbɪliˈbɪli',
    twitter: 'ˈtwɪtər', facebook: 'ˈfeɪsbʊk', reddit: 'ˈrɛdɪt', discord: 'ˈdɪskɔːrd',
    steam: 'stiːm', chrome: 'kroʊm', edge: 'ɛdʒ', firefox: 'ˈfaɪərfɒks', safari: 'səˈfɑːri',
    windows: 'ˈwɪndoʊz', linux: 'ˈlɪnəks', apple: 'ˈæpəl', android: 'ˈændrɔɪd', iphone: 'ˈaɪfoʊn',
    microsoft: 'ˈmaɪkrəsɒft', amazon: 'ˈæməzɒn', netflix: 'ˈnɛtflɪks',
    openai: 'ˌoʊpən.eɪˈaɪ', gemini: 'ˈdʒɛmɪnaɪ', claude: 'klɔːd', deepseek: 'ˈdiːpsiːk',
    login: 'ˈlɒɡɪn', logout: 'ˈlɒɡaʊt', sign: 'saɪn', signin: 'ˈsaɪn.ɪn', signup: 'ˈsaɪn.ʌp',
    register: 'ˈrɛdʒɪstər', account: 'əˈkaʊnt', profile: 'ˈproʊfaɪl',
    settings: 'ˈsɛtɪŋz', setting: 'ˈsɛtɪŋ', home: 'hoʊm', search: 'sɜːrtʃ',
    download: 'ˈdaʊnloʊd', upload: 'ˈʌploʊd', share: 'ʃɛər', like: 'laɪk', likes: 'laɪks',
    comment: 'ˈkɒmɛnt', comments: 'ˈkɒmɛnts', subscribe: 'səbˈskraɪb',
    follow: 'ˈfɒloʊ', following: 'ˈfɒloʊɪŋ', followers: 'ˈfɒloʊərz',
    notification: 'ˌnoʊtɪfɪˈkeɪʃən', notifications: 'ˌnoʊtɪfɪˈkeɪʃənz',
    message: 'ˈmɛsɪdʒ', messages: 'ˈmɛsɪdʒɪz', chat: 'tʃæt',
    video: 'ˈvɪdioʊ', videos: 'ˈvɪdioʊz', music: 'ˈmjuːzɪk', audio: 'ˈɔːdioʊ',
    image: 'ˈɪmɪdʒ', images: 'ˈɪmɪdʒɪz', photo: 'ˈfoʊtoʊ', news: 'njuːz', blog: 'blɒɡ',
    post: 'poʊst', posts: 'poʊsts', reply: 'rɪˈplaɪ', menu: 'ˈmɛnjuː', list: 'lɪst',
    page: 'peɪdʒ', tab: 'tæb', link: 'lɪŋk', click: 'klɪk', open: 'ˈoʊpən', close: 'kloʊz',
    save: 'seɪv', delete: 'dɪˈliːt', remove: 'rɪˈmuːv', edit: 'ˈɛdɪt', copy: 'ˈkɒpi', paste: 'peɪst',
    cancel: 'ˈkænsəl', confirm: 'kənˈfɜːrm', submit: 'səbˈmɪt', reset: 'ˌriːˈsɛt',
    update: 'ˈʌpdeɪt', upgrade: 'ˈʌpɡreɪd', install: 'ɪnˈstɔːl', version: 'ˈvɜːrʒən',
    system: 'ˈsɪstəm', error: 'ˈɛrər', warning: 'ˈwɔːrnɪŋ', success: 'səkˈsɛs',
    failed: 'feɪld', loading: 'ˈloʊdɪŋ', online: 'ˈɒnlaɪn', offline: 'ˈɒflaɪn',
    server: 'ˈsɜːrvər', client: 'ˈklaɪənt', browser: 'ˈbraʊzər', network: 'ˈnɛtwɜːrk',
    internet: 'ˈɪntərnɛt', cloud: 'klaʊd', data: 'ˈdeɪtə', database: 'ˈdeɪtəbeɪs',
    file: 'faɪl', files: 'faɪlz', folder: 'ˈfoʊldər', code: 'koʊd', script: 'skrɪpt',
    project: 'ˈprɒdʒɛkt', build: 'bɪld', test: 'tɛst', debug: 'ˌdiːˈbʌɡ', deploy: 'dɪˈplɔɪ',
    commit: 'kəˈmɪt', branch: 'bræntʃ', merge: 'mɜːrdʒ', pull: 'pʊl', push: 'pʊʃ',
    issue: 'ˈɪʃuː', issues: 'ˈɪʃuːz', star: 'stɑːr', stars: 'stɑːrz', fork: 'fɔːrk',
    release: 'rɪˈliːs', releases: 'rɪˈliːsɪz', readme: 'ˈriːdmiː', license: 'ˈlaɪsəns',
    security: 'sɪˈkjʊərɪti', privacy: 'ˈpraɪvəsi', terms: 'tɜːrmz', cookie: 'ˈkʊki',
    password: 'ˈpæswɜːrd', email: 'ˈiːmeɪl', user: 'ˈjuːzər', users: 'ˈjuːzərz',
    admin: 'ˈædmɪn', help: 'hɛlp', contact: 'ˈkɒntækt', support: 'səˈpɔːrt',
    play: 'pleɪ', pause: 'pɔːz', stop: 'stɒp', view: 'vjuː', show: 'ʃoʊ', hide: 'haɪd',
    filter: 'ˈfɪltər', sort: 'sɔːrt', hot: 'hɒt', top: 'tɒp', live: 'laɪv',
    game: 'ɡeɪm', games: 'ɡeɪmz', shop: 'ʃɒp', store: 'stɔːr', cart: 'kɑːrt',
    order: 'ˈɔːrdər', price: 'praɪs', free: 'friː', pro: 'proʊ', plus: 'plʌs',
    ultra: 'ˈʌltrə', max: 'mæks', mini: 'ˈmɪni', beta: 'ˈbeɪtə', alpha: 'ˈælfə',
    port: 'pɔːrt', host: 'hoʊst', local: 'ˈloʊkəl', global: 'ˈɡloʊbəl',
    javascript: 'ˈdʒɑːvəskrɪpt', typescript: 'ˈtaɪpskrɪpt', python: 'ˈpaɪθɒn',
    rust: 'rʌst', java: 'ˈdʒɑːvə',
    vip: 'viː.aɪ.piː', api: 'eɪ.piː.aɪ', ai: 'eɪ.aɪ', cpu: 'siː.piː.juː',
    gpu: 'dʒiː.piː.juː', ram: 'ræm', ssd: 'ɛs.ɛs.diː', ip: 'aɪ.piː',
    html: 'eɪtʃ.tiː.ɛm.ɛl', css: 'siː.ɛs.ɛs', json: 'ˈdʒeɪsən',
    http: 'eɪtʃ.tiː.tiː.piː', https: 'eɪtʃ.tiː.tiː.piː.ɛs', url: 'juː.ɑːr.ɛl',
    up: 'ʌp', pdf: 'piː.diː.ɛf', ui: 'juː.aɪ', ux: 'juː.ɛks'
  };

  const LETTER_IPA = {
    a: 'eɪ', b: 'biː', c: 'siː', d: 'diː', e: 'iː', f: 'ɛf',
    g: 'dʒiː', h: 'eɪtʃ', i: 'aɪ', j: 'dʒeɪ', k: 'keɪ', l: 'ɛl',
    m: 'ɛm', n: 'ɛn', o: 'oʊ', p: 'piː', q: 'kjuː', r: 'ɑːr',
    s: 'ɛs', t: 'tiː', u: 'juː', v: 'viː', w: 'ˈdʌbəljuː',
    x: 'ɛks', y: 'waɪ', z: 'ziː'
  };

  const ipaCache = new Map();
  const EN_RE = /[A-Za-z]+/g;

  const IPA_RULES = [
      [/^kn/, 'n'],
      [/^wr/, 'r'],
      [/^wh/, 'w'],
      [/tion\b/g, 'ʃən'],
      [/sion\b/g, 'ʒən'],
      [/ture\b/g, 'tʃər'],
      [/ough/g, 'oʊ'],
      [/ight/g, 'aɪt'],
      [/igh/g, 'aɪ'],
      [/eigh/g, 'eɪ'],
      [/tch/g, 'tʃ'],
      [/dge/g, 'dʒ'],
      [/ck/g, 'k'],
      [/qu/g, 'kw'],
      [/ph/g, 'f'],
      [/sh/g, 'ʃ'],
      [/ch/g, 'tʃ'],
      [/th/g, 'θ'],
      [/ng/g, 'ŋ'],
      [/ee/g, 'iː'],
      [/ea/g, 'iː'],
      [/oo/g, 'uː'],
      [/ai/g, 'eɪ'],
      [/ay/g, 'eɪ'],
      [/oi/g, 'ɔɪ'],
      [/oy/g, 'ɔɪ'],
      [/au/g, 'ɔː'],
      [/aw/g, 'ɔː'],
      [/ou/g, 'aʊ'],
      [/ow/g, 'oʊ'],
      [/ie/g, 'iː'],
      [/ar/g, 'ɑːr'],
      [/or/g, 'ɔːr'],
      [/er\b/g, 'ər'],
      [/er/g, 'ɜːr'],
      [/ir/g, 'ɜːr'],
      [/ur/g, 'ɜːr'],
      // Magic-e vowel lengthening
      [/a([bcdfghjklmnpqrstvwxyz])e\b/g, 'eɪ$1'],
      [/i([bcdfghjklmnpqrstvwxyz])e\b/g, 'aɪ$1'],
      [/o([bcdfghjklmnpqrstvwxyz])e\b/g, 'oʊ$1'],
      [/u([bcdfghjklmnpqrstvwxyz])e\b/g, 'juː$1'],
      // Soft c / g before e, i, y
      [/c(?=[eiy])/g, 's'],
      [/g(?=[eiy])/g, 'dʒ'],
      // Collapse doubled consonants
      [/([bcdfghjklmnpqrstvwxz])\1/g, '$1'],
      // Silent trailing e (for words > 2 chars)
      [/([bcdfghjklmnpqrstvwxyzʃʒθŋ])e\b/g, '$1'],
      // Trailing y -> i
      [/y\b/g, 'i'],
      // Remaining single letters
      [/c/g, 'k'],
      [/x/g, 'ks'],
      [/j/g, 'dʒ'],
      [/y/g, 'j'],
      [/g/g, 'ɡ'],
      [/a(?![ɪʊː])/g, 'æ'],
      [/e(?!ɪ)/g, 'ɛ'],
      [/i(?!ː)/g, 'ɪ'],
      [/o(?![ʊː])/g, 'ɒ'],
      [/u(?!ː)/g, 'ʌ']
  ];

  function rulesToIPA(lower) {
    let s = lower;
    for (let i = 0; i < IPA_RULES.length; i++) {
      s = s.replace(IPA_RULES[i][0], IPA_RULES[i][1]);
    }
    return s;
  }

  function englishWordToIPA(word) {
    const cached = ipaCache.get(word);
    if (cached !== undefined) return cached;

    const lower = word.toLowerCase();
    let out;

    if (IPA_DICT[lower]) {
      out = IPA_DICT[lower];
    } else if (word.length >= 2 && word.length <= 4 && word === word.toUpperCase() && !/[AEIOU]/.test(word)) {
      out = lower.split('').map((c) => LETTER_IPA[c] || c).join('.');
    } else if (word.length === 1) {
      out = LETTER_IPA[lower] || word;
    } else {
      out = rulesToIPA(lower);
    }

    if (ipaCache.size > 4000) ipaCache.clear();
    ipaCache.set(word, out);
    return out;
  }

  function transformEnglishToIPA(text, intensity = 100) {
    const should = window.HardmodeShared.shouldTransform;
    return text.replace(EN_RE, (word) => (should(word, intensity) ? `/${englishWordToIPA(word)}/` : word));
  }

  window.HardmodeIPA = {
    englishWordToIPA,
    transformEnglishToIPA
  };
})();
