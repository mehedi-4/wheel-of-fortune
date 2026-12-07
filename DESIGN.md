---
name: "SpeakCircle — Nordic Civic Forum"
description: "Helsinki study-room console pairing deep fjord navy, Scandinavian cool plaster, Baltic teal, and tabular Albert Sans precision for shared-screen speaking practice."
colors:
  primary: "#0d7362"
  primary-hover: "#095c4e"
  primary-soft: "#d7ebe5"
  primary-badge-ink: "#085447"
  claimed-surface: "#dfece7"
  ochre-bright: "#ebb052"
  ochre-deep: "#9c5b0c"
  ochre-dial: "#c87a19"
  ochre-dial-ink: "#0f2131"
  glacier: "#49749c"
  wheel-navy: "#1d4268"
  clock-warning: "#3d280c"
  clock-finished: "#0e4a40"
  mint-complete: "#34d399"
  fjord-shell: "#13293d"
  fjord-elevated: "#1c3a54"
  cool-plaster: "#f2f4f7"
  surface-white: "#ffffff"
  recessed-tray: "#e7ecf2"
  ink-secondary: "#3b5166"
  ink-muted: "#50667a"
  ink-on-shell-muted: "#b5c6d6"
  border-subtle: "#d3dce6"
  border-strong: "#b6c4d3"
  wheel-claimed-fill: "#cfd7e0"
  wheel-claimed-ink: "#495e73"
typography:
  display:
    fontFamily: "Albert Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(3.75rem, 7vw, 5.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Albert Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Albert Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.5
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Albert Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Albert Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "normal"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "28px"
  4xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.md}"
    padding: "13px 22px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-next-corner:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.md}"
    padding: "14px 26px"
  button-next-corner-disabled:
    backgroundColor: "{colors.border-subtle}"
    textColor: "{colors.ink-secondary}"
  button-subtle:
    backgroundColor: "{colors.recessed-tray}"
    textColor: "{colors.fjord-shell}"
    rounded: "{rounded.sm}"
    padding: "9px 14px"
  button-subtle-hover:
    backgroundColor: "{colors.border-subtle}"
  button-shell:
    backgroundColor: "{colors.fjord-elevated}"
    textColor: "{colors.cool-plaster}"
    rounded: "{rounded.sm}"
    padding: "9px 14px"
  button-shell-confirm:
    backgroundColor: "{colors.ochre-deep}"
    textColor: "{colors.surface-white}"
  wheel-hub-button:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.fjord-shell}"
    width: "88px"
    height: "88px"
  wheel-hub-button-hover:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface-white}"
  phase-tab:
    textColor: "{colors.ink-on-shell-muted}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  phase-tab-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface-white}"
  card-surface:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.fjord-shell}"
    rounded: "{rounded.md}"
    padding: "18px 20px"
  card-surface-active:
    backgroundColor: "{colors.fjord-shell}"
    textColor: "{colors.cool-plaster}"
  card-surface-claimed:
    backgroundColor: "{colors.claimed-surface}"
  card-assignment:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.fjord-shell}"
    rounded: "{rounded.lg}"
    padding: "26px 28px"
  clock-hero:
    backgroundColor: "{colors.fjord-shell}"
    textColor: "{colors.cool-plaster}"
    rounded: "{rounded.lg}"
    padding: "28px 36px"
  clock-hero-warning:
    backgroundColor: "{colors.clock-warning}"
  clock-hero-finished:
    backgroundColor: "{colors.clock-finished}"
  chip-category:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-badge-ink}"
    padding: "3px 9px"
  chip-status-active:
    backgroundColor: "{colors.ochre-bright}"
    textColor: "{colors.fjord-shell}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
  input-name:
    backgroundColor: "{colors.cool-plaster}"
    textColor: "{colors.fjord-shell}"
    rounded: "{rounded.sm}"
    padding: "5px 10px"
---

# Design System: SpeakCircle — Nordic Civic Forum

## Overview

**Creative North Star: "The Civic Acoustic Forum"**

