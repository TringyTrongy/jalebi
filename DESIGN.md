---
name: The jalebi draws itself
description: One glossy orange thread on the flat hot pink of a sweet box.
colors:
  box-pink: "#c4125f"
  plum: "#4d0629"
  sugar: "#fff3f7"
  gold: "#ffc65c"
  pink-hover: "#9c0c4a"
  gold-hover: "#ffe0a3"
  pressed-text: "#8d0a45"
  focus: "#ffffff"
  syrup-raw: "#ffde99"
  syrup-gold: "#ffa31a"
  syrup-fried: "#ff7804"
  syrup-deep: "#f76100"
  syrup-rim: "#6b0f05"
typography:
  display:
    fontFamily: "Modak, system-ui, sans-serif"
    fontSize: "clamp(3.4rem, 6.4vw, 6.4rem)"
    fontWeight: 400
    lineHeight: 0.82
  headline:
    fontFamily: "Modak, system-ui, sans-serif"
    fontSize: "2.7rem"
    fontWeight: 400
    lineHeight: 0.95
  readout:
    fontFamily: "Hind, system-ui, sans-serif"
    fontSize: "1.4rem"
    fontWeight: 600
    lineHeight: 1.2
    fontFeature: "tnum"
  status:
    fontFamily: "Hind, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Hind, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "Hind, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1
  small:
    fontFamily: "Hind, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
rounded:
  pill: "99px"
spacing:
  sm: "0.6rem"
  md: "1.1rem"
  lg: "2rem"
  xl: "3.2rem"
components:
  button:
    textColor: "{colors.sugar}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0.2rem 1.2rem 0"
    height: "2.9rem"
  button-hover:
    backgroundColor: "{colors.pink-hover}"
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.plum}"
    rounded: "{rounded.pill}"
  button-primary-hover:
    backgroundColor: "{colors.gold-hover}"
  button-pressed:
    backgroundColor: "{colors.sugar}"
    textColor: "{colors.pressed-text}"
  slider-track:
    backgroundColor: "{colors.plum}"
    rounded: "{rounded.pill}"
    height: "0.7rem"
  slider-thumb:
    backgroundColor: "{colors.box-pink}"
    size: "2rem"
  reading-panel:
    backgroundColor: "{colors.plum}"
    textColor: "{colors.sugar}"
    typography: "{typography.body}"
    padding: "2rem clamp(1.2rem, 4vw, 4rem) 4rem"
---

# Design System: The jalebi draws itself

## Overview

**Creative North Star: "The Sweet Box"**

The hot pink of an Indian sweet box, kept as one flat colour, with one glossy orange thing on it. The thread of batter is the only object with volume, light and shadow. Type is fat and dough-like in gold; everything else is plain and pale.

The voice is playful but exact. The first screen is for pouring; a deep plum panel below shows the same thread at five hand speeds and explains it.

**Key Characteristics:**
- A full flat pink first screen with no frame around the pan.
- Glossy, lit orange belongs to the batter alone.
- Fat gold headings, pale sugar text.
- Pill buttons and one large slider.

## Colors

One saturated ground, one deep companion, gold for emphasis and orange for batter.

### Primary
- **Sweet-box pink** (`box-pink`): the first screen, the pan itself, the slider thumb's centre and the browser theme colour.
- **Box gold** (`gold`): headings, the primary button, the slider thumb ring, links, speed figures and text selection.

### Secondary
- **Syrup plum** (`plum`): the reading panel, the slider track and text on gold.

### Tertiary (the batter)
Set in the shader, lit from the upper left. It starts pale (`syrup-raw`), turns gold (`syrup-gold`) and settles to a fried orange with a faint grain between `syrup-fried` and `syrup-deep`, edged with `syrup-rim`. Highlights are a warm near-white.

### Neutral
- **Sugar** (`sugar`): body text, outlined button borders and the selected shape button.
- **White** (`focus`): the focus outline on both grounds.

