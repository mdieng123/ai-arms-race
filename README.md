# The AI Arms Race

An interactive visualization of 3,722 AI models from 1950 to 2026: how fast the compute behind them is growing, how the US and China compare, and which models are open or closed. Built with D3.js for CMSC471.

**Live site:** https://mdieng123.github.io/ai-arms-race/

**Code:** https://github.com/mdieng123/ai-arms-race

**Team:**
| Person | Name | Part |
|---|---|---|
| A | Mouhamadou Dieng | Data cleaning, page, shared filters, Act 1 The Escalation, dataset section |
| B | Meksud | Act 2 The Rivals: race chart, gap tracker, industry vs academia, problem statement |
| C | Buruk Ayalew | Act 3 The Policy, scrollytelling, "Where are we now?" panel, headline findings, polish, process notes, PDF |

## What's on the page
The page tells the story in three acts. Story text stays next to each chart as you scroll, and every chart is linked through one set of filters (year range, highlighted country, access type).

1. **The Escalation:** a log scale scatter of training compute over time, with doubling time trend lines.
2. **The Rivals:** a bar chart race of notable models by country, the **gap tracker** (how many months China's new compute records trail the US), and the industry vs academia share over time.
3. **The Policy:** open vs closed models by country and over time. Click an access type to filter every chart.
4. **Where are we now?:** stat tiles that recompute for the filters you pick.

Headline findings (computed from the data): compute doubles about every 6 months since 2010, China trails the US compute frontier by about 11 months, and in 2025 China released 69% of its models with open weights compared with 43% for the US.

## Write up
The sections of our report are in `docs/`: the problem statement (`problem_statement.md`), the dataset (`dataset_section.md`), design decisions (`design_decisions.md`) and process notes (`process_notes.md`). Chart screenshots are in `docs/img/`. `LOG.md` records who worked on what.

## Files
```
index.html                 the page (one section per act)
css/style.css              styles and the scrollytelling layout
js/state.js                data, country colors, shared filters, updateAll()
js/controls.js             filter bar
js/escalation.js           Act 1
js/race.js, gapTracker.js, orgShare.js   Act 2
js/policy.js               Act 3
js/summary.js              headline findings and the "Where are we now?" panel
js/scrolly.js              scroll steps, act menu, progress bar, story buttons
scripts/prepare_data.py    cleans the raw Epoch AI data
scripts/build_report.py    builds the PDF report from docs/*.md
docs/                      report sections and figures (docs/img)
```

## Run locally
```bash
python3 -m http.server
```
Then open http://localhost:8000.

## Rebuild the data
The clean file is already in the repo. To rebuild it from the raw Epoch AI files in `data/raw/`:
```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python scripts/prepare_data.py
```

## Rebuild the PDF report
```bash
python3 scripts/build_report.py
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --no-pdf-header-footer \
  --print-to-pdf=AI_Arms_Race_Report.pdf "file://$PWD/docs/report.html"
```
Or open `docs/report.html` in a browser and use Print, Save as PDF.

## Data and credit
Data from Epoch AI, "Data on AI models." Published online at epoch.ai. Retrieved from https://epoch.ai/data/ai-models. Used under the [Creative Commons Attribution 4.0 license](https://creativecommons.org/licenses/by/4.0/). The raw files in `data/raw/` are Epoch AI's, unchanged.

Our doubling time trend lines were checked against Sevilla et al. (2022), "Compute Trends Across Three Eras of Machine Learning" (arXiv:2202.05924), and the Act 1 scatter was inspired by Epoch AI's own compute charts. The scrollytelling layout follows the style of news graphics such as The Pudding and The New York Times. Built with D3.js v7.