SpeakCircle is built as a calm Helsinki study-room console for four roommates gathered around one shared laptop or television screen. Rather than dressing a speaking-practice timer in casino neon or generic white SaaS chrome, the system frames cool Scandinavian plaster workspaces inside a deep fjord-navy shell, anchoring every interaction around high-legibility prompts, whole-cell turn states, and a calibrated 20-slice dial.

Across all four phases—Wheel Draw, Assignments, 20:00 Prep, and Stage Time—depth comes from crisp tonal layering between cool plaster ground, recessed structural trays, pure paper cards, and dark fjord-navy focal instruments rather than drop-shadowed card walls or hairline borders. Self-hosted geometric sans typography in Albert Sans pairs with strict `tabular-nums` alignment so counts, timers, and speaker queues remain readable from across a living room without shifting widths.

The visual system explicitly refuses carnival spin-wheel clutter, sterile gray-bordered SaaS forms, decorative gradient text, kickers or eyebrow labels above headings, and offline scoring or evaluation UI.

**Key Characteristics:**
- Deep fjord-navy shell (`#13293d`) framing cool Scandinavian plaster (`#f2f4f7`) and recessed trays (`#e7ecf2`).
- Whole-cell state flips (white resting card, fjord-navy active card, sage-tinted claimed card) instead of tiny colored borders or icons alone.
- Precision 20-slice calibration wheel with 6-degree/18-degree radial rim ticks, four-hue Nordic wedge alternation, and quintic ease-out deceleration (`4300ms`).
- Self-hosted `Albert Sans` across five weights (`400`–`800`) with locked `tabular-nums` on every counter, turn index, and countdown readout.
- Browser-level palette theming across text selection, input carets, custom scrollbars, and `:focus-visible` outlines.

## Colors

The Nordic Civic Forum palette pairs a calm Scandinavian plaster canvas and deep fjord-navy architectural anchors with Baltic teal action accents and warm ochre calibration signals.

### Primary
- **Baltic Teal** (`#0d7362`): Primary action accent used on the active phase tab, primary spin/clock buttons, the docked bottom-corner Next button, active and claimed roommate badges, selection highlights, carets, and `:focus-visible` rings.
- **Deep Baltic Teal** (`#095c4e`): Hover fill for primary actions and foreground ink for topic titles inside white assignment, prep, and stage prompt cards.
- **Seafoam Wash** (`#d7ebe5`): Soft tint background for topic category pills across all views.
- **Deep Pine Ink** (`#085447`): High-contrast dark teal text paired exclusively with Seafoam Wash (`#d7ebe5`) inside category badges.
- **Fjord Sage Tint** (`#dfece7`): Whole-cell surface fill denoting completion on claimed roommate cards, finished speaker tabs, claimed drawer items, and the offline evaluation banner.

### Secondary
- **Warm Signal Ochre** (`#ebb052`): High-visibility accent used for the active "Up Next" status chip on dark fjord-navy turn cards and the horizontal countdown progress bar fill.
- **Burnished Ochre** (`#9c5b0c`): Warning confirmation state on the dark shell header's "Confirm Draw New 20?" button.
- **Brass Calibration Ochre** (`#c87a19`): Precision instrument accent used on every fourth wheel slice, the 12 o'clock pivoted pointer arm, and major 18-degree rim degree ticks.
- **Abyssal Fjord Ink** (`#0f2131`): Deep navy wedge label ink paired with Brass Calibration Ochre (`#c87a19`) wheel slices for readable contrast.

### Tertiary
- **Muted Glacier Slate** (`#49749c`): Alternating cool slate-blue fill on five of the twenty wheel slices, paired with white slice labels.
- **Mid Fjord Navy** (`#1d4268`): Alternating deep maritime blue fill on five of the twenty wheel slices, paired with white slice labels.
- **Amber Slate** (`#3d280c`): High-contrast dark amber hero surface applied to Prep (`<= 2:00`) and Stage (`<= 30s`) timer containers when closing warnings trigger.
- **Spruce Deep** (`#0e4a40`): Deep forest-teal hero surface applied when Prep or Stage countdown timers reach `00:00`.
- **Mint Pulse** (`#34d399`): Completion fill for the horizontal countdown progress track once a timer finishes at `00:00`.

