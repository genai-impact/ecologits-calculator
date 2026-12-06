# Migration plan: Streamlit → Next.js static app

Status: proposal
Scope owner: EcoLogits Calculator maintainers
Target: `https://calculator.ecologits.ai`

---

## 1. Summary

Replace the Streamlit app (`app.py` + `src/`, ~3.6k lines of Python) with a static
Next.js (App Router) application living in `web/`.

- All environmental computations move to **EcoLogits API** (`https://api.ecologits.ai`).
- No server of our own: static export (`output: "export"`), served by Clever Cloud.
- **In scope**: basic calculator, company mode, model comparison (1 vs 1 + model
  mapping), expert company mode, token estimator, About / Methodology / Support pages.
- **Out of scope for v1**: video modality and expert mode — the current API cannot
  express them (see §3). Both are tracked as API capability requests.

Deliverable of this document: an ordered work plan that can be executed as small PRs
without ever leaving `main` in a broken public state.

---

## 2. Decisions

Locked:

| Topic | Decision | Why |
|---|---|---|
| Framework | Next.js, App Router, `output: "export"` | Static hosting kept (Clever Cloud), file-based routes, server components not needed but free |
| Language | TypeScript, `strict: true` | Typed API payloads generated from the OpenAPI schema |
| Styling | Tailwind CSS + shadcn/ui (source-owned components) | This is the "easier frontend configuration" requirement |
| Charts | Recharts via shadcn chart wrappers | SVG, CSS-variable theming, brand + future dark mode |
| Data fetching | TanStack Query | Replaces `@st.cache_data`; `staleTime: 24h` for catalog data |
| Tests | Vitest + Testing Library, Playwright for 3 smoke flows, MSW for API mocks | Fast, no browser needed for most logic |
| Repo layout | Keep Python + `web/` in the same repo during migration; delete Python at the end | Shared assets, docs, CI, one deploy pipeline |

To confirm before M0:

1. **Next.js app location**: `web/` subfolder of this repo (recommended) vs. a new repository.
2. **Clever Cloud app type**: static app requires a new Clever application (Python
   runtime cannot serve `out/`). Needs one manual console step + DNS switch.
3. **Fate of `expert_mode`** (§3.2): gate the UI, port the formula, or block release.
4. **Package manager**: pnpm (recommended) vs. npm.

---

## 3. API contract, as verified against `https://api.ecologits.ai/openapi.json`

Available today (API version `0.0.3beta`):

| Endpoint | Used for | Payload |
|---|---|---|
| `GET /v1beta/providers` | provider list | `{"providers": ["anthropic", ...]}` |
| `GET /v1beta/models/{provider}` | model catalog | `provider`, `name`, `architecture{type,parameters{total,active}}`, `deployment{tps,ttft}`, `warnings[]`, `sources[]` |
| `GET /v1beta/electricity-mix-zones/{zone}` | mix values + warnings | `{zone, gwp, adpe, pe, wue, warnings[]}` |
| `POST /v1beta/estimations` | impacts | in: `provider`, `model_name`, `output_token_count`, `request_latency?`, `electricity_mix_zone?`; out: `impacts{energy,gwp,adpe,pe,wcf}` each `{min,max,unit}` + `impacts.usage` + `impacts.embodied` + `warnings[]` + `errors[]` |

Notes:

- **CORS**: permissive (`Access-Control-Allow-Origin` reflects the caller). A pure
  browser app works; no proxy needed. Verified with a preflight `OPTIONS`.
- **Input tokens**: not accepted by `/estimations`. Not a regression — the current code
  already calls `text_impacts(input_tokens=0)` (`src/core/impact_calculator.py:33`).
- **Model metadata**: `deployment.tps`/`ttft` can be `null`; `architecture.parameters`
  can be a scalar or a `{min,max}` range. Both shapes exist in production data and must
  be handled client-side.
- **Mix warnings**: no longer exposed as a rich object; the API returns `warnings[]`
  strings. `display_electricity_mix_warnings` becomes a plain list render.
- Pin the base URL in `NEXT_PUBLIC_ECOLOGITS_API_URL` so staging can point elsewhere.

### 3.1 Video modality — blocked

