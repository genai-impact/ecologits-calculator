---
name: EcoLogits Calculator
description: Sourced-figure calculator for the environmental impact of generative AI inference.
colors:
  brand: "#17804a"
  brand-deep: "#126a3d"
  shell: "#123d29"
  shell-deep: "#0d2f1f"
  shell-ink: "#c9dccf"
  shell-glow: "#8fd3a8"
  bg: "#f4f6f3"
  surface: "#ffffff"
  soft: "#eef2ee"
  accent-soft: "#e3efe6"
  ink: "#14251b"
  text-muted: "#56665b"
  line: "#d8e0da"
  bar: "#a3bdad"
  c-elec: "#b7791f"
  c-carbon: "#4a6070"
  c-water: "#2b7a9b"
  c-min: "#9a5a35"
  destructive: "#b42318"
typography:
  display:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.75rem, 3vw, 2.25rem)"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    letterSpacing: "-0.01em"
  figure:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  section:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
  caption:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.625
rounded:
  key: "2px"
  bar: "3px"
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  gutter-mobile: "20px"
  gutter: "24px"
  panel-x-mobile: "16px"
  panel-x: "20px"
  panel-gap: "16px"
  container: "1280px"
  reading-container: "1040px"
components:
  top-bar:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.shell-ink}"
    height: "56px"
  news-line:
    backgroundColor: "{colors.shell-deep}"
    textColor: "{colors.shell-ink}"
    typography: "{typography.caption}"
    padding: "6px 20px"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
  panel-header:
    typography: "{typography.title}"
    padding: "10px 20px"
    height: "56px"
  panel-source-footer:
    textColor: "{colors.text-muted}"
    typography: "{typography.caption}"
    padding: "10px 20px"
  segmented:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "2px"
  segmented-option:
    textColor: "{colors.text-muted}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  segmented-option-selected:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.surface}"
  scale-tab:
    textColor: "{colors.text-muted}"
    padding: "6px 0"
  scale-tab-selected:
    textColor: "{colors.ink}"
  control:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 12px"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 12px"
  bar-row:
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "6px 8px"
  bar-fill:
    backgroundColor: "{colors.bar}"
    rounded: "{rounded.bar}"
    height: "16px"
  bar-fill-selected:
    backgroundColor: "{colors.brand}"
  series-key:
    rounded: "{rounded.key}"
    size: "10px"
  status-tag:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.brand-deep}"
    padding: "2px 6px"
  notice:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "16px 20px"
---

# Design System: EcoLogits Calculator

## Overview

**Creative North Star: "The Sourced Figure"**

Every number on screen is a figure in the tradition of Our World in Data and IPCC reports: it sits in a white panel with a plain header, a caption that names what is measured and in which unit, a range drawn as an error whisker, and a source line underneath. The system's job is to make an estimate legible and honest about its uncertainty, not to dramatise it. Calm, documentary, slightly academic; the green is a frame and a selection marker, never a mood wash.

Density is moderate and operational. The calculator reads as a tool: a forest-green top bar, a one-row request bar, then two equal panels side by side. Reading pages (Methodology, About, Support) share the same ground and ink but switch to a single 70ch reading column with an "On this page" index. Depth comes from hairline rules and white-on-pale tonal layering, not shadow.

The system refuses the KPI-tile ESG dashboard: no oversized hero numbers floating in coloured tiles, no gauge or radar, no green gradients, no alarm reds for impacts.

**Key Characteristics:**
- Forest-green shell framing a cool pale ground with white panels.
- Hairline rules (1px, line colour) for every division; no drop shadows on surfaces.
- One categorical colour per impact, shown only as a small square key or a series fill.
- Brand green marks the current selection and nothing else.
- Archivo throughout, tabular figures on every number.
- Chart / Table / Sources view triple on data panels; a source footer on every figure.

## Colors

A quiet forest palette: one deep green shell, one brighter selection green, cool green-grey neutrals, and a muted four-hue categorical set for impacts. The site ships a full dark theme under `[data-theme="dark"]`; its values are recorded in the sidecar.

### Primary
- **Selection Green** (brand): the selected model's bar, the focus ring, caret and range-slider accent. It means "this is your pick". Not used for headings, panels or decoration.
- **Deep Selection Green** (brand-deep): text-weight green for inline links in the footer, the status tag text and the notice icon; hover colour for reading-page links.