### Neutral
- **Deep Fjord Navy** (`#13293d`): Dual-purpose structural shell fill (top navigation bar, wheel bezel, active turn card, active speaker tab, timer hero containers, pool pills, hub border) and primary dark ink across light plaster surfaces.
- **Elevated Fjord Slate** (`#1c3a54`): Elevated surface inside dark fjord-navy containers for the phase navigation track, shell utility buttons, and active-card inline name input.
- **Scandinavian Cool Plaster** (`#f2f4f7`): Primary page ground, light ink on dark fjord-navy surfaces, drawer topic row fill, and wheel wedge separator strokes.
- **Pure Paper White** (`#ffffff`): Crisp raised card and panel surface for roommate cards, assignment cards, prep reference cards, stage prompt panels, spin reveal card, slide-over drawer sheet, and wheel center hub.
- **Recessed Plaster Tray** (`#e7ecf2`): Recessed tray surface framing the wheel stage, stage duration toolbar, docked bottom action bar, subtle utility buttons, and inactive turn badges.
- **Slate Harbor Ink** (`#3b5166`): Supporting body copy, subtitles, secondary button labels, and disabled Next button text on light surfaces.
- **Nordic Mist Ink** (`#50667a`): Metadata ink used for slice numbers and topic bank IDs inside the inspection drawer.
- **Frost Mist Ink** (`#b5c6d6`): Muted light ink for header subtitles, inactive phase tabs, timer status captions, and active-card helper text on dark fjord-navy surfaces.
- **Cool Hairline** (`#d3dce6`): Subtle fill for disabled bottom-corner Next buttons and hover state on recessed tray subtle buttons.
- **Drafting Border** (`#b6c4d3`): Structural hairline border on light-card inline name inputs and custom scrollbar thumbs.
- **Muted Pewter** (`#cfd7e0`): Dimmed slice fill applied to already-claimed topics on the 20-slice wheel so drawn topics remain visible without competing with unclaimed wedges.
- **Pewter Slate** (`#495e73`): Desaturated slate ink paired with Muted Pewter (`#cfd7e0`) on claimed wheel slice labels.

### Named Rules
**The Fjord Shell Contrast Rule.** Dark structural surfaces (`#13293d` and `#1c3a54`) always host Frost Mist (`#b5c6d6`) secondary text and Cool Plaster (`#f2f4f7`) primary text, while light surfaces (`#ffffff`, `#f2f4f7`, `#e7ecf2`) pair Deep Fjord Navy (`#13293d`) headings with Slate Harbor (`#3b5166`) supporting text; never use generic neutral gray on colored surfaces.

**The Whole-Cell State Rule.** Roommate turn cards and speaker queue tabs signal active and completed states by flipping the entire cell background—to Deep Fjord Navy (`#13293d`) for active and Fjord Sage Tint (`#dfece7`) for claimed/done—rather than relying on thin colored left borders or small status dots alone.

**The Claimed Preservation Rule.** Claimed topics stay physically on the 20-slice wheel in Muted Pewter (`#cfd7e0`) with Pewter Slate (`#495e73`) labels and a Baltic Teal (`#0d7362`) perimeter dot so all roommates can verify fairness and remaining odds at a glance.

## Typography

**Display Font:** Albert Sans (with `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif`)
**Body Font:** Albert Sans (with `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif`)
**Label/Mono Font:** Albert Sans with `font-variant-numeric: tabular-nums` (self-hosted weights `400`, `500`, `600`, `700`, `800`; no separate monospace family)

**Character:** Clean, geometric Nordic humanism with confident extrabold (`800`) headings and tight negative tracking that holds sharp legibility both at desk distance and across a shared living room. Numeric alignment comes from `tabular-nums` directly within Albert Sans rather than switching to a decorative monospace font.

