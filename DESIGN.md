---
name: Housed
description: Garden theme. Warm oat paper, deep green ink, one leaf-green accent on tappable things.
colors:
  ground: "#f7f1df"
  surface: "#eee6d1"
  card: "#fbf7ea"
  text: "#072311"
  body: "#223c28"
  muted: "#3f4e3d"
  rule: "#c7c9b8"
  accent: "#1c6316"
  accent-hover: "#104a0b"
  on-accent: "#f8f5ea"
  tint: "#c3dba6"
  band: "#072311"
  band-card: "#16321f"
  on-band: "#f7f1df"
  on-band-muted: "#cacdb7"
  saffron: "#9d6300"
  error: "#ce2c31"
typography:
  display: { fontFamily: "Vollkorn, Georgia, serif", fontSize: "2.25rem", fontWeight: 600, lineHeight: 1.04, letterSpacing: "-0.01em" }
  body: { fontFamily: "Hanken Grotesk, Arial, sans-serif", fontSize: "1rem", fontWeight: 400, lineHeight: 1.5 }
  label: { fontFamily: "Hanken Grotesk, Arial, sans-serif", fontSize: "0.8125rem", fontWeight: 700, lineHeight: 1.25 }
rounded:
  card: "4px"
  input: "12px"
  pill: "999px"
components:
  button-primary: { backgroundColor: "{colors.accent}", textColor: "{colors.on-accent}", rounded: "{rounded.pill}", height: "48px" }
  button-outline: { backgroundColor: "transparent", textColor: "{colors.text}", rounded: "{rounded.pill}", height: "48px" }
  input: { backgroundColor: "{colors.card}", textColor: "{colors.text}", rounded: "{rounded.input}", height: "48px" }
  price-card: { backgroundColor: "{colors.card}", rounded: "{rounded.card}", padding: "18px" }
---

# Design System: Housed

## Overview
Flat paper, hairline borders, soft tints. A serif for headings and prices, a grotesk for everything else. Green is the only accent and marks what you can tap. Source of truth: `src/styles/global.css`.

## Colors
Light values are in the frontmatter. The dark theme (`prefers-color-scheme: dark`) redefines the same custom properties; it is never a browser inversion of the light page.

## Typography
Vollkorn 600 for `h1`-`h3` and prices. Hanken Grotesk 400-700 for the rest. Both self-hosted and subset; the rupee sign comes from a one-glyph Manrope file. Running text is at most 62ch.

## Layout
One column on phones with `--gx` 20px. From 1024px `--gx` is 64px and release pages use a main column plus a 380px sticky card. Page wrap 1366px.

## Elevation & Depth
No shadows except under the floating phone bar and the open menu. Depth comes from the surface, card and band tones.

## Shapes
4px on cards and panels, 12px on inputs, pills for buttons and chips.

## Components
- **Buttons:** pill, 48px, bold. Filled is the callback submit; other actions are outlined.
- **Price card:** hairline card; the first card takes the tint.
- **Band:** the dark green section for rooms; the footer uses the same tone.

## Do's and Don'ts
### Do:
- **Do** keep one filled button per screen.
- **Do** keep layout shift at 0: every image has width and height.
- **Do** keep inline CSS under 20 KB compressed (gzip). The limit is the compressed size, not raw (Shashi, 19 Dec 2026).
- **Do** show a room photo whole where the space allows.

### Don't:
- **Don't** add fonts or JavaScript.
- **Don't** set text beside a photo in a column under 45 characters.
- **Don't** show the same photo twice on one screen.
