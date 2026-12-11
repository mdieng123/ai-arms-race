# Work log

One line per work session. This feeds the process notes (who did what, people hours, what took longest).

Format: `date | person | hours | files | what you did and how you used AI`

| Date | Person | Hours | Files | Notes / AI usage |
|---|---|---|---|---|
| 2026-12-10 | A | 0.5h | planning | Agreed on the question, three act story, extra credit insight and shared choices with the group (Buruk put the split together with AI); downloaded the Epoch AI data |
| 2026-12-10 | A | 0.5h | scripts/, data/, js/state.js, js/controls.js, js/escalation.js, index.html, docs/dataset_section.md, PROJECT.md | Handed the data cleaning, page and shared filter setup, the Escalation chart and the dataset section draft to Claude, which also checked the doubling time results against Epoch's published research and tested every filter in the browser |
| 2026-12-10 | B | 0.5h | js/race.js, js/gapTracker.js, js/orgShare.js | Used ChatGPT to help generate Person B's three D3 visualizations and integrate them with the shared filters. |
| 2026-12-10 | B  | 0.5h | js/race.js, js/gapTracker.js, js/orgShare.js | Ran the project locally and tested animation, the year slider, country highlighting, shared filters, and tooltips. |
| 2026-12-10 | B | 0.5h | js/race.js, js/gapTracker.js, js/orgShare.js | Checked cumulative counts, gap tracker interpretation, percentages, and chart readability using browser screenshots and ChatGPT feedback. |
| 2026-12-10 | B | 0.5h | docs/problem_statement.md | Reviewed and edited the visualization problem statement and documented design choices and data limitations with ChatGPT assistance.|
| 2026-12-11 | C | 1.0h | js/policy.js, js/summary.js, js/scrolly.js, index.html, css/style.css, small fixes in js/escalation.js, js/race.js, js/gapTracker.js, js/orgShare.js | Used Claude to build Act 3 (open vs closed, by country and over time), the scrollytelling layout, the headline findings and the "Where are we now?" panel. Cross checked every chart with screenshots and a script that clicks through every filter and button; fixed overlapping Act 1 labels, the squeezed gap tracker axis, the DeepSeek-V3 annotation that never showed, org type colors that matched country colors, and a gridline bug |
| 2026-12-11 | C | 0.5h | docs/design_decisions.md, docs/process_notes.md, docs/demo_script.md, scripts/build_report.py, docs/AI_Arms_Race_Report.pdf, README.md | Used Claude to draft the design decisions, process notes from this log and the demo script, and to build the single PDF from everyone's sections |
