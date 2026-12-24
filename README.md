# The jalebi draws itself

**[Open it](https://tringytrongy.github.io/jalebi/)**

![A thread of orange batter being poured in a spiral and curling into loops, then the same spiral at other hand speeds](media/jalebi.gif)

Move your hand slowly while pouring batter, and the thread curls into loops. You do not draw them. Press and drag to pour your own, or move the slider and watch one drawing go from stacked coils to lace to a plain line.

## What decides the pattern

Mostly the speed of the hand, compared with the speed of the falling batter. Curves and the start of the pour matter too. On a straight line this page gives:

| Hand speed | What you get |
|---|---|
| 10% | stacked coils |
| 25% | loops on one side |
| 45% | loops that take turns, left and right |
| 97% | waves |
| 108% | a straight line |

I tried 24 starts at each speed. Up to 28% they all loop on one side, and from 32% to 52% they all take turns. Around 30%, and from about 55% to 95%, the result depends on how the pour started.

## How it works

The loops come from the geometric model in [Liquid ropes: a geometrical model for thin viscous jet instabilities](https://arxiv.org/abs/1410.5382) by Brun, Audoly, Ribe, Eaves and Lister (2015; I worked from the arXiv version). It follows one point: the place where the thread touches down. How far that point is from under the hand, and at what angle the thread lands, tells you how sharply it bends. The one fitted number, 0.715, is theirs.

- `src/batter.js`: the model, the loop counter and the three starting shapes
- `src/syrup.js`: draws the thread as one glossy tube in WebGL 2, in the order it was poured
- `src/app.js`: your hand, the slider, the page

## What is made up

- In the paper the belt moves in a straight line. Here the hand moves and may turn corners, which the model was not tested for.
- If the hand is faster than the batter, the thread is stretched thin until it keeps up. A stretched thread also pulls itself towards the hand. At a steady speed the amount of batter stays right, but the stretching rule is mine.
- Loops lie flat. They do not pile up, stick or sag.
- The frying is a colour that changes with time. No bubbles, no fermentation, no oil.
- Your hand is smoothed over about 70 ms while you pour.
- Checked in Chromium on a PC. Not on a real phone, not with a screen reader, and not in a kitchen.

## Run it

```
node serve.js
npm test
```

Nine tests. Among them: a still hand gives a circle of the right size, slow hands loop on one side, faster hands alternate, and the same amount of batter comes out at every speed.

## Credits

Fonts: Modak by Ek Type and Hind by Indian Type Foundry, both under the SIL Open Font License (see `fonts/`). Code under the MIT licence. Built with Claude Code.