`POST /v1beta/estimations` only models text. `src/core/impact_calculator.py:61` calls
`video_impacts(...)` locally with resolution / duration / audio, and
`src/ui/pages/calculator.py` + `model_comparison.py` branch on `scenario.modality`.

Action: keep `video_models.py` and `VIDEO_SCENARIOS` untouched in the Python repo until
the API exposes video. The Next.js app ships **text scenarios only**; the scenario type
keeps a `modality` field so the video branch is a UI addition, not a refactor.

### 3.2 Expert mode — blocked

`expert_mode()` (`src/ui/pages/expert.py`) calls `compute_llm_impacts()` with
overridable active/total parameters, TPS, TTFT, datacenter PUE, WUE and the four
electricity-mix intensities. `/v1beta/estimations` accepts none of these.

The API does expose the *defaults* (`deployment.tps`, `deployment.ttft`,
`architecture.parameters`, `electricity-mix-zones/{zone}`), so the form can be
pre-filled — only the override path is missing.

Three options, decided at kickoff:

| Option | Work | Risk |
|---|---|---|
| **A. Gate the mode** (recommended) | Ship v1 without expert mode; link to an "expert mode coming with API v0.0.4" note | Feature temporarily lost from the public site |
| **B. Port the formula to TS** | Reimplement `compute_llm_impacts` (energy from params × tokens × tps × pue, embodied from parameter count) | Duplicated methodology, drifts silently from the library; needs a parity test suite |
| **C. Extend the API first** | Add optional overrides to `/estimations` (same PR train as video) | Blocks the migration on an upstream release |

Recommendation: **A for v1**, then **C**. Never B — the calculator's scientific
authority depends on a single implementation.

---

## 4. Target architecture

```
web/
├── app/
│   ├── layout.tsx                  # shell: header/nav, footer, theme, metadata
│   ├── page.tsx                    # calculator (default route)
│   ├── model-comparison/page.tsx
│   ├── methodology/page.tsx
│   ├── about/page.tsx
│   ├── support/page.tsx
│   └── globals.css                 # Tailwind + brand tokens (replaces style.css)
├── components/
│   ├── ui/                         # shadcn primitives (button, select, input, dialog…)
│   ├── layout/{header,footer,announcement}.tsx
│   ├── calculator/{mode-switch,scenario-select,calculator-form}.tsx
│   ├── company/company-form.tsx
│   ├── company-expert/{usage-grid,summary-table,download-excel}.tsx
│   ├── comparison/{duel-view,mapping-view}.tsx
│   ├── models/model-selector.tsx   # provider + model, alias-aware
│   ├── impacts/{impact-card,impact-grid,impact-warning}.tsx
│   ├── equivalents/{equivalent-card,equivalent-grid}.tsx
│   └── charts/{composition-donut,impact-range-bars,impact-radar}.tsx
├── lib/
│   ├── api/{schema.d.ts,client.ts,queries.ts}
│   ├── impacts/{units.ts,format.ts,equivalences.ts}
│   ├── models/{catalog.ts,aliases.ts,clean.ts}
│   ├── config/{scenarios.ts,countries.ts,brand.ts,constants.ts}
│   └── content/{about,methodology,support}.mdx
├── data/models_recent.json         # moved verbatim from src/config/
├── public/assets/                  # logo.png, ecologits-logo.png
├── tests/                          # vitest + fixtures
├── e2e/                            # playwright
├── next.config.ts                  # output: "export", trailingSlash: true, images unoptimized
└── package.json
```

Dependencies (add nothing else without a reason):

```
next, react, react-dom
tailwindcss, @tailwindcss/postcss, class-variance-authority, clsx, tailwind-merge
radix-ui primitives via shadcn (select, dialog, tooltip, tabs, switch, slider)
recharts
@tanstack/react-query
react-hook-form + zod            # usage grid + numeric inputs
openapi-typescript (dev)         # generates lib/api/schema.d.ts
js-tiktoken                      # token estimator, lazy-imported
write-excel-file                 # replaces openpyxl export
@next/mdx (dev)                  # methodology/about/support content
vitest, @testing-library/react, msw, @playwright/test, eslint/prettier (or biome)
```

