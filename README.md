# The AI Arms Race

An interactive visualization of 3,722 AI models from 1950 to 2026: how fast the compute behind them is growing, how the US and China compare, and which models are open or closed. Built with D3.js for CMSC471.

**Live site:** https://mdieng123.github.io/ai-arms-race/

**Team:** Mouhamadou Dieng (A), Buruk Ayalew, Meksud

## Status: where to pick up
**Person A is done:** data cleaning (`scripts/prepare_data.py`, `data/ai_models_clean.csv`), the page with a section for each act, the shared filters (`js/state.js`, `js/controls.js`), Act 1 The Escalation (`js/escalation.js`: log scale scatter, tooltips, landmark labels, doubling time trend lines), the About the Data and References sections, and the PDF dataset section (`docs/dataset_section.md`).

**Person B, next:** replace the placeholders in `js/race.js`, `js/gapTracker.js` and `js/orgShare.js`, link them to the shared filters, and write `docs/problem_statement.md`.

**Person C, next:** replace the placeholders in `js/policy.js` and `js/summary.js`, add the scrollytelling, polish every chart, write the process notes and put together the PDF.

**For everyone's AI assistant:** read `PROJECT.md` first and copy the style of `js/escalation.js`. Keep page text plain with no dashes. Add a line to `LOG.md` every time you work.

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

## Data and credit
Data from Epoch AI, "Data on AI models." Published online at epoch.ai. Retrieved from https://epoch.ai/data/ai-models. Used under the [Creative Commons Attribution 4.0 license](https://creativecommons.org/licenses/by/4.0/). The raw files in `data/raw/` are Epoch AI's, unchanged.

Our doubling time trend lines were checked against Sevilla et al. (2022), "Compute Trends Across Three Eras of Machine Learning" (arXiv:2202.05924), and the Act 1 scatter was inspired by Epoch AI's own compute charts. Built with D3.js v7.
