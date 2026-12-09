---
title: The contrast ratio, written out
description: The WCAG contrast formula behind the palette check, as math, with the long version as a scrolling equation.
tags: [accessibility, colour]
updated: 2026-11-24
---

The palette check compares two relative luminances, $L_1$ for the lighter colour and $L_2$ for the darker one. Body text needs a ratio of at least $4.5$:

$$
\frac{L_1 + 0.05}{L_2 + 0.05} \geq 4.5
$$

Each luminance weights the linear red, green and blue channels, so green counts for most of it:

$$
L = 0.2126\,R + 0.7152\,G + 0.0722\,B
$$

Each channel is linearised from its sRGB value $c$ first, which is the long part:

$$
R, G, B = \begin{cases} \dfrac{c}{12.92} & \text{if } c \leq 0.04045 \\[1ex] \left(\dfrac{c + 0.055}{1.055}\right)^{2.4} & \text{otherwise} \end{cases} \qquad \text{with } c = \frac{\text{channel}}{255}, \quad \text{channel} \in \{0, 1, \ldots, 255\}
$$

This note is the demo for `features.math`: KaTeX renders the formulas at build time, and only pages with math load its stylesheet.
