# 世界上最没用的十个软件（一）：全障碍阅读

**中文** | [日本語](README.ja.md) | [English](README.en.md)

> 现代人上网太容易了，是时候为互联网加上一点**全障碍阅读体验**。

一个纯离线运行的 Chrome / Edge（Manifest V3）浏览器扩展，提供**中 / 日 / 英**三国语言折磨模式，支持 Ajax 动态加载、Shadow DOM 与 iframe，并采用时间切片渲染与自动防挤压微缩。

---

## 三国语言模式

### 中文模式
* **财务防伪大写数字**（支持「读数 / 逐位」、「繁 / 简」切换）
* **全汉字带声调拼音**（内置离线 `pinyin-pro`，支持「空格 / 连拼」）
* **其他文字**（英文转国际音标或片假名、日文平假名转片假名）

```text
原文：立即登录 Bilibili，播放量 12.5万，VIP 仅需 ¥1999.90！
效果：lì jí dēng lù /ˌbɪliˈbɪli/，bō fàng liàng 壹拾貳點伍wàn，/viː.aɪ.piː/ jǐn xū ¥壹仟玖佰玖拾玖點玖零！
```

### 日本語模式
* **日本数字**（支持银行/法律「大字 `壱弐参`」与标准「漢数字 `一二三`」）
* **普通日文全片假名化**（平假名全部转为片假名）
* **英语片假名化**（日式英语音译）

```text
原文：こんにちは！気温は 24.5 度です。GitHub Settings から Download (2026年12月29日)
效果：コンニチハ！気温ハ 弐拾四・五 度デス。ギットハブ セッティングス カラ ダウンロード (弐阡零弐拾六年壱拾弐月弐拾九日)
```

### English 模式
* **国际音标（IPA）**：英文单词全部转为国际音标
* **罗马数字**：阿拉伯数字全部转为罗马数字

```text
原文：Welcome to GitHub! Windows 11, Linux 2026, 42 stars.
效果：/ˈwɛlkəm/ /tuː/ /ˈɡɪthʌb/! /ˈwɪndoʊz/ XI, /ˈlɪnəks/ MMXXVI, XLII /stɑːrz/.
```

---

## 安装方式

1. 打开 `chrome://extensions/`（或 `edge://extensions/`）。
2. 开启右上角 **开发者模式（Developer mode）**。
3. 点击 **加载已解压的扩展程序（Load unpacked）**，选择本仓库根目录。
4. 点击浏览器右上角扩展图标，切换语言模式即可。

也可以直接用浏览器打开仓库内的 `demo.html` 免安装体验。

---

## 致谢与协议

* 中文拼音引擎采用开源项目 [pinyin-pro](https://github.com/zh-lx/pinyin-pro)（MIT License），已离线打包于 `vendor/pinyin-pro.js`。
* 本项目采用 [MIT License](LICENSE) 开源协议；版本记录见 [CHANGELOG.md](CHANGELOG.md)。
