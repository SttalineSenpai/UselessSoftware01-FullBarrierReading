# 10 Most Useless Software in the World (#1): Full-Barrier Reading

[中文](README.md) | [日本語](README.ja.md) | **English**

> Browsing the web has become far too convenient. It's time to introduce **Anti-Accessibility**.

A 100% offline Chrome / Edge (Manifest V3) browser extension featuring **Chinese, Japanese, and English** torture modes. Supports Ajax / SPA dynamic content, Shadow DOM, and iframes with time-sliced 60fps rendering and automatic overflow shrink.

---

## Language Modes

### English Mode
* **IPA Transcription**: Converts every English word into the International Phonetic Alphabet.
* **Roman Numerals**: Replaces all Arabic numerals with Roman numerals.

```text
Before: Welcome to GitHub! Windows 11, Linux 2026, 42 stars.
After:  /ˈwɛlkəm/ /tuː/ /ˈɡɪthʌb/! /ˈwɪndoʊz/ XI, /ˈlɪnəks/ MMXXVI, XLII /stɑːrz/.
```

### Chinese Mode (中文)
* **Chinese Financial Uppercase Numerals** (`壹貳參肆`, reading / digit-by-digit, Traditional / Simplified)
* **Toned Pinyin** (offline `pinyin-pro`, spaced or unspaced)
* **Other Scripts** (English to IPA / Katakana, Hiragana to Katakana)

```text
Before: 立即登录 Bilibili，播放量 12.5万，VIP 仅需 ¥1999.90！
After:  lì jí dēng lù /ˌbɪliˈbɪli/，bō fàng liàng 壹拾貳點伍wàn，/viː.aɪ.piː/ jǐn xū ¥壹仟玖佰玖拾玖點玖零！
```

### Japanese Mode (日本語)
* **Japanese Numerals** (Formal Daiji `壱弐参` or standard Kanji `一二三`)
* **Full Katakana** (Converts all Hiragana to Katakana)
* **English to Katakana** (Wasei-style Katakana transcription)

```text
Before: こんにちは！気温は 24.5 度です。GitHub Settings から Download (2026年12月29日)
After:  コンニチハ！気温ハ 弐拾四・五 度デス。ギットハブ セッティングス カラ ダウンロード (弐阡零弐拾六年壱拾弐月弐拾九日)
```

---

## Installation

1. Open `chrome://extensions/` (or `edge://extensions/`).
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select this repository folder.
4. Click the extension icon in the toolbar to switch language modes.

You can also open `demo.html` directly in your browser to preview all three modes without installing.

---

## Credits & License

* Offline Chinese Pinyin conversion is powered by [pinyin-pro](https://github.com/zh-lx/pinyin-pro) (MIT License).
* Licensed under the [MIT License](LICENSE). See [CHANGELOG.md](CHANGELOG.md) for release notes.
