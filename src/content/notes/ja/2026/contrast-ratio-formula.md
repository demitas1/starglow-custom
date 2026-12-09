---
title: コントラスト比を式で書く
description: パレットの検査で使っている WCAG のコントラスト比の式。長い式はスクロールする数式として。
tags: [accessibility, colour]
updated: 2026-11-24
---

パレットの検査では、2 つの相対輝度を比べます。明るいほうの色を $L_1$、暗いほうを $L_2$ とします。本文のテキストには 4.5 以上の比が必要です:

$$
\frac{L_1 + 0.05}{L_2 + 0.05} \geq 4.5
$$

それぞれの輝度は、リニアな赤・緑・青のチャンネルの重み付きの和です。ほとんどを緑が占めます:

$$
L = 0.2126\,R + 0.7152\,G + 0.0722\,B
$$

各チャンネルは、先に sRGB の値 $c$ からリニアに変換します。ここが長いところです:

$$
R, G, B = \begin{cases} \dfrac{c}{12.92} & \text{if } c \leq 0.04045 \\[1ex] \left(\dfrac{c + 0.055}{1.055}\right)^{2.4} & \text{otherwise} \end{cases} \qquad \text{with } c = \frac{\text{channel}}{255}, \quad \text{channel} \in \{0, 1, \ldots, 255\}
$$

このノートは `features.math` のデモです。KaTeX がビルド時に数式を描画し、数式のあるページだけがスタイルシートを読み込みます。