### 4.1 Route map

| Current | New | Notes |
|---|---|---|
| `/` with two toggles (`company_mode`, `is_expert`) | `/` with a 4-way mode switcher | 4 states today (basic / company / expert / expert company); expert states hidden in v1 |
| `/model-comparison` | `/model-comparison` | keep URL — external links exist |
| `/about`, `/methodology`, `/support` | same paths | static, now indexable (SEO gain) |

Toggles become real UI modes and each mode should be addressable
(`/?mode=company`, `/?mode=company-expert`) so users can share links. Read via
`useSearchParams`; no extra state library.

---

## 5. Module-by-module mapping

| Current | Lines | Target | Work |
|---|---|---|---|
| `src/core/units.py` | 30 | `lib/impacts/units.ts` | Drop pint. Replace with per-family unit tables (prefix → factor) and a `convert(value, from, to)` helper. ~80 lines. |
| `src/core/formatting.py` | 180 | `lib/impacts/format.ts` | Port `format_number` (significant digits, never scientific), `auto_scale` thresholds, `_LARGE_SCALE`, `format_impacts`. Works on `{min,max}` objects instead of `pint.Quantity`. |
| `src/core/equivalences.py` | 159 | `lib/impacts/equivalences.ts` | Mechanical port. Keep every constant verbatim (kJ/km, L/drop, kgCO2eq/km…); keep the 1 %-of-world scaling factor in one place. |
| `src/config/constants.py` | 139 | `lib/config/{constants,brand,countries}.ts` | `COUNTRY_CODES`, `TIME_HORIZONS`, brand hexes, equivalence constants. |
| `src/config/scenarios.py` | 78 | `lib/config/scenarios.ts` | Text scenarios only; keep `modality` field for the future video branch. |
| `src/config/models_recent.json` | 61 models | `web/data/models_recent.json` | Moved verbatim; validated against the API catalog (see §9). |
| `src/repositories/models.py` | 110 | `lib/models/{catalog,clean,aliases}.ts` | `clean_model_name` regexes, alias map, `filter_main`, dedup, `provider_clean` labels. **Write the parity test first** — the current dropdown depends on exact string output (`"Claude sonnet 4 6"` default). |
| `src/repositories/electricity_mix.py` | 21 | `lib/impacts/units.ts` + `lib/config/countries.ts` | `format_country_name` = lookup in `COUNTRY_CODES`. `CRITERIA` labels move to `lib/config/constants.ts`. |
| `src/repositories/video_models.py` | 64 | not ported | Deferred with video. |
| `src/core/impact_calculator.py` | 66 | `lib/api/client.ts` | One call to `POST /v1beta/estimations` + error normalization. The `_TEXT_PROVIDER_ALIASES` map (`google_genai` → `google`) is **not** needed: the API takes `google_genai`. |
| `src/ui/components/components.py` | 114 | `components/models/model-selector.tsx`, `components/impacts/impact-warning.tsx` | `combine_model_warnings` keeps its exact comma-joining logic. |
| `src/ui/components/impacts.py` | 117 | `components/impacts/{impact-card,impact-grid}.tsx` | Card grid becomes a CSS grid; the HTML-in-Python string building disappears. **Add the uncertainty range visual here** (§7). |
| `src/ui/components/equivalents.py` | 208 | `components/equivalents/` | Card grid + `EQUIVALENT_TITLES`; `display_equivalents` keeps `how` = `at_scale` / `unit` / `company`. |
| `src/ui/components/style.css` | 537 | `app/globals.css` | Most of it is Streamlit-specific (`.stApp`, block containers, column overrides). Keep only brand tokens and the 3–4 card/duel rules that define the look; the rest is replaced by Tailwind utilities. |
| `src/ui/pages/calculator.py` | 111 | `components/calculator/` | Basic mode + equivalents toggle. |
| `src/ui/pages/company.py` | 142 | `components/company/company-form.tsx` | Pages/tokens pill, employees, time horizon. Output is a single `output_token_count` → one API call. |
| `src/ui/pages/expert.py` | 346 | **not ported** (see §3.2) | Its two expanders (usage vs embodied donut, location comparison bar) are reused elsewhere in v1 — see §7. |
| `src/ui/pages/expert_company.py` | 393 | `components/company-expert/` | Largest piece. Editable grid (tanstack-table or a small controlled table), row validation, aggregation, Excel export. |
| `src/ui/pages/model_comparison.py` | 563 | `components/comparison/` | Two modes, duel sentence logic, radar, range bars, harmonized units. |
| `src/ui/pages/token_estimator.py` | 34 | `components/token-estimator.tsx` | `js-tiktoken` with `cl100k_base`, lazy `import()`. |
| `src/ui/pages/{about,methodology,support}.py` | 488 | `app/*/page.tsx` + `lib/content/*.mdx` | Content moves to MDX; custom HTML (`how_to.html`, `licence.html`) becomes React components. Citation block stays copy-pasteable bibtex. |
| `app.py` (nav, footer, announcement) | 165 | `app/layout.tsx` + `components/layout/` | Top nav with active states, footer with licence/citation popover, blog announcement banner. |

