# Process notes

Compiled by Person C from everyone's `LOG.md` entries.

## Who did what
| Person | Name | Role | Main files |
|---|---|---|---|
| A | Mouhamadou Dieng | Data cleaning, page setup, shared filters, Act 1 (The Escalation), dataset section, references | `scripts/prepare_data.py`, `data/ai_models_clean.csv`, `index.html`, `js/state.js`, `js/controls.js`, `js/escalation.js`, `docs/dataset_section.md` |
| B | Meksud | Act 2 (The Rivals): race chart, gap tracker, industry vs academia, problem statement | `js/race.js`, `js/gapTracker.js`, `js/orgShare.js`, `docs/problem_statement.md` |
| C | Buruk Ayalew | Act 3 (The Policy), scrollytelling, "Where are we now?" panel, headline findings, cross check and polish of every chart, design decisions, process notes, PDF and README | `js/policy.js`, `js/summary.js`, `js/scrolly.js`, `css/style.css`, `docs/design_decisions.md`, `docs/process_notes.md`, `scripts/build_report.py` |

All three of us met first to agree on the question, the three act story, the extra credit insight (the gap tracker and the doubling time finding) and the shared choices (D3.js, one color per country, one shared filter state).

## People hours
From `LOG.md`:

| Person | Logged hours | Sessions |
|---|---|---|
| A | 1.0 | Planning and data download (0.5), data, page, filters, Act 1 and dataset section (0.5) |
| B | 2.0 | Building the three charts (0.5), testing in the browser (0.5), checking numbers and readability (0.5), problem statement (0.5) |
| C | 1.5 | Act 3, scrollytelling, summary panel and cross check (1.0), write ups, PDF and README (0.5) |
| **Total** | **4.5** | |

These are the hours each person logged. The hours are low for a project this size because all three of us used AI assistants (Claude and ChatGPT) to write most of the code and first drafts. Our time went mostly into deciding what to build, checking the numbers and testing in the browser.

## What took longest
- **Checking that the numbers are right (A and B).** The doubling time results were compared with Epoch AI's published research (Sevilla et al. 2022) before we trusted them. Person B spent three of four sessions testing and checking counts, percentages and the gap tracker definition, rather than building.
- **Defining the gap tracker (B).** "How far behind is China" can be measured many ways. We settled on a definition we could compute from the data and explain in one sentence: each time China sets a new compute record, how long ago did the US first reach that much compute.
- **The cross check (C).** Looking at every chart in the browser turned up problems the code alone did not show: overlapping labels in Act 1, the gap tracker points squeezed into one corner, an annotation (DeepSeek-V3) that never appeared because that model is not a compute record, industry colors that looked like country colors, and a gridline bug when switching views in Act 3. Each one was small to fix but took time to find. We tested every click and filter with a script that drives the browser and checks for errors.
- **Missing data.** Compute is known for only 1,430 of 3,722 models and access for about 2,900. Every chart had to decide what to do with missing values and say so in its caption.

## How we used AI
- Person A handed the data cleaning, page and filter setup and Act 1 to Claude, then checked the doubling time results against published research and tested every filter in the browser.
- Person B used ChatGPT to generate the three Act 2 charts and connect them to the shared filters, then tested them with browser screenshots and reviewed the problem statement.
- Person C used Claude to build Act 3, the scrollytelling and the summary panel, run the cross check (screenshots of every chart and a script that clicks through every interaction), fix the problems it found and draft these notes, the design decisions and the PDF.
- A shared `PROJECT.md` told every AI assistant the plan, the file owners, the coding style and the shared functions, so code written by different people and different tools still fits together.