### Secondary
- **Forest Shell** (shell): the top bar, the selected segment of a segmented control, the underline of a selected scale tab, the "on" state of the Expert switch. The structural green.
- **Deep Forest** (shell-deep): the news line strip under the top bar.
- **Sage Shell Ink** (shell-ink): resting nav text and news-line text on the shell.
- **Shell Glow** (shell-glow): the leaf mark, link hover and focus outline inside the top bar only, where brand green would lack contrast.

### Tertiary (impact categories)
- **Ochre** (c-elec): electricity.
- **Slate** (c-carbon): carbon footprint.
- **Teal** (c-water): water.
- **Rust** (c-min): metals and minerals.

These four are keys, not surfaces. They appear as a 10px square beside the impact name, or as the bar fill when a chart's rows are those four series.

### Neutral
- **Cool Pale Ground** (bg): page background.
- **Panel White** (surface): panels, request bar, footer, controls.
- **Soft Sage** (soft): row hover, segmented-option hover, code block ground.
- **Mint Wash** (accent-soft): the selected table row, the Expert notice, the status tag, text selection.
- **Forest Ink** (ink): all primary text, error-whisker lines, table header rule, the "running the model" share bar.
- **Muted Sage Text** (text-muted): descriptions, captions, labels, ranges, source lines.
- **Hairline** (line): every border and divider; also the empty track of share bars and the off switch.
- **Unselected Bar** (bar): bar fill for every non-selected model.
- **Error Red** (destructive): form validation and API errors only.

