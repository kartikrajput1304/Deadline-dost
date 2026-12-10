# Plan: theme switch with Light, Dark and Doomsday (Dec 2026)

## What the student sees
- A theme button in the header next to **Aa**. Tapping it cycles **☀️ Light → 🌙 Dark → ☢️ Doomsday → Auto**:
  - **Auto** (the default) follows the phone's setting, as the app does today.
  - **Light** and **Dark** look exactly as they do now.
- The choice is remembered on the phone (localStorage `ea-theme`) and applied before the page draws, so there's no flash of the wrong colours.
- A short toast confirms each change, such as "Theme: Doomsday ☢️".

## The Doomsday look
This is our own design, not based on any film, comic or game: no characters, logos or borrowed artwork. The idea is a **"deadline doomsday clock"**: the end of the world, but for forms.
- **Colours:**
  - Near-black ash background (`#0d0b0a`), with charred cards (`#1a1412`).
  - Bone-white text (`#f2e9dc`).
  - Ember red and orange accents (`#ff4d2e` and `#ff9a3c`), with toxic yellow (`#e8ff3a`) for the "form open" and "next deadline" highlights.
  - Text contrast checked to WCAG AA, like the other themes.
- **Feel:**
  - Hard offset shadows in ember red instead of pink.
  - A faint diagonal "hazard" stripe on the next-deadline ticket.
  - Countdown numbers in mono with a soft red glow.
  - The category pastels become darker, muted versions of the same colours.
- **Fun words, only in this theme:**
  - "⏳ ~2 days" becomes "☢️ 2 days until doom".
  - "Form closes" becomes "Form closes — no escape".
  - The empty state reads "All clear. The world survives another day."

  These are kept short and playful, never scary for real. The distress-help reply and every safety text keep their normal wording.
- **Motion:** a slow ember flicker on the countdown, only when the phone allows motion (`prefers-reduced-motion`).

## How it's built
1. **CSS:**
   - Move today's two `@media (prefers-color-scheme:dark)` token blocks so they apply when the page is set to Dark, or set to Auto on a dark phone (`[data-theme=dark]`, plus Auto + dark).
   - Add a `[data-theme=doom]` token block, with a few extra rules for the glow, stripes and shadows.
   - Light stays the default `:root`.
2. **JS:**
   - A tiny inline script in `<head>` sets `data-theme` from localStorage before first paint.
   - The header button cycles the theme and updates the `theme-color` meta, so the phone's status bar matches (`#0d0b0a` for Doomsday).
   - A `copy(normal, doom)` helper swaps in the fun phrases above.
3. **Everywhere else:**
   - The exam pages (`/exam/<id>/`) and the about page read the same saved theme, so they match.
   - The service worker version is bumped.
4. **Accessibility:**
   - The button has an `aria-label` such as "Theme: Doomsday. Tap to change", and a 44 px touch target.
   - Focus outlines stay visible in all themes.
5. **Tests:**
   - Add checks TH01–TH08:
     - the theme cycles and persists across reload;
     - Auto follows the system setting;
     - `theme-color` updates;
     - Doomsday text appears and safety text is unchanged;
     - there's no horizontal overflow;
     - contrast spot-checks pass.
   - Take screenshots of Light, Dark and Doomsday on mobile and desktop.

## Open choice
**Should "Auto" stay in the cycle?** If you'd rather have exactly 3 options, the cycle becomes Light → Dark → Doomsday, and the first visit follows the phone's setting until the student picks one.
