---
version: 1
slug: "web-app-page-tsx"
primary_target: "web/app/page.tsx"
related_targets: ["web/app/model-comparison/page.tsx","web/app/methodology/page.tsx","web/app/about/page.tsx"]
---

# Calculator surface brief

Scope: Calculator route (`/`, One person and Company sub-modes, Expert mode placeholder). Related: Compare models, Methodology, About share the same world. Mode: Operate (Calculator, Compare); Read (Methodology, About).

Audience: curious individuals and practitioners equally. Quick answer up top, depth one step away.
Job: pick task, model, location, length; read four impacts (electricity, carbon, water, metals) with ranges and everyday equivalents; scale to a year or 1% of humanity.
Constraints: impacts come only from the EcoLogits API; keep the EcoLogits logo and a green-led palette; avoid greenwashing, ESG-dashboard tiles, alarmism, and expert density on the main page. Expert mode shows "coming soon" (the API has no route for it yet). Company is a sub-mode of Calculator, not a top-level tab. Keep the 3-step Get started strip; drop the "What does one AI request cost the planet?" hero.

## Direction contract

THESIS: Every figure is a sourced chart, set in the conventions of Our World in Data and IPCC figures: Chart / Table / Sources tabs, ranges drawn as error whiskers, and a source line on every panel. It refuses the KPI-tile ESG dashboard.

OWN-WORLD: Forest-green shell (#123d29) over a cool pale ground (#f4f6f3), white panels, and hairline rules (#d8e0da). Ink is #14251b. Brand green #17804a marks the selection only. A muted categorical set (ochre for electricity, slate for carbon, teal for water, rust for metals) as small square keys. Archivo with tabular figures. Panels are white cards with a header row and a footer source line.

STORY: The visitor understands what one request costs and how certain the estimate is. They believe it because every panel names its source and range. They switch model from the comparison chart, change scale, or flip to Company.

FIRST VIEWPORT: Green top bar with nav (Calculator, Compare models, Methodology, About), the Python library link, and the news line. Title row: Calculator, a One person / Company segment, and an Expert mode switch marked Coming soon. A one-line 3-step Get started strip that can be hidden. A one-row request bar (task, model, location, length). Two equal panels. Left: scale tabs over an impact list (key, name, value, range, equivalent, and a running vs hardware split where the API provides one), with a source footer. Right: a "Same request, other models" chart card with Chart / Table / Sources tabs, bars with range whiskers, and the selected model in brand green; clicking a row switches the model. Signature move: the Chart / Table / Sources tab triple on data panels.

FORM: Data Explainer, grounded candidate 4 of 7, chosen from the user-requested safer hand. seed:ef37d154b8909e6f

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
