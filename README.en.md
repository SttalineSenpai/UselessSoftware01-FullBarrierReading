# 10 Most Useless Software in the World (#1): Full-Barrier Reading

[中文](README.md) | [日本語](README.ja.md) | **English**

> Browsing the web has become far too easy. Time to add a little friction.

An offline Chrome / Edge browser extension with **Chinese, Japanese, and English** modes that transforms visible text on webpages in real time.

---

## Language Modes

### English Mode
* **English to IPA**: Converts English words into the International Phonetic Alphabet.
* **Integers to Roman Numerals**: Converts integers into Roman numerals (decimals are left untouched).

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
* **Hiragana to Katakana, preserving Kanji**
* **English to Katakana** (Japanese-style phonetic transcription)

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

## Permissions & Privacy

When loading the extension, the browser will ask for permission to *Read and change your data on all websites*:

* **Why it's needed**: The extension directly modifies visible text nodes on whichever webpage you visit.
* **100% local & offline**: All transformations run locally inside your browser. It makes zero network requests and never collects, stores, or transmits any browsing data.
* **One-click pause**: Use the top-right switch to disable globally, the bottom-left pause icon (`⏸`) to pause only the current site, or the code icon (`</>`) to skip code blocks.

---

## Credits & License

* Offline Chinese Pinyin conversion is powered by [pinyin-pro](https://github.com/zh-lx/pinyin-pro) (MIT License).
* Licensed under the [MIT License](LICENSE). See [CHANGELOG.md](CHANGELOG.md) for release notes.