### 5.1 Behavioural details that must survive the port

These are easy to lose and are user-visible:

1. `format_number` never emits scientific notation, and trims trailing zeros.
2. Unit auto-scaling thresholds per family, plus the large-scale promotion
   (kWh → MWh, kgCO2eq → tCO2eq, MJ → GJ, L → kL, kgSbeq → tSbeq).
3. Mean/min/max are converted **into the unit of the mean** so a card shows one unit.
4. Default selections: provider = Anthropic when available, model = "Claude sonnet 4 6".
5. Company mode default output method = "Daily pages", 1000 tokens/page.
6. Expert company grid ships one pre-filled example row; "Run calculations" is
   disabled while any row is incomplete, and the warning lists row numbers + missing fields.
7. Token aggregation groups by (provider, model, location) before summing impacts.
8. Comparison "duel" sentence: `+x%` / `-x%` under 2×, else `n×`; "nearly identical"
   under 0.5 %; models sorted largest-mean-unit wins the axis unit; bars sorted ascending.
9. Radar is normalized per axis to the peak of the two models, values shown in tooltips.
10. Impacts cards default to 4 criteria in basic mode, 5 in expert/company, 2-column in expert.
11. Provider/model catalog is filtered by "main models" for calculator + company +
    comparison, unfiltered for expert.

Each of these gets one line in the Playwright suite or a unit test in §9.

---

## 6. Data flow and state

```
models_recent.json ─┐
                    ├─→ lib/models/catalog.ts ─→ ModelSelector
GET /models/{p} ────┘        (aliases, clean names, filter_main)

user inputs ─→ mode form ─→ POST /estimations ─→ formatImpacts() ─→ ImpactGrid / charts
                                             └─→ equivalences() ─→ EquivalentGrid
```

- TanStack Query keys: `["providers"]`, `["models", provider]`, `["mix", zone]`,
  `["estimation", payload]`. Catalog `staleTime: 24h`, estimation `staleTime: 0`.
- Estimation requests are `POST`, so they are modelled as `useMutation` fired on input
  change with a debounce (~250 ms) — the Streamlit app recomputes on every rerun too.
- Errors: `errors[]` non-empty → inline `Alert` (was `st.error`); network failure →
  retry once, then a "API unavailable, try again" alert. This is a **new** failure mode:
  today the calculator works offline. Accept it and make it explicit.
- No global store. Mode + selections live in the URL; grid rows live in component state.

---

## 7. Charts

Five figure instances today, four chart types:

| Current | Replacement | Notes |
|---|---|---|
| `px.pie` usage vs embodied (×3, `expert.py:242-292`) | `composition-donut.tsx` | Only reused if expert mode returns; otherwise drop |
| `px.bar` country mix comparison (`expert.py:328`) | `impact-range-bars` / `bar-chart` | Reused for location comparison if expert returns |
| `go.Bar` + asymmetric `error_x` (`model_comparison.py:211`) | `impact-range-bars.tsx` | **Custom Recharts bar shape** for the min/max whiskers + inline mean label. ~40 lines, the one genuinely new chart component |
| `go.Scatterpolar` (`model_comparison.py:326`) | `impact-radar.tsx` | Recharts `RadarChart`; normalized axes, tooltip carries real values |

