# Changelog

## [1.0.0] - 2026-12-29

### Added
- **Trilingual Modes (ZH / JA / EN)**:
  - **中文模式**: Chinese financial uppercase numerals (`壹貳參肆`, reading/digit, Traditional/Simplified), toned Pinyin (`pinyin-pro` offline bundle, spaced/unspaced), and IPA/Katakana for other scripts.
  - **日本語模式**: Japanese Daiji (`壱弐参`) & Kanji (`一二三`) numerals, Hiragana-to-Katakana conversion, and English-to-Katakana transcription.
  - **English Mode**: English-to-IPA phonetic transcription and Roman numerals (`I`, `V`, `X`, `L`, `C`, `D`, `M`).
- **Performance & Compatibility**:
  - Manifest V3 Chrome / Edge extension with `all_frames` and open Shadow DOM support.
  - 8ms time-sliced `requestAnimationFrame` queue with `O(1)` cursors and string-level caching.
  - Batched read-then-write overflow auto-shrink (`data-hardmode-tight`) to prevent layout crowding.
- **Minimal Popup UI & Trilingual Documentation**:
  - Compact icon-driven popup with per-site pause, code-block skip, and intensity slider.
  - Local `demo.html` playground and trilingual READMEs (`README.md`, `README.ja.md`, `README.en.md`).