### Hierarchy
- **Display** (`800`, `clamp(3.75rem, 7vw, 5.75rem)`, `line-height: 0.95`, `letter-spacing: -0.03em`, `tabular-nums`): Shared 20-minute preparation clock hero digits; Stage Presentation countdown digits step slightly tighter to `clamp(3.25rem, 5.5vw, 4.75rem)` at `line-height: 1`.
- **Headline** (`800`, `1.5rem`, `line-height: 1.15`, `letter-spacing: -0.025em`): Primary view and panel titles (`Round Wheel`, `Four Roommates`, `Final Topic Assignments`, `Stage Presentation`, `20 Topics on the Wheel`). In Stage spotlight mode, the active speaker heading scales up to `2.05rem` (`line-height: 1.1`) for room-wide visibility.
- **Title** (`800`, `1.25rem`, `line-height: 1.5`, `letter-spacing: -0.015em`): Topic titles on assignment cards (`1.25rem`), stage spotlight (`1.3rem`), prep reference cards (`1.05rem`), and speaker card names (`1.1rem`–`1.35rem`), plus top-bar brand title (`1.125rem`, `line-height: 1.15`).
- **Body** (`400`–`600`, `1rem`–`1.12rem`, `line-height: 1.4`–`1.5`, `letter-spacing: normal`): Discussion prompts (`1rem` reveal box, `1.08rem` assignment cards, `1.12rem` stage spotlight, `0.95rem` prep cards) and panel subtitles (`0.9375rem`).
- **Label** (`600`–`700`, `0.75rem`–`0.875rem`, `line-height: 1.5`, `letter-spacing: normal`): Category pills (`0.75rem`), status chips (`0.78rem`), pool counters (`0.8125rem`, `tabular-nums`), and navigation/shell controls (`0.875rem`). Wheel center hub title runs `1rem` (`800`, `0.04em` tracking, uppercase `SPIN`/`DONE`) over `0.72rem` turn counters.

### Named Rules
**The Tabular Lock Rule.** Every countdown readout, turn ratio (`0 / 4 Spun`, `20 / 20 left`), slice index, and minute preset applies `.tabular-nums` (`font-variant-numeric: tabular-nums`) so live clock ticks and state updates never jitter horizontally.

**The Weight-Not-Chrome Rule.** Visual hierarchy relies on deliberate weight leaps (`800` headings against `400`–`600` prompts) and restrained `-0.015em` to `-0.03em` tracking rather than eyebrow kickers, gradient fills, or monospace costume styling.

## Layout

The application runs as a full-viewport three-row CSS grid (`.app-shell`: `min-height: 100dvh`, `grid-template-rows: auto 1fr auto`) anchored by a dark top bar (`12px 32px` padding), a centered `max-width: 1440px` workspace (`20px 32px` padding), and a docked bottom action bar (`14px 32px` padding).

- **Asymmetric Split Stage:** Phase 1 (`Wheel Draw`) and Phase 4 (`Stage Spotlight`) divide the canvas `1.12fr` left to `0.88fr` right (`28px` gap in Wheel Draw, `20px` gap in Stage Spotlight), giving the precision dial or speaker prompt priority while keeping the roster or timer aligned beside it.
- **Balanced Two-Column & Four-Column Grids:** Phase 2 (`Assignments`) and Phase 3 (`Prep Reference`) arrange the four roommates into symmetric `2-column` grids (`20px` gap on Assignments, `16px` gap on Prep), while Stage Time places all four speaker selectors in a `4-column` queue strip (`12px` gap).
- **Spacing Rhythm:** Tight `4px`–`8px` micro-gaps bind controls inside tracks and pill rows; `12px`–`16px` separates card groups and list items; `20px`–`32px` frames workspace containers and horizontal page gutters.
- **Responsive Collapse:** At `1080px` (`max-width: 1080px`), asymmetric split layouts stack into 1 column and the 4-column speaker queue wraps into a `2x2` grid. At `720px` (`max-width: 720px`), horizontal gutters tighten from `32px` to `16px`, the phase bar shifts into a `2x2` grid, all card grids collapse to 1 column, the wheel stage scales down to `min(100%, 356px)`, and the center hub shrinks from `88px` to `68px`.

