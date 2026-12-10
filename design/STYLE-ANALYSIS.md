# UI style reference: jellykit.dev → Deadline Dost

Analysed 8 Dec 2026 in the built-in browser (desktop ~800px and 375×812 mobile), from computed styles and the site's CSS.
Spot-checked by hand: paper `#f7f5f0`, ink `#2a2723`, yellow `#f6dc84`, Inter + JetBrains Mono, body 15px, H1 43px / 800 / -0.03em.
**Borrow the system, not the brand:** no JellyKit logo, name, copy, icons or illustrations.

## What makes it look like that
Warm "paper notebook" tool UI: cream background, warm near-black ink, thin quiet borders, and colour used only in three places:
four pastel "highlighter" category colours, a highlighter span behind one phrase in the H1, and **hard, unblurred offset shadows** (`2px 2px 0 <pastel>`) on buttons and icon tiles. Numbers, counts and badges are monospace. Motion is tiny (120–180 ms) and physical.

## Their tokens (measured)
- Neutrals: paper `#f7f5f0`, paper-2 `#efebe3`, surface `#fff`, ink `#2a2723`, ink-2 `#4d4943`, ink-3 `#6e6a62`
- Lines/states via `color-mix(in srgb, var(--ink) N%, transparent)`: line-soft 8%, edge 14%, edge-strong 24%, hover 5%, active 10%
- Accent/focus `#3554f5`, success `#12804a`, danger `#d4291b`
- Pastels: yellow `#f6dc84`, coral `#f3b1a8`, mint `#aee3c6`, lavender `#a9b5ef`; `--cat-tint` = cat 14% into surface; text on pastel is always ink
- Dark theme by JS toggle (`[data-theme="dark"]`), not `prefers-color-scheme`
- Type: Inter 400–800, JetBrains Mono 400/600. Body 15/1.55. H1 `clamp(32px,4.2vw,48px)` 800, lh 1.08, -0.03em. H2 22px 800 -0.02em. Card title 16px **750**, buttons **650**. Small text 12–13.5px
- Radii: 6 (buttons/inputs), 10, 14 (cards), 16 (icon tile), 999 (pills). Grid gap 14px
- Shadows: mostly none (1px edge border); soft `0 1px 2px ink/6%` … `0 12px 28px ink/12%`; hard `2px 2px 0 var(--cat)`

## Techniques to reuse
```css
/* 1. tactile button */
.tactile{box-shadow:2px 2px 0 var(--pop);transition:transform .12s,box-shadow .12s}
@media (hover:hover) and (pointer:fine){.tactile:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--pop)}}
.tactile:active{transform:translate(1px,1px);box-shadow:1px 1px 0 var(--pop)}
/* 2. highlighter word in a heading */
.mark{background:var(--c-board);padding:0 10px 3px;border-radius:10px;display:inline-block}
/* 3. lines from ink, so both themes work */
--edge:color-mix(in srgb,var(--ink) 14%,transparent);
/* 4. one category var drives tint, badge, shadow */
[data-cat]{--cat-tint:color-mix(in srgb,var(--cat) 14%,var(--surface))}
/* 5. tilted icon tile */
.tile{transform:rotate(-4deg);border-radius:16px;border:1.5px solid rgba(0,0,0,.14);box-shadow:3px 3px 0 rgba(0,0,0,.14)}
/* 6. input focus with hard shadow */
.field:focus{border-color:var(--ink);box-shadow:3px 3px 0 color-mix(in srgb,var(--pop) 45%,transparent)}
:focus-visible{outline:2px solid var(--pop);outline-offset:2px}
```
Also: mono for dates/days-left/counts; `<details>` FAQ with mono +/−; mobile bottom tab bar with safe-area padding.

## Proposed Deadline Dost tokens (keeps teal + pink identity)
Light theme becomes the default "paper" look; today's dark teal look becomes the dark theme.
```css
:root{
  --paper:#f7f4ec; --paper-2:#ece7da; --surface:#fff;
  --ink:#06222e; --ink-2:#2c4651; --ink-3:#556d77;
  --pop:#ff2e7e; --on-pop:#06222e;           /* pink: shadows, borders, large text only — never small pink text on cream */
  --edge:color-mix(in srgb,var(--ink) 14%,transparent);
  --edge-strong:color-mix(in srgb,var(--ink) 26%,transparent);
  --ok:#11734a; --warn-ink:#7a4b00; --late:#b42318;
  --c-board:#ffd36e; --c-jee:#9fd8ff; --c-neet:#b6ecc8; --c-cuet:#ffc2d6; --c-other:#d9ccff;
  --font:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --mono:ui-monospace,"Roboto Mono",Menlo,Consolas,monospace;
  --r-sm:8px; --r:12px; --r-lg:16px; --tap:48px;
}
[data-theme="dark"]{ --paper:#06222e; --paper-2:#0a2c3a; --surface:#0d3342;
  --ink:#f3efe6; --ink-2:#cfd9dc; --ink-3:#9fb3ba; --ok:#7fe0a8; --warn-ink:#ffd36e; --late:#ff9a8f; }
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
```
Contrast (calculated by the agent, **not yet tool-checked**): ink on paper ~15:1; ink on pink ~4.7:1; pink on cream ~3.2:1 (large text/decoration only).

## Recipes for our screens
- **Deadline card:** surface, 1px edge, radius 16, padding 16; `data-cat` per exam type → mono badge + hover tint; date and "D-3" in mono; ≤3 days left → `3px 3px 0 var(--pop)` shadow + "closes soon" text (never colour alone).
- **Next-deadline hero:** dark ink card inside the light page, next 3 deadlines as lighter tiles, pink CTA with ink text.
- **Primary button:** ink fill, paper text, radius 8, min-height 48, 650 weight, tactile pink shadow.
- **Status pills** (Official / Reported / Expected, Form submitted): status colour at 14% fill + 35% border + coloured text.
- **Inputs:** 16px font (no iOS zoom), 48px tall, hard-shadow focus.

## Cautions for cheap Android phones
- No `backdrop-filter` blur on the sticky header — solid paper + bottom border.
- System fonts or at most 2–3 Inter weights with `font-display:swap`; system mono.
- Animate only transform/opacity/box-shadow, ~120 ms.
- `color-mix()` needs Chrome 111+: put a plain hex fallback line before each one.
- Theme: follow `prefers-color-scheme` by default, plus a manual toggle (JellyKit uses JS only).