### Named Rules
**The Selection-Only Green Rule.** Brand green (#17804a) means "selected" or "focused". If a green element is not the user's current pick or the focused control, it should be shell green or ink instead.

**The Keys-Not-Tiles Rule.** Impact category colours mark a series; they never fill a card, a background, or a headline number.

## Typography

**Display Font:** Archivo (with system-ui fallback stack)
**Body Font:** Archivo
**Label/Mono Font:** none distinct; Archivo with `font-variant-numeric: tabular-nums` for figures.

**Character:** One grotesque family doing all the work, from extra-bold page titles to small muted captions. Weight and size carry hierarchy; colour stays ink or muted.

### Hierarchy
- **Display** (800, clamp(1.75rem, 3vw, 2.25rem), 1.25): reading-page titles (Methodology, About, Support), balanced wrap.
- **Headline** (800, 1.375rem): tool-page titles beside their mode control ("Calculator").
- **Figure** (700, 1.625rem, 1, tabular): the headline value of each impact row, followed by its unit in 0.8125rem medium muted.
- **Section** (700, 1.25rem): reading-page section headings.
- **Title** (700, 0.9375rem): panel header titles and notice titles.
- **Body** (400, 1rem, 1.5): base text; reading columns capped at 70ch with relaxed leading; intros at 1.0625rem.
- **Body small** (400, 0.875rem): bar-row labels, table cells, equivalents, footer.
- **Label** (600, 0.75rem): field labels and legends above controls, the "On this page" heading, table column heads, all in muted sage. Sentence case.
- **Caption** (400, 0.75rem): chart captions, source footers, ranges, figure captions.

### Named Rules
**The Tabular Figures Rule.** Every number that can be compared (values, ranges, table cells, percentages) is set with tabular figures.

**The Sentence-Case Label Rule.** Labels, legends and panel titles are sentence case at normal tracking. The only uppercase tracked text in the build is the small "Coming soon" status tag.

## Layout

A 1280px max container with 20px gutters on mobile and 24px from `sm`. The page body sits on the pale ground with 24px top padding (32px from `sm`).

The calculator stacks: title row (title, mode segmented control, Expert switch pushed right), a one-line Get started strip, a request bar panel holding four fields in a single row at `lg` (two columns at `sm`, stacked below), then two equal panels in a 2-column grid at `lg` with a 16px gap. Inside panels, horizontal padding is 16px, 20px from `sm`. Impact rows use a container query: name and value side by side in a narrow panel, a three-column name / value / equivalent grid once the panel is wide.

Reading pages use a 1040px container with a 200px sticky section index beside a 70ch article at `lg`; the index hides below `lg`. Sections are separated by 36px of top padding, not rules.

The top bar is 56px; on mobile the nav drops to its own full-width row that scrolls horizontally with a right-edge fade mask.

## Elevation & Depth

Flat. Surfaces are separated by tone (white panels on the pale ground) and 1px hairline borders. No resting surface carries a shadow. The only shadows in the build are functional: the select popover's menu shadow, the 1px knob shadow on the Expert switch, and inset bottom bars that draw the active nav and tab underlines.

### Named Rules
**The Hairline Rule.** Divide with a 1px line-colour border, never a shadow. Panels, header rows, footers, table rows and impact rows all use the same hairline.

## Shapes

Gently rounded and consistent. Panels, notices and formula figures use a 16px radius; segmented control wells 12px; controls, outline buttons, bar rows and options 10px; bar fills 3px; category keys 2px squares. Fully round is reserved for switches, step numerals and the thin share bar. Error whiskers are 1px ink lines with 8px end ticks.

## Components

### Buttons
- **Shape:** gently rounded (10px), 36px tall.
- **Outline:** white ground, ink text, 600 weight, a faint ink border that goes full ink on hover. Used for "EcoLogits docs" and "Cite EcoLogits".
- **On shell:** the same outline shape with a 30% white border, hover to full white border and a 10% white wash ("Python library", theme toggle).
- **Text actions:** small muted underlined text that turns ink on hover ("Hide", "Show how it works").

### Segmented control (signature)
- **Style:** a white well with a hairline border and 2px inner padding; options are 0.875rem semibold muted text.
- **Selected:** forest shell fill with white text. Hover on others: soft sage wash.
- **Use:** calculator mode (One person / Company) and the Chart / Table / Sources view switch in panel headers.

### Scale tabs
- **Style:** text-only options with 16px gaps. Selected is ink with a 2px shell inset underline; others muted, ink on hover. Used for scale choices inside a panel.

### Cards / Containers (Panel)
- **Corner Style:** 16px.
- **Background:** panel white.
- **Shadow Strategy:** none (see Hairline Rule).
- **Border:** 1px hairline.
- **Structure:** a 56px header row (title left, actions right) over a hairline, the body, then an optional source footer over a hairline in caption type.

### Inputs / Fields
- **Style:** 40px tall, white, hairline border, 10px radius, 0.9375rem ink text. Border darkens to muted sage on hover. A 0.75rem semibold muted label sits 6px above.
- **Focus:** 2px brand-green outline at 2px offset (global focus style).
- **Error:** destructive red text.

### Navigation
- **Top bar:** forest shell, 56px. Wordmark in 800 weight with the leaf mark. Nav links 0.9375rem medium in sage, white on hover; the current page is white with a 3px light-green inset underline. A deep-forest news line sits under it.
- **Reading index:** muted 0.875rem links on a left hairline; hover turns the segment of rule and text ink.

### Chart / Table / Sources panel (signature)
The shared way every figure is shown. The header carries the title and a segmented View switch. Chart: a caption ("what, unit. Bars show the estimate, lines the range."), then rows of label, a 16px bar (unselected sage, selected brand green, or a category colour), a 1px ink error whisker with end ticks, and a right-aligned tabular value. Clickable rows highlight on soft sage and switch the model. Table: an ink rule under the column heads, hairline row rules, the selected row on mint wash and bold. Sources: a 68ch prose column with ink underlined links. Footer: source line.

### Impact row
A 10px category key, the impact name in bold with a muted description, the figure with unit and a muted range beneath, and an everyday equivalent in body small. Where the API provides it, a 6px ink-on-hairline share bar shows running versus building the hardware with its percentages as a caption.

### Status tag and notice
- **Status tag:** mint wash, deep green 0.6875rem bold uppercase text, slightly tracked. Only "Coming soon".
- **Notice:** a mint-wash rounded block with a deep-green icon, a title, muted body text and an outline action.

## Do's and Don'ts

### Do:
- **Do** put every figure in a Panel with a caption that states the unit and a source footer.
- **Do** draw ranges as 1px ink whiskers over the estimate bar, never as shaded bands or tinted cards.
- **Do** reserve brand green (#17804a) for the selected item and the focus ring.
- **Do** use the four category colours only as 10px square keys or series fills.
- **Do** set every comparable number in tabular figures.
- **Do** divide with 1px hairlines and separate panels by tone, not shadow.
- **Do** offer Chart / Table / Sources on data panels so every chart has a readable table.

### Don't:
- **Don't** build KPI tiles: no large coloured cards each holding one impact number.
- **Don't** add drop shadows to panels, controls or rows.
- **Don't** use brand green as a background wash, gradient, or heading colour.
- **Don't** show an impact figure without its unit and its range, or "No published range" when there is none.
- **Don't** use alarm red for impacts; red is for errors only.
- **Don't** add uppercase tracked labels or eyebrows above titles; labels are sentence case.