## Elevation & Depth

Tonal layering is the primary depth mechanism across SpeakCircle: the Cool Plaster ground (`#f2f4f7`) supports Recessed Plaster Trays (`#e7ecf2`), which hold Pure Paper White (`#ffffff`) surface cards and Deep Fjord Navy (`#13293d`) focal instruments. All resting cards, toolbars, and reference panels are completely flat with zero `box-shadow` and zero outer border.

### Shadow Vocabulary
- **Float (`--shadow-float`)** (`box-shadow: 0 12px 32px -8px rgba(19, 41, 61, 0.16)`): Reserved for the slide-over Topics Drawer sheet overlaying the dim fjord backdrop (`rgba(19, 41, 61, 0.45)`).
- **Center Hub** (`box-shadow: 0 6px 18px rgba(19, 41, 61, 0.24)`): Lifts the circular `88px` SPIN hub button physically above the 20-slice SVG plane.
- **Corner CTA** (`box-shadow: 0 4px 12px rgba(13, 115, 98, 0.24)`): Anchors the enabled bottom-right Next progression button; drops cleanly to `box-shadow: none` when disabled.
- **Pointer Arm** (`filter: drop-shadow(0 4px 6px rgba(19, 41, 61, 0.25))`): Grounds the 12 o'clock brass clacker over the top rim of the wheel.

### Named Rules
**The Flat-At-Rest Surface Rule.** Resting cards, speaker tabs, and recessed trays never carry drop shadows or `1px` borders; spatial separation relies strictly on surface tone shifts between `#f2f4f7`, `#e7ecf2`, `#ffffff`, and `#13293d`.

**The Anchor-Only Shadow Rule.** Shadows appear exclusively on physically layered focal controls—the slide-over drawer sheet, the raised wheel center hub, the 12 o'clock pointer arm, and the enabled bottom-corner Next button.

## Shapes

SpeakCircle builds a disciplined modular silhouette using three core rounded-corner steps (`8px`, `12px`, `16px`) paired with full circular geometry on the acoustic wheel and track bars.

- **Small Controls (`8px` / `--radius-sm`):** Top-bar brand mark, phase step buttons, shell utility buttons, pool counter pills, inline name inputs, speaker number tiles, duration preset pills, subtle tray buttons, and active status chips (`6px` sub-radius appears on compact category/winner badges and stepper `-`/`+` buttons).
- **Cards & Interactive Containers (`12px` / `--radius-md`):** Phase navigation track, spin reveal box, primary CTA buttons, roommate turn cards, prep reference cards, speaker tabs, duration toolbar, offline evaluation banner, and drawer topic rows.
- **Major Architectural Containers (`16px` / `--radius-lg`):** Wheel tray panel, assignment cards, shared prep clock hero, stage spotlight prompt panel, and stage clock hero box.
- **Circular & Pill Geometry:** `999px` (`--radius-pill`) shapes the `10px` countdown progress track and `8px` custom scrollbar thumb; `50%` shapes the `88px` (`68px` mobile) center hub button bordered by a `7px` Deep Fjord Navy ring (`--bg-shell`).
- **Radial Calibration Geometry:** The `600x600` viewBox wheel nests a `290px` Deep Fjord Navy bezel, `60` perimeter ticks every `6deg` (major `18deg` ticks in Brass Calibration Ochre), `20` `18deg` topic wedges (`266px` radius) separated by `1.5px` Cool Plaster strokes (`3px` pure white highlight on the latest winner), and `20` rim pegs (`4px` radius).

## Components