Theming: chart colors come from CSS variables (`--brand-primary`, `--brand-deep`,
`--chart-track`), so a brand change edits one file. Tooltips/legends use shadcn `Card`
+ `Tooltip` primitives rather than library defaults — this is the main visual upgrade.

Do **not** ship `react-plotly.js` as a fallback: it re-imports the look we are replacing
and adds ~1 MB. If pixel parity of the duels is contested, ship the Recharts version and
iterate on it in review.

---

## 8. Styling and theme

- Tailwind v4 with `@theme` tokens mirroring `src/config/constants.py` brand values
  (`#00BF63`, `#0B3B36`, `#062522`, `#087F4F`). One source of truth: `app/globals.css`.
- Light theme only for v1 (current app is light-only), but every color goes through a
  CSS variable so dark mode is a `@media (prefers-color-scheme)` block later.
- Typography: system/Inter stack (already implied by `huggingface-space/index.html`).
- Layout: `max-w-7xl` page shell, calculator card as a single `rounded-2xl border`
  surface — same visual language, without Streamlit's column hacks.
- Accessibility pass in M7: real `<label>`/`aria-describedby` on every input,
  keyboard-navigable mode switch, `aria-live="polite"` on recomputed results,
  contrast check on the brand greens.

---

## 9. Testing strategy

The risk of this migration is **silent numeric drift**, not broken UI. Strategy:

1. **Golden fixtures from the current implementation.**
   Write a throwaway script (not committed to `main`) that imports the Python
   `format_number`, `format_*`, `auto_scale`, `clean_model_name` and the equivalence
   functions, and dumps a JSON of `input → output` pairs (a few hundred cases, including
   0, subnormal, large values, ranges, all countries, every equivalence type).
   The TS suites read the same JSON and assert equality. This makes "the numbers did not
   change" a test, not a review.
2. **Unit tests (Vitest)** — port `tests/test_formatting.py`, `test_equivalences.py`,
   `test_models.py`, `test_models_json.py`, `test_expert_company_compute_tokens.py`,
   `test_scenarios.py`, `test_electricity_mix*.py` to their TS equivalents. Keep the
   same parametrization style (table-driven `it.each`).
3. **Catalog validation test** — every entry in `data/models_recent.json` must exist in
   the live API catalog (opt-in, `RUN_API_TESTS=1`), replacing
   `test_models_json.py::test_all_models_exist_in_ecologits`.
4. **Component tests (Testing Library + MSW)** — model selector default, company form
   computation, grid validation messages, error alert on API failure.
5. **Playwright smoke (3 flows)** — basic calculator → 4 impact cards with units;
   company mode → equivalents; model comparison → bar chart + radar render. Run against
   `next build && next start` in CI.

Not ported: Streamlit-specific tests that assert on widget trees.

---

## 10. CI / CD and hosting

`.github/workflows/tests.yml` — add a `web` job (keep the Python job until cutover):

```
pnpm install --frozen-lockfile
pnpm lint && pnpm tsc --noEmit
pnpm test --run
pnpm build            # catches export failures (no dynamic routes, no route handlers)
pnpm exec playwright test
```

Deployment:

1. Create a **new Clever Cloud application** of type *Static* (the current one is a
   Python app). Clever does not build Node for static apps: build in CI and deploy `out/`.
2. New workflow `deploy-clever-cloud-web.yml`: build → `clever deploy` of the `out/`
   artifact, same secrets. Keep the existing Python deploy as the rollback path.
3. `next.config.ts`: `output: "export"`, `trailingSlash: true` (so `/model-comparison/`
   resolves on a static host), `images: { unoptimized: true }`.
4. HF Space: unchanged — it already only hosts a redirect page
   (`huggingface-space/index.html`).
5. No analytics today; if wanted later, a single Plausible script tag (and a cookie
   banner is then unnecessary).

---

## 11. Milestones

Each milestone is one or two PRs and leaves the repo green.

