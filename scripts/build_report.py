"""Build the single PDF report from the team's Markdown files (Person C).

Usage:
    python3 scripts/build_report.py            # writes docs/report.html
    then print it to PDF (the script prints the Chrome command), or open it in a browser and Print > Save as PDF.

No extra packages: a small Markdown converter is included below (headings, paragraphs, lists, tables,
bold, code, links and images), which is all our docs use.
"""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"

# ---- Fill these in ----
TITLE = "The AI Arms Race"
SUBTITLE = "Who is winning the AI arms race, how fast is the gap closing, and who is keeping their models closed?"
COURSE = "CMSC471 Final Project"
GROUP = "Group [number]"  # TODO: put our group number here
TEAM = [
    ("Mouhamadou Dieng", "Person A: data, page, shared filters, Act 1 The Escalation"),
    ("Meksud", "Person B: Act 2 The Rivals (race chart, gap tracker, industry vs academia)"),
    ("Buruk Ayalew", "Person C: Act 3 The Policy, scrollytelling, summary panel, polish, process notes, PDF"),
]
LIVE_URL = "https://mdieng123.github.io/ai-arms-race/"
REPO_URL = "https://github.com/mdieng123/ai-arms-race"


def inline(text):
    """Bold, code, images and links inside one line."""
    text = html.escape(text, quote=False)
    text = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", r'<img src="\2" alt="\1">', text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    return text


def markdown_to_html(md, shift=0):
    """Very small Markdown converter. shift = how many levels to push headings down."""
    out = []
    lines = md.splitlines()
    i = 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        heading = re.match(r"^(#{1,6})\s+(.*)", line)
        if heading:
            level = min(6, len(heading.group(1)) + shift)
            out.append(f"<h{level}>{inline(heading.group(2))}</h{level}>")
            i += 1
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-+:?", c) for c in cells):
                    rows.append(cells)
                i += 1
            table = "<table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in rows[0]) + "</tr></thead><tbody>"
            for r in rows[1:]:
                table += "<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>"
            out.append(table + "</tbody></table>")
        elif re.match(r"^(\s*)([-*]|\d+\.)\s+", line):
            ordered = bool(re.match(r"^\s*\d+\.", line))
            tag = "ol" if ordered else "ul"
            items = []
            while i < len(lines) and re.match(r"^(\s*)([-*]|\d+\.)\s+", lines[i]):
                items.append(re.sub(r"^(\s*)([-*]|\d+\.)\s+", "", lines[i]))
                i += 1
            out.append(f"<{tag}>" + "".join(f"<li>{inline(t)}</li>" for t in items) + f"</{tag}>")
        elif line.startswith("![") and line.rstrip().endswith(")"):
            m = re.match(r"!\[([^\]]*)\]\(([^)]+)\)", line)
            out.append(f'<figure><img src="{m.group(2)}" alt="{html.escape(m.group(1))}"><figcaption>{inline(m.group(1))}</figcaption></figure>')
            i += 1
        else:
            para = []
            while i < len(lines) and lines[i].strip() and not re.match(r"^(#|\||\s*[-*]\s|\s*\d+\.\s|!\[)", lines[i]):
                para.append(lines[i].strip())
                i += 1
            out.append(f"<p>{inline(' '.join(para))}</p>")
    return "\n".join(out)


def section(path, title, drop_first_heading=True):
    md = (DOCS / path).read_text()
    if drop_first_heading:
        md = re.sub(r"^#\s+.*\n", "", md, count=1)
    return f"<h2>{title}</h2>\n" + markdown_to_html(md, shift=1)


FIGURES = """
## The visualization

The live page tells the story in three acts. Each chart has short story text next to it that stays in view while the reader scrolls (below), and every chart is linked through one shared set of filters.

![The scrollytelling layout: story text with a key finding and a one click action stays next to each chart.](img/scrolly_scene.png)

![Headline findings at the top of the page. Every number is computed from the data when the page loads.](img/headlines.png)

![Act 1, The Escalation: training compute of 1,430 models on a log scale, with the doubling time trend lines turned on.](img/act1_escalation.png)

![Act 2, The Rivals: cumulative notable models by country, with play and a year slider.](img/act2_race.png)

![Act 2, the gap tracker (extra credit): how many months China's new compute records trail the US.](img/act2_gap.png)

![Act 2, industry vs academia: share of models each year by type of organization.](img/act2_org.png)

![Act 3, The Policy, by country: share of each country's models by access type. Click a type to filter every chart.](img/act3_policy_country.png)

![Act 3, The Policy, over time: share of models released with open weights, US vs China.](img/act3_policy_time.png)

![Where are we now? Stat tiles that recompute for the filters in use.](img/summary_panel.png)
"""

