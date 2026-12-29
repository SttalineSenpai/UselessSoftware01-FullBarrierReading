(() => {
  'use strict';

  const { DEFAULT_SETTINGS } = window.HardmodeShared;

  const SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'EMBED',
    'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'CANVAS', 'SVG', 'MATH'
  ]);
  const CODE_TAGS = new Set(['CODE', 'PRE', 'KBD', 'SAMP']);

  const HAS_CJK = /[\u4e00-\u9fff]/;
  const HAS_HIRA = /[\u3041-\u3096]/;
  const HAS_EN = /[A-Za-z]/;
  const HAS_NUM = /[\d\uff10-\uff19]/;

  const TIGHT_STYLE_ID = 'hardmode-web-tight-style';
  const TIGHT_CSS = `
    [data-hardmode-tight="1"] { letter-spacing: -0.08em !important; font-size: 0.84em !important; }
    [data-hardmode-tight="2"] { letter-spacing: -0.12em !important; font-size: 0.72em !important; line-height: 1.1 !important; }
  `;

  const MAX_CACHE_SIZE = 3000;
  const CACHE_EVICT_COUNT = 500;
  const MAX_TRACKED_BEFORE_PRUNE = 4000;
  const FRAME_BUDGET_MS = 8;

  let settings = { ...DEFAULT_SETTINGS };
  let lastSettingsSig = '';
  const originalTextMap = new WeakMap();
  const lastWrittenMap = new WeakMap();
  const observedRoots = new WeakSet();
  const styledRoots = new WeakSet();
  const trackedNodes = new Set();
  const tightenedElements = new Set();
  const transformCache = new Map();

  // O(1) cursor queues (avoids O(N^2) Array.shift())
  let rootQueue = [];
  let rootQueueIdx = 0;
  const rootQueueSet = new Set();

  let textQueue = [];
  let textQueueIdx = 0;
  let reapplyQueue = [];
  let reapplyQueueIdx = 0;
  let scanScheduled = false;

  const tightQueue = new Set();
  let tightScheduled = false;

  const scheduleIdle = window.requestIdleCallback
    ? (fn) => window.requestIdleCallback(fn, { timeout: 250 })
    : (fn) => setTimeout(fn, 32);

  function getSettingsSig(s) {
    return JSON.stringify(s);
  }

  function applySettingsIfChanged(next) {
    const merged = { ...DEFAULT_SETTINGS, ...next };
    const sig = getSettingsSig(merged);
    if (sig === lastSettingsSig) return false;
    lastSettingsSig = sig;
    settings = merged;
    reapplyAll();
    return true;
  }

  function isHostDisabled() {
    const host = window.location.hostname;
    return Boolean(host && Array.isArray(settings.disabledHosts) && settings.disabledHosts.includes(host));
  }

  function isActive() {
    return Boolean(settings.enabled && !isHostDisabled());
  }

  function ensureStyleInRoot(root) {
    if (!root || styledRoots.has(root)) return;
    styledRoots.add(root);
    const target = (root === document.body || root === document)
      ? (document.head || document.documentElement)
      : root;
    if (!target || (target.querySelector && target.querySelector(`#${TIGHT_STYLE_ID}`))) return;
    const style = document.createElement('style');
    style.id = TIGHT_STYLE_ID;
    style.textContent = TIGHT_CSS;
    target.appendChild(style);
  }

  function isElementExcluded(el) {
    let cur = el;
    while (cur) {
      if (SKIP_TAGS.has(cur.tagName)) return true;
      if (settings.skipCodeBlocks && CODE_TAGS.has(cur.tagName)) return true;
      if (cur.isContentEditable) return true;
      if (cur.dataset && cur.dataset.hardmodeIgnore === 'true') return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function cacheSet(key, val) {
    if (transformCache.size >= MAX_CACHE_SIZE) {
      let n = 0;
      for (const k of transformCache.keys()) {
        transformCache.delete(k);
        if (++n >= CACHE_EVICT_COUNT) break;
      }
    }
    transformCache.set(key, val);
  }

  function transformText(original) {
    if (!original || !original.trim() || !isActive()) return original;

    const cached = transformCache.get(original);
    if (cached !== undefined) return cached;

    let result = original;
    const lang = settings.lang || 'zh';
    const intensity = settings.intensity ?? 100;

    if (lang === 'zh') {
      // 中文模式：其他文字(英/日) -> 漢字拼音 -> 財務大寫數字
      if (settings.zhOtherText) {
        if (HAS_EN.test(result)) {
          if (settings.zhOtherMode === 'katakana' && window.HardmodeKatakana) {
            result = window.HardmodeKatakana.transformEnglishToKatakana(result, intensity);
          } else if (window.HardmodeIPA) {
            result = window.HardmodeIPA.transformEnglishToIPA(result, intensity);
          }
        }
        if (HAS_HIRA.test(result) && window.HardmodeKatakana) {
          result = window.HardmodeKatakana.transformHiraganaToKatakana(result, intensity);
        }
      }
      if (settings.zhPinyin && HAS_CJK.test(result) && window.HardmodePinyin) {
        result = window.HardmodePinyin.transformChineseToPinyin(result, {
          intensity,
          spaced: !settings.zhPinyinTight
        });
      }
      if (settings.zhNumerals && HAS_NUM.test(result) && window.HardmodeNumerals) {
        result = window.HardmodeNumerals.transformNumerals(result, {
          system: 'zh',
          mode: settings.zhNumeralMode,
          traditional: settings.zhTraditional,
          intensity
        });
      }
    } else if (lang === 'ja') {
      // 日語模式：英文片假名 -> 普通日文(平假名)片假名 -> 日本數字(大字/漢數字)
      if (settings.jaEnglishKatakana && HAS_EN.test(result) && window.HardmodeKatakana) {
        result = window.HardmodeKatakana.transformEnglishToKatakana(result, intensity);
      }
      if (settings.jaKatakana && HAS_HIRA.test(result) && window.HardmodeKatakana) {
        result = window.HardmodeKatakana.transformHiraganaToKatakana(result, intensity);
      }
      if (settings.jaNumerals && HAS_NUM.test(result) && window.HardmodeNumerals) {
        result = window.HardmodeNumerals.transformNumerals(result, {
          system: 'ja',
          jaNumeralStyle: settings.jaNumeralStyle,
          intensity
        });
      }
    } else if (lang === 'en') {
      // 英語模式：英文國際音標 -> 羅馬數字 (必須先轉 IPA 再轉羅馬數字，避免羅馬字母被轉成 IPA)
      if (settings.enIPA && HAS_EN.test(result) && window.HardmodeIPA) {
        result = window.HardmodeIPA.transformEnglishToIPA(result, intensity);
      }
      if (settings.enRoman && HAS_NUM.test(result) && window.HardmodeNumerals) {
        result = window.HardmodeNumerals.transformNumerals(result, {
          system: 'roman',
          intensity
        });
      }
    }

    cacheSet(original, result);
    return result;
  }

  function pruneDisconnected() {
    for (const node of trackedNodes) {
      if (!node.isConnected) trackedNodes.delete(node);
    }
    for (const el of tightenedElements) {
      if (!el.isConnected) tightenedElements.delete(el);
    }
  }

  // Batched read-then-write pass: 1 layout calculation instead of N forced reflows
  function flushTightQueue() {
    tightScheduled = false;
    if (!isActive() || tightQueue.size === 0) {
      tightQueue.clear();
      return;
    }

    const overflowing = [];
    for (const el of tightQueue) {
      if (!el.isConnected || el.children.length > 0) continue;
      if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
        overflowing.push([el, el.scrollWidth / el.clientWidth]);
      }
    }
    tightQueue.clear();

    for (let i = 0; i < overflowing.length; i++) {
      const [el, ratio] = overflowing[i];
      el.dataset.hardmodeTight = ratio > 1.35 ? '2' : '1';
      tightenedElements.add(el);
    }

    if (trackedNodes.size > MAX_TRACKED_BEFORE_PRUNE) {
      pruneDisconnected();
    }
  }

  function scheduleTightCheck(el) {
    if (!el || el.children.length > 0) return;
    tightQueue.add(el);
    if (!tightScheduled) {
      tightScheduled = true;
      scheduleIdle(flushTightQueue);
    }
  }

  function processTextNode(node, alreadyValidatedParent) {
    if (!node || node.nodeType !== Node.TEXT_NODE || !node.isConnected) return;
    const parent = node.parentElement;
    if (!parent) return;
    if (!alreadyValidatedParent && isElementExcluded(parent)) return;

    const current = node.nodeValue;
    if (!current || !current.trim()) return;
    if (lastWrittenMap.get(node) === current && originalTextMap.has(node)) return;

    originalTextMap.set(node, current);
    trackedNodes.add(node);

    const nextText = transformText(current);
    if (nextText !== current) {
      node.nodeValue = nextText;
      lastWrittenMap.set(node, nextText);
      if (parent.children.length === 0) scheduleTightCheck(parent);
    } else {
      lastWrittenMap.set(node, current);
    }
  }

  function enqueueNode(node) {
    if (!node || rootQueueSet.has(node)) return;
    rootQueueSet.add(node);
    rootQueue.push(node);
    if (!scanScheduled) {
      scanScheduled = true;
      requestAnimationFrame(processScanQueue);
    }
  }

  function collectTextNodes(root, out) {
    if (!root || !root.isConnected) return;

    if (root.nodeType === Node.TEXT_NODE) {
      out.push(root);
      return;
    }

    if (
      root.nodeType !== Node.ELEMENT_NODE &&
      root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE &&
      root.nodeType !== Node.DOCUMENT_NODE
    ) {
      return;
    }

    if (root.nodeType === Node.ELEMENT_NODE) {
      if (isElementExcluded(root)) return;
      if (root.shadowRoot) {
        observeRoot(root.shadowRoot);
        collectTextNodes(root.shadowRoot, out);
      }
    }

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      {
        acceptNode(n) {
          if (n.nodeType === Node.ELEMENT_NODE) {
            if (SKIP_TAGS.has(n.tagName)) return NodeFilter.FILTER_REJECT;
            if (settings.skipCodeBlocks && CODE_TAGS.has(n.tagName)) return NodeFilter.FILTER_REJECT;
            if (n.isContentEditable) return NodeFilter.FILTER_REJECT;
            if (n.dataset && n.dataset.hardmodeIgnore === 'true') return NodeFilter.FILTER_REJECT;
            return n.shadowRoot ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
          }
          return n.nodeValue && n.nodeValue.trim()
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_REJECT;
        }
      }
    );

    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeType === Node.TEXT_NODE) {
        out.push(n);
      } else if (n.shadowRoot) {
        observeRoot(n.shadowRoot);
        collectTextNodes(n.shadowRoot, out);
      }
    }
  }

  function processScanQueue() {
    scanScheduled = false;
    const start = performance.now();

    // Time-sliced reapply for existing tracked nodes (even when restoring originals on disable)
    while (reapplyQueueIdx < reapplyQueue.length && performance.now() - start < FRAME_BUDGET_MS) {
      const node = reapplyQueue[reapplyQueueIdx++];
      if (!node || !node.isConnected) {
        trackedNodes.delete(node);
        continue;
      }
      const orig = originalTextMap.get(node);
      if (orig === undefined) continue;
      const parent = node.parentElement;
      const nextText = (!isActive() || !parent || isElementExcluded(parent))
        ? orig
        : transformText(orig);
      if (node.nodeValue !== nextText) node.nodeValue = nextText;
      lastWrittenMap.set(node, node.nodeValue);
      if (isActive() && nextText !== orig && parent && parent.children.length === 0) {
        scheduleTightCheck(parent);
      }
    }
    if (reapplyQueueIdx >= reapplyQueue.length) {
      reapplyQueue = [];
      reapplyQueueIdx = 0;
    }

    if (!isActive()) {
      rootQueue = [];
      rootQueueIdx = 0;
      rootQueueSet.clear();
      textQueue = [];
      textQueueIdx = 0;
      if (reapplyQueueIdx < reapplyQueue.length) {
        scanScheduled = true;
        requestAnimationFrame(processScanQueue);
      }
      return;
    }

    while (rootQueueIdx < rootQueue.length && performance.now() - start < FRAME_BUDGET_MS * 0.4) {
      const root = rootQueue[rootQueueIdx++];
      rootQueueSet.delete(root);
      collectTextNodes(root, textQueue);
    }
    if (rootQueueIdx >= rootQueue.length) {
      rootQueue = [];
      rootQueueIdx = 0;
    }

    while (textQueueIdx < textQueue.length && performance.now() - start < FRAME_BUDGET_MS) {
      processTextNode(textQueue[textQueueIdx++], true);
    }
    if (textQueueIdx >= textQueue.length) {
      textQueue = [];
      textQueueIdx = 0;
    }

    if (reapplyQueueIdx < reapplyQueue.length || rootQueueIdx < rootQueue.length || textQueueIdx < textQueue.length) {
      scanScheduled = true;
      requestAnimationFrame(processScanQueue);
    }
  }

  function observeRoot(root) {
    if (!root || observedRoots.has(root)) return;
    observedRoots.add(root);
    ensureStyleInRoot(root);

    const mo = new MutationObserver((mutations) => {
      if (!isActive()) return;
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === 'characterData' && m.target) {
          if (lastWrittenMap.get(m.target) !== m.target.nodeValue) {
            enqueueNode(m.target);
          }
        } else if (m.type === 'childList') {
          const added = m.addedNodes;
          for (let j = 0; j < added.length; j++) {
            const node = added[j];
            if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) {
              enqueueNode(node);
            }
          }
        }
      }
    });

    mo.observe(root, { childList: true, subtree: true, characterData: true });
  }

  function recountTransformed() {
    let count = 0;
    for (const node of trackedNodes) {
      if (!node.isConnected) {
        trackedNodes.delete(node);
        continue;
      }
      const orig = originalTextMap.get(node);
      if (orig !== undefined && node.nodeValue !== orig) count++;
    }
    return count;
  }

  function clearTightened() {
    for (const el of tightenedElements) {
      if (el.isConnected) delete el.dataset.hardmodeTight;
    }
    tightenedElements.clear();
    tightQueue.clear();
  }

  function reapplyAll() {
    transformCache.clear();
    clearTightened();

    if (trackedNodes.size > 0) {
      reapplyQueue = Array.from(trackedNodes);
      reapplyQueueIdx = 0;
      if (!scanScheduled) {
        scanScheduled = true;
        requestAnimationFrame(processScanQueue);
      }
    }

    if (isActive() && document.body) {
      observeRoot(document.body);
      enqueueNode(document.body);
    }
  }

  function boot() {
    if (!document.body) return;
    lastSettingsSig = getSettingsSig(settings);
    observeRoot(document.body);
    if (isActive()) enqueueNode(document.body);
  }

  function loadAndRun() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => {
        settings = { ...DEFAULT_SETTINGS, ...stored };
        boot();
      });

      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'sync') return;
        const next = { ...settings };
        for (const [k, v] of Object.entries(changes)) next[k] = v.newValue;
        applySettingsIfChanged(next);
      });

      chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
        if (!msg) return;
        if (msg.type === 'HARDMODE_APPLY_SETTINGS' && msg.settings) {
          applySettingsIfChanged(msg.settings);
          sendResponse({ count: recountTransformed() });
        } else if (msg.type === 'HARDMODE_GET_STATS') {
          sendResponse({
            count: recountTransformed(),
            host: window.location.hostname || '(local file)'
          });
        }
      });
    } else {
      boot();
    }
  }

  window.HardmodeEngine = {
    transformText,
    applySettings(next) {
      applySettingsIfChanged({ ...settings, ...next });
    },
    getStats() {
      return { count: recountTransformed() };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadAndRun);
  } else {
    loadAndRun();
  }
})();
