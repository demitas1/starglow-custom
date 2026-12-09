---
title: 和文と欧文の間のスペースは CSS に任せる
description: text-autospace で、和文と欧文・数字の間に自動で少しだけ間を空ける。
tags: [css, typography]
updated: 2026-12-09
---

和文の中に Astro や CSS のような欧文や 2026 のような数字が入ると、詰まって見えます。手で半角スペースを入れる人もいますが、文章を直すたびに入れ忘れが出ます。

```css
:lang(ja) {
  text-autospace: normal;
}
```

`text-autospace: normal` にすると、ブラウザーが和文と欧文・数字の間に 1/8 em ほどの間を自動で入れます。テキストそのものは変わらないので、コピーしたときに余計なスペースも入りません。対応していないブラウザーでは、ただ何も起きないだけです。

このノートは日本語だけにあります。英語のページでは「English version not available」と表示されます。