### Buttons
Tactile, flat-filled controls with `140ms`–`150ms` transitions and subtle `scale(0.97)` press feedback (`cubic-bezier(0.23, 1, 0.32, 1)`).
- **Shape:** `12px` (`--radius-md`) for primary CTAs and corner progression; `8px` (`--radius-sm`) for shell and tray utilities; `50%` circle (`88px` diameter) for the center wheel hub.
- **Primary:** Baltic Teal (`#0d7362`) fill with `#ffffff` label (`13px 22px` padding, `700` weight); Next corner variant uses `14px 26px` padding and Corner CTA shadow.
- **Hover / Focus:** Primary buttons darken to Deep Baltic Teal (`#095c4e`) on pointer hover (`@media (hover: hover) and (pointer: fine)`); keyboard navigation reveals a `2px solid #0d7362` outline with `2px` offset. Disabled Next buttons revert to Cool Hairline (`#d3dce6`) with Slate Harbor (`#3b5166`) text and no shadow.
- **Secondary / Subtle / Shell:** Recessed tray buttons (`.subtle-btn`) use `#e7ecf2` fill with `#13293d` text (`9px 14px`, hover `#d3dce6`). Shell header buttons use `#1c3a54` with `#f2f4f7` text, shifting to Burnished Ochre (`#9c5b0c`) during redraw confirmation. Clock secondary buttons on dark heroes use `rgba(255, 255, 255, 0.14)` (`hover 0.22`).

### Chips
Compact informational pills tuned for quick across-the-room scanning.
- **Style:** Category badges use Seafoam Wash (`#d7ebe5`) with Deep Pine Ink (`#085447`), `0.75rem` (`700`), `3px 9px` padding (`6px` radius). Winner badges and pool counters flip to Deep Fjord Navy (`#13293d`) with light text (`8px` radius on pool pills, `6px` on winner badges).
- **State:** Roommate status chips adapt to parent card state—Recessed Tray (`#e7ecf2`) / `#3b5166` when Waiting, Warm Signal Ochre (`#ebb052`) / `#13293d` when Up Next or Spinning, and Baltic Teal (`#0d7362`) / `#ffffff` when Assigned.

### Cards / Containers
Unbordered tonal blocks with generous interior breathing room.
- **Corner Style:** `12px` (`--radius-md`) for roommate cards (`18px 20px`), prep reference cards (`20px 22px`), speaker tabs (`14px 16px`), and drawer items (`14px 16px`); `16px` (`--radius-lg`) for assignment cards (`26px 28px`) and stage prompt panels (`28px 32px`).
- **Background:** Pure Paper White (`#ffffff`) at rest; flips whole-cell to Deep Fjord Navy (`#13293d`) when active and Fjord Sage Tint (`#dfece7`) when claimed or completed.
- **Shadow Strategy:** Completely flat at rest; only the slide-over `.drawer-sheet` carries `--shadow-float`.
- **Border:** None on cards or containers; separation relies solely on tonal ground contrast and grid spacing (`12px`–`20px`).

### Inputs / Fields
Direct inline editing tucked inside roommate cards without modal dialogs.
- **Style:** `name-input` uses Cool Plaster (`#f2f4f7`) background, `1px solid #b6c4d3` Drafting Border, `8px` (`--radius-sm`) radius, `5px 10px` padding, `1.05rem` (`700`) weight, and `240px` max width.
- **Focus / Active Card Variant:** Inside an active dark fjord-navy card, the input switches to Elevated Fjord Slate (`#1c3a54`), `rgba(255, 255, 255, 0.28)` border, `#ffffff` text, and Frost Mist (`#b5c6d6`) placeholder text; global `caret-color` and `:focus-visible` ring use Baltic Teal (`#0d7362`).

