---
title: How the theme toggle works
description: The path from a click on the theme button to a repainted page, drawn as Mermaid diagrams in the palette's colours.
tags: [css, javascript]
updated: 2026-12-09
---

The mode is chosen before the first paint, so a dark page never flashes light. A small inline script runs in `<head>`:

```mermaid
flowchart TD
  accTitle: Choosing the first mode
  accDescr: A stored choice wins; otherwise the configured default, which may follow the OS.
  A[Page load] --> B{Stored choice?}
  B -- yes --> C[Use it]
  B -- no --> D{defaultMode}
  D -- dark / light --> C
  D -- system --> E[prefers-color-scheme] --> C
  C --> F["Set data-theme on #lt;html#gt;"]
```

A click then only flips one attribute. Everything else, including these diagrams, follows from it:

```mermaid
sequenceDiagram
  accTitle: One click on the theme button
  accDescr: The button stores the new mode and sets data-theme; CSS repaints and the diagrams redraw.
  actor Reader
  participant Button as Theme button
  participant Storage as localStorage
  participant Root as html[data-theme]
  Reader->>Button: click
  Button->>Storage: save "light" or "dark"
  Button->>Root: set data-theme
  Root-->>Reader: palette variables repaint the page
  Root-->>Reader: diagrams redraw in the new colours
```

Toggle the theme now: both diagrams take the other palette's colours.
