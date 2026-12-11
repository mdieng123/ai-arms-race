# PROJECT.md: The AI Arms Race

> **For AI assistants:** This file is the team plan. Follow it. Only edit the files your person owns (see "Who owns what"). Write code like our labs and earlier assignments: plain `<script>` files with global functions, `d3.csv().then()`, `.on('mouseover')` tooltips, simple loops and comments. No modules, classes, build tools or extra libraries. Keep the page plain (Arial, black text, little bold). **Write all page and PDF text in plain, simple sentences with no dashes (no "—" or "–").** Use `js/escalation.js` as the style example.

## Question
**Who is winning the AI arms race, how fast is the gap closing, and who is keeping their models closed?**

Three acts:
1. **The Escalation** (A): compute is exploding.
2. **The Rivals** (B): the US vs China, and industry vs academia.
3. **The Policy** (C): open vs closed models.

Extra credit insight: the **gap tracker** (how many months China's best model trails the US frontier) and the **doubling time** finding (A's trend lines: compute doubled about every 20 months before 2010 and about every 6 months since).

## Data
Epoch AI, "Data on AI models" (CC BY 4.0, credit Epoch AI everywhere). `scripts/prepare_data.py` turns `data/raw/all_ai_models.csv` into **`data/ai_models_clean.csv`**, which every chart uses. Full details, schema and gaps: `docs/dataset_section.md`.

Columns: `model, organization, date, year, country, countries, org_type, domain, compute, parameters, cost, access, access_detail, notable, frontier`
- `country`: United States, China, United Kingdom, Multinational, Other countries, Unknown
- `org_type`: Industry, Academia, Industry and academia, Other, Unknown
- `access`: Open weights, API or hosted, Unreleased, Unknown
- `compute` (FLOP), `parameters`, `cost` (2023 USD) can be blank. Compute is known for 1,430 models, cost for 225.
- `notable`, `frontier`: 0 or 1
- `date` is loaded as a JavaScript Date (d3.autoType does this).

## Who owns what
```
index.html               A set it up. B and C fill in their sections. C adds the scrollytelling.
css/style.css            shared (C owns final polish)
js/state.js              A  data, colors, filters, updateAll()  (ask A's group before changing)
js/main.js               A  loads data, calls every init function, then updateAll()
js/controls.js           A  filter bar
js/tooltip.js            shared  showTooltip, hideTooltip, formatPower, formatCost
js/escalation.js         A  Act 1, DONE
js/race.js               B  placeholder, replace it
js/gapTracker.js         B  placeholder, replace it
js/orgShare.js           B  placeholder, replace it
js/policy.js             C  Act 3, DONE
js/summary.js            C  headline findings + "where are we now?" panel, DONE
js/scrolly.js            C  scrollytelling (scenes, act menu, story buttons), DONE
scripts/, data/, docs/dataset_section.md   A, DONE
LOG.md                   everyone
```

## Shared state (`js/state.js`)
Globals every file can use:
```js
allModels            // every row of the clean file
countryOrder         // ['United States', 'China', 'United Kingdom', 'Multinational', 'Other countries', 'Unknown']
countryColors        // one fixed color per country. ALWAYS color countries with this.
accessOrder          // ['Open weights', 'API or hosted', 'Unreleased', 'Unknown']

filters = {
  startYear: 1950, endYear: 2026,  // year range: FILTERS every chart
  access: 'All',                   // 'All' or one access type: FILTERS every chart
  country: 'All'                   // 'All' or one country: HIGHLIGHTS it (dim the others), does not filter
}

filterData(rows, ignore)  // rows matching the year and access filters. ignore (optional): ['years'] and/or ['access']
isHighlighted(d)          // true if no country is picked or d.country is the picked one
toggleCountry(country)    // click handler: highlight a country, click again to clear (redraws everything)
toggleAccess(access)      // click handler: filter to an access type, click again to clear (redraws everything)
resetFilters()
updateAll()               // redraws every chart. Call it after changing filters yourself.
```

## Each chart
Each chart file has `initX()` (called once) and `updateX(data)` (called on every filter change). `data` is the models that match the year and access filters.

| File | Functions | Draws into |
|---|---|---|
| `escalation.js` (A) | `initEscalation`, `updateEscalation` | `#escalation-chart` |
| `race.js` (B) | `initRace`, `updateRace` | `#race-chart` |
| `gapTracker.js` (B) | `initGap`, `updateGap` | `#gap-chart` |
| `orgShare.js` (B) | `initOrgShare`, `updateOrgShare` | `#org-chart` |
| `policy.js` (C) | `initPolicy`, `updatePolicy` | `#policy-chart` |
| `summary.js` (C) | `initSummary`, `updateSummary` | `#summary-panel` |

Rules so the charts stay linked:
- Color countries with `countryColors` only.
- Use `isHighlighted(d)` to dim models from other countries (opacity about 0.1), like Act 1 does.
- When a user clicks a country (a bar, a line, a legend item), call `toggleCountry(country)`. Act 1 already does this for points and legend items, so the highlight goes both ways.
- In the Policy chart, clicking an access category calls `toggleAccess(access)`. Use `filterData(allModels, ['access'])` there so the Policy chart still shows every category.
- Prefix your global variable names with your chart name (`raceSvg`, `gapX`, ...) so they don't clash.
- Charts are 800px wide (same margins as `escalation.js`), with a title, axis labels with units, a legend, and a one sentence caption computed from the data.

## B: The Rivals
1. **Race chart**: cumulative notable models (or top compute) by country over time, with play/pause and a year scrubber.
2. **Gap tracker** (extra credit centerpiece). Suggested definition so it's a clear derived finding: each time China releases a new best model (more compute than any earlier Chinese model), find when the US first released a model with at least that much compute. The gap is the months between the two. Plot the gap over time and annotate key moments (for example DeepSeek-V3 in December 2024). Only use rows with `country` equal to 'United States' or 'China' and known `compute`, and say so in the caption.
3. **Industry vs academia**: stacked area of the share of models by `org_type` per year.
4. Hook into the shared state (rules above).
5. Keep a running list of design decisions. Write the problem statement for the PDF (1 to 2 paragraphs) in `docs/problem_statement.md`.

## C: The Policy, polish, process and extra credit
1. **Open vs closed**: `access` by country or over time. Clicking a category calls `toggleAccess`.
2. **Scrollytelling**: scroll steps through the three acts with short text next to each chart. The page already has one `<section class="act">` per act.
3. Cross check every chart: colors, fonts, labels, axes, legends, units, no overlapping annotations, easy for a newcomer.
4. Extra credit push: make the gap tracker and the doubling time finding stand out as headline insights, and build the "where are we now?" panel (`summary.js`), which updates with the filters.
5. Process notes from `LOG.md` (who did what, people hours, what took longest).
6. Package: the single PDF (title, names, group number, everyone's sections, live demo URL, repo URL; A's dataset section is in `docs/dataset_section.md`), check the README, optional demo video, final check of the live site.

## Team rules
1. Pull before you start, commit small changes often.
2. Test in the browser before pushing (`python3 -m http.server`, open `localhost:8000`), try a few filters and clicks, and check the console for errors.
3. Add a line to `LOG.md` every time you work: date, person, hours, files, what you did and how you used AI.