### Navigation
Dual-tier ritual navigation: global phase switching up top, linear progression anchored bottom-right.
- **Style & States:** Top `.top-bar` (`#13293d`, `12px 32px` padding) houses the `36px` Baltic Teal brand emblem, a `4px`-padded Elevated Fjord Slate (`#1c3a54`, `12px` radius) `.phase-nav` track containing four `8px`-radius phase tabs (`8px 14px` padding, `0.875rem`, `600` weight), and utility actions (`Draw New 20`, `Sound On/Muted`). Active tab fills Baltic Teal (`#0d7362`) with `#ffffff` text; unlocked complete steps brighten to `#f2f4f7`; disabled steps hold `0.52` opacity. On viewports `<= 720px`, `.phase-nav` reflows into a `2x2` grid.
- **Bottom Progression Bar:** Docked `.bottom-bar` (`#e7ecf2`, `14px 32px` padding) pairs a contextual instruction line on the left with `.next-corner-btn` pinned to the right edge (`margin-left: auto`).

### Signature Components
- **Precision 20-Slice Calibration Wheel (`FortuneWheel`):** Housed inside an `#e7ecf2` tray (`min(100%, 470px)` desktop, `min(100%, 356px)` mobile) with an interactive `88px` circular hub (`7px solid #13293d` bezel) and 12 o'clock brass pointer arm (`#c87a19`). Rotates `6`–`7` turns over `4300ms` via `easeOutQuint` (`1 - (1 - t)^5`) with `75ms` clacker recoil (`-16deg`) and synthesized Web Audio ticks at every `18deg` boundary, degrading to `1` turn over `650ms` under `prefers-reduced-motion: reduce`.
- **Shared Countdown Hero (`PrepTimerView` & `StageTimerView`):** Deep Fjord Navy (`#13293d`, `16px` radius) hero block displaying tabular countdown digits over a `10px` pill progress track (`rgba(255, 255, 255, 0.16)` track, `#ebb052` fill via `scaleX()`). Shifts whole-container background to Amber Slate (`#3d280c`) during closing warnings (`<= 120s` prep, `<= 30s` stage) and Spruce Deep (`#0e4a40`) with Mint Pulse (`#34d399`) bar at `00:00`.

## Do's and Don'ts

### Do:
- **Do** enforce **The Whole-Cell State Rule** on turn lists and speaker tabs by shifting the entire container background (`#13293d` active, `#dfece7` claimed/done) rather than adding thin accent stripes.
- **Do** preserve **The Tabular Lock Rule** (`.tabular-nums`) on every countdown clock, counter badge (`20 / 20 left`, `0 / 4 Spun`), and minute selector so live ticks stay rock-steady.
- **Do** theme browser chrome (`::selection`, `caret-color`, `:focus-visible`, custom scrollbars) from the Baltic Teal (`#0d7362`) and Cool Plaster / Drafting Border (`#e7ecf2` / `#b6c4d3`) palette.
- **Do** keep all 20 drawn topics visible on the calibration wheel after spins finish, dimming claimed wedges to Muted Pewter (`#cfd7e0`) with `#495e73` text and a Baltic Teal (`#0d7362`) marker dot.
- **Do** degrade motion gracefully under `prefers-reduced-motion: reduce` (`fadeOnly` `180ms` panel reveals, `650ms` 1-turn wheel spin, `120ms` drawer/pointer transitions).

### Don't:
- **Don't** add `box-shadow` or `1px` gray borders to resting cards, toolbars, or reference grids; keep shadows strictly on `--shadow-float`, the wheel center hub, the pointer arm, and the enabled bottom-corner Next button.
- **Don't** place kickers, eyebrow labels, or decorative section numbers above headings—let extrabold `Albert Sans` headings carry their own weight.
- **Don't** substitute emoji or Unicode glyphs for UI icons, and don't swap `Albert Sans` for unstyled system display fonts or monospace costume typography.
- **Don't** introduce peer scoring forms, rubric sliders, user login chrome, or generic casino sparkle gradients that violate the offline study-room ritual.
- **Don't** use flat gray ink (`#666`, `#888`) on dark fjord, amber, or teal surfaces; tint secondary copy from Frost Mist (`#b5c6d6`), Slate Harbor (`#3b5166`), or Deep Pine (`#085447`).