| # | Milestone | Content | Done when | Size |
|---|---|---|---|---|
| M0 | Scaffold | `web/` with Next.js + Tailwind + shadcn, layout shell, footer, brand tokens, empty pages, CI web job, Clever staging app | Staging URL serves the empty shell from `out/` | M |
| M1 | Logic parity | `lib/impacts/*`, `lib/config/*`, `lib/models/*` + golden fixtures + unit tests | All parity tests pass; no Python import remains in `web/` | L |
| M2 | API layer | `openapi-typescript` schema, client, query hooks, catalog join + validation | Catalog renders 61 main models with aliases from the live API | S |
| M3 | Basic calculator | Mode switch (basic/company only), scenario select, model selector, impact grid, equivalents toggle | Matches current default page pixel-for-pixel in review; 4 cards with ranges | M |
| M4 | Company mode | Employees, pages/tokens, time horizon, equivalents in `company` mode | Numbers identical to current app for 3 manual scenarios | S |
| M5 | Model comparison | 1 vs 1 (sentence, range bars, radar), model mapping (≤4 models, harmonized units) | Both modes compute equal numbers; charts themed | L |
| M6 | Expert company | Editable grid + validation, aggregation, summary table, Excel download | 4-row mixed scenario gives same totals and a valid `.xlsx` | L |
| M7 | Docs & polish | About / Methodology / Support in MDX, citation popover, announcement banner, SEO metadata, a11y pass | Lighthouse a11y ≥ 95; pages indexable | M |
| M8 | Cutover | DNS to static app, remove Streamlit deploy, delete `src/`, `app.py`, Python tests, trim `pyproject.toml`, rewrite README/CONTRIBUTING | `main` contains only `web/` + docs; old app tagged `streamlit-final` | S |

Rough total: **10–14 ideal dev-days**, M1 and M5 dominating.
Sequencing note: M0 before M1 — a failed static deploy changes hosting decisions, and
that must be known on day one, not in week three.

### Migrating the deploy without downtime

1. Staging Clever app on a temporary domain, kept in sync from `main`.
2. Freeze `main` merges for the cutover PR only.
3. Switch the DNS/custom domain to the static app, keep the Python app alive 2 weeks.
4. Tag the last Streamlit commit `streamlit-final`; delete the Python app afterwards.

---

## 12. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Numeric drift in formatting/units | Wrong public numbers | Golden fixtures (§9.1); M1 blocks M3+ |
| Expert mode regression | Lost feature | Explicit decision (§3.2); option B has a parity suite if chosen |
| Video regression | Lost feature | UI keeps `modality`; Python repo retains code until API v2 |
| API latency/outage now affects the app | Blank calculator | Retry once, explicit error alert, catalog cached by TanStack Query; `/health` check before deploy |
| Range-bar chart needs a custom shape | M5 slippage | Prototype the shape in M5 spike (half-day) before the comparison PR |
| `js-tiktoken` bundle weight | Slow first paint on that route | Lazy `import()` inside the token-estimator component only |
| Editable grid UX in expert company | Scope creep | Build a minimal controlled table + zod validation first; no column resizing/sorting in v1 |
| Clever static app cannot build Node | Deploy blocked | M0 proves the artifact-deploy path with an empty export |

---

## 13. Out of scope for v1

- Video scenarios (`VIDEO_SCENARIOS`, `video_models.py`).
- Expert mode overrides (params/TPS/TTFT/PUE/WUE/mix intensities).
- Dark mode, i18n, user accounts, saved/shared calculations beyond URL query params.
- Analytics.
- Rewriting the methodology text.

Each is a follow-up PR, not a rewrite — the structure above leaves room for them.

---

## 14. Definition of done

- [ ] `calculator.ecologits.ai` served by the static Next.js export.
- [ ] Basic, company, comparison, expert-company and token-estimator flows match current
      numbers (golden fixtures + 3 manual scenarios signed off).
- [ ] About / Methodology / Support reachable, crawlable, with canonical metadata.
- [ ] CI runs lint, typecheck, unit, component, Playwright and `next build`.
- [ ] `src/`, `app.py`, Streamlit tests and their dependencies removed from `pyproject.toml`.
- [ ] README + CONTRIBUTING describe `web/` and how to run it locally.