FINDINGS = """
## Headline findings (extra credit)

These are findings we derived from the data, not columns we plotted directly. They appear as the first thing on the page and again in the story text next to their charts.

1. **Compute doubles about every 6 months.** A straight line fit of log2(training compute) over time gives a doubling time of about 20 months before 2010 and about 6 months since (1,355 models). This matches the published estimate of Sevilla et al. (2022).
2. **The gap tracker: China trails the US frontier by about 11 months.** Each time China trains a model with more compute than any Chinese model before, we find when the US first reached that much compute. In 2014 the lag was about 8 years. China's latest record, Doubao-pro (October 2024), came 11 months after Gemini 1.0 Ultra. In May 2021 Wu Dao 2.0 briefly got there first.
3. **China opens while the US closes.** In 2025, 69% of China's models with known access had open weights, compared with 43% of US models. The US share fell from 53% in 2023 (14% so far in 2026).
4. **"Where are we now?" panel.** Our novel touch: stat tiles and a one sentence answer to our question that recompute for any year range, access type or highlighted country.
"""

REFERENCES = """
## References and acknowledgements

- Epoch AI, "Data on AI models." Published online at epoch.ai. Retrieved December 2026 from https://epoch.ai/data/ai-models. Used under the Creative Commons Attribution 4.0 license.
- Sevilla, J., Heim, L., Ho, A., Besiroglu, T., Hobbhahn, M. and Villalobos, P. (2022). "Compute Trends Across Three Eras of Machine Learning." arXiv:2202.05924.
- Epoch AI's own charts of training compute over time inspired the log scale scatter in Act 1.
- The scrollytelling layout follows the style of news graphics such as The Pudding and The New York Times.
- D3.js version 7, https://d3js.org.
- Our CMSC471 labs and Assignments 1 and 2 (chart setup, tooltips and shared filters).
"""

CSS = """
@page { size: Letter; margin: 0.8in 0.75in; }
body { font-family: Arial, sans-serif; color: #222; line-height: 1.5; font-size: 11pt; max-width: 7in; margin: 0 auto; }
h1 { font-size: 26pt; margin: 0 0 4px; }
h2 { font-size: 16pt; border-bottom: 2px solid #222; padding-bottom: 3px; margin-top: 28px; page-break-after: avoid; }
h3 { font-size: 12.5pt; margin-top: 18px; page-break-after: avoid; }
.subtitle { font-size: 13pt; margin: 0 0 16px; }
.meta { border: 1px solid #ccc; padding: 10px 14px; }
.meta p { margin: 4px 0; }
.title-page { page-break-after: always; }
table { border-collapse: collapse; width: 100%; font-size: 9pt; margin: 8px 0; page-break-inside: avoid; }
th, td { border: 1px solid #ccc; padding: 4px 6px; text-align: left; vertical-align: top; }
th { background: #f2f2f2; }
code { font-size: 9pt; background: #f4f4f4; padding: 0 3px; }
figure { margin: 14px 0; page-break-inside: avoid; }
figure img { max-width: 100%; border: 1px solid #ddd; }
figcaption { font-size: 9.5pt; color: #444; margin-top: 4px; }
a { color: #1a4f8b; }
"""


def build():
    # Person B keeps their design notes under the problem statement. In the PDF they go in the design section.
    problem_md = re.sub(r"^#\s+.*\n", "", (DOCS / "problem_statement.md").read_text(), count=1)
    problem, _, b_design = problem_md.partition("## Design decisions for Person B")
    design = re.sub(r"^#\s+.*\n", "", (DOCS / "design_decisions.md").read_text(), count=1)
    design = re.sub(r"(## Act 2: The Rivals \(Person B\)\n)See `docs/problem_statement.md`[^\n]*\n",
                    lambda m: m.group(1) + b_design.strip() + "\n", design)
    team_rows = "".join(f"<p><strong>{n}</strong>: {r}</p>" for n, r in TEAM)
    body = f"""
<div class="title-page">
<h1>{TITLE}</h1>
<p class="subtitle">{SUBTITLE}</p>
<div class="meta">
<p><strong>{COURSE}, {GROUP}</strong></p>
{team_rows}
<p><strong>Live demo:</strong> <a href="{LIVE_URL}">{LIVE_URL}</a></p>
<p><strong>Repository:</strong> <a href="{REPO_URL}">{REPO_URL}</a></p>
</div>
{markdown_to_html(FINDINGS, shift=0)}
</div>
<h2>1. Problem statement</h2>
{markdown_to_html(problem, shift=1)}
{markdown_to_html(FIGURES.replace("## The visualization", "## 2. The visualization"))}
<h2>3. Design decisions</h2>
{markdown_to_html(design, shift=1)}
{section("dataset_section.md", "4. Dataset")}
{section("process_notes.md", "5. Process notes")}
{markdown_to_html(REFERENCES.replace("## References", "## 6. References"))}
"""
    page = f"<!DOCTYPE html><html lang='en'><head><meta charset='UTF-8'><title>{TITLE}: report</title><style>{CSS}</style></head><body>{body}</body></html>"
    out = DOCS / "report.html"
    out.write_text(page)
    print("Wrote", out)
    print("Make the PDF with:")
    print(f'  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --no-pdf-header-footer '
          f'--print-to-pdf="{DOCS / "AI_Arms_Race_Report.pdf"}" "file://{out}"')


if __name__ == "__main__":
    build()
