# Design decisions

This section explains why we chose each encoding and interaction. Person B's notes on the Rivals charts are in `docs/problem_statement.md`. This file collects the whole page so the PDF has one place for it.

## Shared choices (whole team)
- **One question, three acts.** Every chart answers one part of "Who is winning the AI arms race, how fast is the gap closing, and who is keeping their models closed?" The acts go from the big picture (compute for everyone) to the rivalry (US vs China) to the policy choice (open vs closed).
- **One color per country, everywhere.** United States is blue, China is red, United Kingdom is teal, Multinational is purple, Other countries is orange and Unknown is gray. These colors are defined once in `js/state.js` and no other category uses them. Once a reader learns that red means China, that holds in every chart.
- **One shared filter state.** Year range and access type filter every chart. Country highlights instead of filters, so the reader always keeps the comparison in view. Clicking a country anywhere (a point, a bar, a line, a legend item, a row label) highlights it everywhere. Clicking an access type in Act 3 filters every chart to that type.
- **Captions computed from the data.** Each chart has a caption sentence that is recomputed on every filter change, so the text never disagrees with the chart.

## Act 1: The Escalation (Person A)
- **Log scale scatter.** Training compute grows from 40 FLOP to almost 10²⁷ FLOP. A linear axis would flatten every model before 2020 against the bottom. On a log scale, steady exponential growth becomes a straight line, which is exactly what the doubling time lines fit.
- **Size shows parameters, hollow circles mean not reported**, so missing data is visible instead of hidden.
- **Landmark labels** (Perceptron, AlexNet, Transformer, GPT-3, GPT-4, GPT-6 Astra, DeepSeek-V3) give a newcomer familiar names to hold on to. The labels sit in the empty space on the left because the recent models are crowded.
- **Doubling time toggle.** Two straight line fits on log2(compute), before and after 2010. They are off by default so the reader sees the raw data first.

## Act 2: The Rivals (Person B)
See `docs/problem_statement.md` for Person B's full list. In short: a bar chart race for cumulative notable models (play button and year slider), the gap tracker as a derived measure, and a 100% stacked area chart for industry vs academia.

## Act 3: The Policy (Person C)
- **Two views of the same data.** "By country" is a 100% stacked bar per country. Shares are used instead of counts because the US has about twice as many models as China, and raw counts would hide the difference in policy. "Over time" is one line per country showing the share of models with the picked access type. This view shows the main finding: the US share of open models fell while China's rose.
- **Access type colors** (green for open weights, amber for API or hosted, violet for unreleased, light gray for unknown) do not use any country color, so a reader cannot mistake an access type for a country. We checked the palette with a color blindness validator. Amber is lighter than the others, so every segment wide enough has a percent label and the tooltip gives exact counts. Color is never the only cue.
- **Ordered from open to closed**, left to right, so the bars read as a scale of openness.
- **Unknown access is hidden by default** (839 models). Including it makes every bar shorter in the same way and hides the comparison. A checkbox brings it back, and the caption always says whether it is included.
- **Clicking an access type filters every chart.** This chart ignores that filter for its own data (so every category stays visible) and dims the categories that are not picked instead.
- **Thin years are skipped** in the over time view (fewer than 5 models for that country), because one or two models give shares of 0% or 100% that mean nothing.
- **US and China lines are strong, other countries are faint** until the reader picks one. This keeps the focus on the rivalry without hiding the rest. Only the strong lines are labeled directly, and the labels are pushed apart so they never overlap.

## Scrollytelling and headline findings (Person C)
- **Story text next to each chart.** Each chart is a "scene" with a short text column on the left that stays in view (sticky) while the chart scrolls past. The scene in the middle of the screen is active and the other texts fade, so the reader always knows which text belongs to which chart.
- **Act menu and progress bar** in the sticky top bar show where the reader is in the story. Clicking an act jumps to it.
- **Buttons in the story text** ("Show the doubling time lines", "Play the race", "Highlight China everywhere", "See the change over time", "Show only open models everywhere") let the reader try the key interaction for each chart in one click. We chose buttons over changing the charts automatically on scroll, because automatic changes would also reset the filters the reader picked.
- **Three headline findings at the top** (doubling time, China's lag, open weights share) give the answer first, then the charts show the evidence. Every number is computed from the data on page load. Nothing is typed in by hand, so if the data is updated the headlines update too.
- **"Where are we now?" panel.** Stat tiles that recompute from the current filters: the biggest training run, the doubling time, the latest US vs China gap, the open weights share, who has the most notable models, and the industry share. If a country is highlighted, an extra tile describes it. A one sentence takeaway answers the question for the years in view.

## Polish changes from the cross check (Person C)
- **Industry vs academia colors.** Industry was the US blue and Academia was the "Other countries" orange, which looked like countries. We changed them to brown, gold and teal, which no country uses.
- **Industry vs academia start year.** Years with a handful of models made the shares jump between 0% and 100%. The chart now starts at the first year after which every year has at least 5 models (2002 for all countries).
- **Gap tracker axis.** With the default 1950 to 2026 range, every point was squeezed into the last tenth of the chart. The axis now starts a year before the first record in view.
- **Gap tracker annotations.** The DeepSeek-V3 label never showed, because DeepSeek-V3 is not a new Chinese compute record (MegaScale beat it earlier in 2024). The annotations are now picked from the data: the first record, the one time China got there first (Wu Dao 2.0, 2021), and the latest record. We also labeled the two halves of the chart ("the US reached this compute first" and "China reached it first").
- **Race chart opens on the last year** so the first thing a reader sees is the full picture, not an empty 1950. Play still starts from the first year.
- **Act 1 labels.** The GPT-3, GPT-4 and GPT-6 Astra labels overlapped and were moved apart.
- **Partial year.** 2026 is not over, so the headline open weights finding uses 2025, and captions say "2026 so far".
- **Layout.** The page is wider so the story text fits next to the 800px charts. On small screens the text goes above each chart and the chart scrolls sideways inside its box.