### Named Rules
**The One Glossy Thing Rule.** Only the batter has gradients, highlights and shadow. Interface colours are flat.

**The Flat Box Rule.** The pink is a single solid colour, with no gradient, texture or pale sheet laid on it, because anything paler weakens the orange.

## Typography

**Display Font:** Modak (with system-ui, sans-serif)
**Body Font:** Hind (with system-ui, sans-serif), weights 400 and 600

**Character:** A swollen, poured-looking display face against a clear, open sans. Both are self-hosted.

### Hierarchy
- **Display** (400, `clamp(3.4rem, 6.4vw, 6.4rem)`, 0.82; 3.7rem on narrow screens): the title, in gold, stacked tightly with balanced wrapping.
- **Headline** (400, 2.7rem, 0.95): section headings in the reading panel.
- **Readout** (600, 1.4rem, tabular figures): the live hand speed.
- **Status** (600, 1.3rem, 1.3): the loop count.
- **Body** (400, 1.125rem, 1.5): prose and labels; reading measure 40rem, side-column text 26rem.
- **Small** (400, 1rem): slider end captions and footer.

### Named Rules
**The Dough Headings Rule.** Modak is for the title and headings only, always gold. Controls and numbers are Hind.

## Layout

The first screen is at least `max(100svh, 43rem)` tall. The pan fills the right 62% edge to edge in height, with no border; the text column takes 38%, vertically centred, with left padding `clamp(1.2rem, 4vw, 4rem)` and 1.1rem between blocks.

At 820px and below it stacks: title, then the pan (height `min(100vw, 62svh)`, with 2rem margins so there is room to scroll past it), then the rest of the column.

In the reading panel, prose centres in 40rem and the speed ladder widens to 64rem. Each ladder row is a 13rem caption beside a 5.5rem-tall strip; on narrow screens the caption sits above a 4.4rem strip. Headings have 3.2rem above and 0.7rem below.

## Elevation & Depth

The interface is flat: no box shadows. Depth belongs to the thread, which is shaded as a round glossy tube, drops a soft darkened shadow down and to the right, and overlaps itself in the order it was poured.

## Shapes

Everything is round: pill buttons with 2px borders, a pill slider track, a ring thumb, and a thread with rounded ends. The pan and the reading panel have no visible edges or corners of their own.

## Components

### Buttons
- **Shape:** pill, 2px border, at least 2.9rem tall, in wrapping rows with 0.6rem gaps.
- **Default:** transparent with `sugar` text and border; hover fills `pink-hover`.
- **Primary:** filled `gold` with `plum` text; hover `gold-hover`.
- **Selected shape:** filled `sugar` with `pressed-text`.
- **Disabled:** 55% opacity.
- **Focus:** 3px white outline, offset 3px.

### Slider
A 0.7rem `plum` track with a 2rem ring thumb: a 0.42rem gold border around pink. The name is at the left and the live value at the right above it, with "slow" and "faster than the batter" under the ends. The input is 2.8rem tall for touch.

### The pan
A canvas in the page's own pink, so the thread lies directly on the page. Press and drag pours; the cursor is a crosshair. Preset shapes pour themselves over a few seconds and the colour deepens as the batter fries. With reduced motion the finished thread appears at once.

### Speed ladder
Five figures, each a gold percentage and a short name beside the same straight pour at that speed, rendered by the same shader on `plum`.

In forced-colours mode, selected and primary buttons and the thumb take `Highlight`, and the track takes `CanvasText`.

## Do's and Don'ts

### Do:
- **Do** keep each ground one flat colour and give the thread room.
- **Do** draw any batter with the shared shader, on a CSS ground colour passed to it.
- **Do** pair a live number with plain words saying what it means.
- **Do** keep the white focus outline on both grounds.

### Don't:
- **Don't** put a pale card, paper or cardboard surface under the thread.
- **Don't** give buttons or panels gloss, gradients or shadows.
- **Don't** use the batter oranges as interface colours.
- **Don't** set controls or numbers in Modak.
