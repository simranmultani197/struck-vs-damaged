# Struck vs. Damaged

**What gets hit most is not what damages aircraft:** 357,987 FAA wildlife strike reports, 1990–2026.

## Final deliverables

| Deliverable | Where |
| --- | --- |
| **Final visualizations (interactive website, primary interface)** | **<https://simranmultani197.github.io/struck-vs-damaged/milestone4/>** — no install. Source in [`milestone4/`](milestone4/). |
| **Poster** (36 × 24 in, landscape) | Digital copy: [`final/poster.pdf`](final/poster.pdf) (vector). Print copy: [`final/poster_print_cmyk_300dpi.pdf`](final/poster_print_cmyk_300dpi.pdf) (CMYK, 300 DPI). Source: [`final/poster/index.html`](final/poster/index.html), an interactive layout editor built from the [posterskill](https://github.com/ethanweber/posterskill) template (serve the repo with `python3 -m http.server`, open `/final/poster/`; drag dividers, swap cards, A−/A+). The poster's AI disclosure is in its footer and in [AI disclosure](#ai-disclosure) below. |
| **Final summary write-up** | [`final/report.pdf`](final/report.pdf) · source [`final/report.md`](final/report.md) |
| Full Milestone 4 report (questions, views, answers, feedback changes) | [`milestone4/README.md`](milestone4/README.md) |
| Final code version | git tag **`final`** on `main` |

[![Poster preview](final/poster_preview.jpg)](final/poster.pdf)

To rebuild the poster and write-up PDFs: `final/build.sh` (macOS; needs Google Chrome, pandoc and internet access). Chart images in `final/poster/` are captures of the Milestone 4 site at 4× pixel density (4032 px wide, ≈300 DPI at poster size).

> **AI-use notice.** This repository was produced with AI assistance. See [AI disclosure](#ai-disclosure) below for the full statement.

Team 10 (Flight Risk): Simranjeet Singh (xs2797), Astha Vairat (aav7237). CS-GY 6313 Information Visualization, NYU Tandon, Fall 2026.

We separate how often a species is struck (frequency) from how likely a reported strike is to damage the aircraft (severity). Across the 236 species with at least 30 damage-coded reports, the two rankings are uncorrelated (Spearman ρ = 0.00).

## Milestones

Each milestone's code version is marked by a **git tag** (branch: `main` throughout). Check one out with `git checkout <tag>`, or browse it on GitHub at `https://github.com/simranmultani197/struck-vs-damaged/tree/<tag>`.

| Milestone | Tag → commit | Report / where to look |
| --- | --- | --- |
| **Final** | `final` → the commit adding `final/` | [`final/report.pdf`](final/report.pdf), [`final/poster.pdf`](final/poster.pdf), website above |
| **4 · Final visualizations** | `milestone-4` → `cffe9e8` (30 Nov 2026) | **Website: <https://simranmultani197.github.io/struck-vs-damaged/milestone4/>**. Report: **[`milestone4/README.md`](milestone4/README.md)**. Source: `milestone4/`. To run locally: `python3 -m http.server 8000` from the repository root, then open <http://localhost:8000/milestone4/> |
| 3 · First D3 draft | `milestone-3` → `7f146f4` (16 Nov 2026) | [`milestones/milestone3.md`](milestones/milestone3.md) (README snapshot), [`milestone3/README.md`](milestone3/README.md), notebook https://observablehq.com/d/459b21075dde1498 (kept as a record, not updated) |
| 2 · Data analysis & sketches | `milestone-2` → `f18f658` (2 Nov 2026) | [`milestones/milestone2.md`](milestones/milestone2.md) (README snapshot), `sketches/`, `docs/sample_tables.md`, M2 Observable sketch notebook below |
| 1 · Proposal | — (no code) | [`milestones/milestone1_proposal.pdf`](milestones/milestone1_proposal.pdf) |

## Repository layout

```
pipeline/
  accdb_reader.py    # reads the FAA Access file (Public.accdb) -> CSV, pure Python, no installs
  build.py           # cleaning, derived fields, one processed table per view
  sample_tables.py   # prints the report's sample tables as Markdown
data/
  raw/               # NOT committed: put Public.accdb / strikes.csv here
  processed/         # committed: the per-view tables used by the visualizations
docs/
  sample_tables.md   # output of sample_tables.py (the tables in the M2 report)
sketches/            # Milestone 2 sketches
final/               # final poster (poster/ = posterskill editor) and summary write-up (sources, PDFs, build.sh)
milestone4/          # Milestone 4: website (index.html, js/views.js, js/app.js, css/), report README, screenshots
milestone3/          # Milestone 3: D3 views (views.js), local page (index.html), Observable cells, write-up
milestones/          # frozen copies of earlier milestone READMEs + Milestone 1 proposal PDF
```

## How to run the data processing pipeline

Requires Python 3.9+ with pandas and numpy (`pip install -r requirements.txt`).

```bash
# 1. get the data (see "Data access" below), then:
python pipeline/accdb_reader.py data/raw/Public.accdb data/raw/strikes.csv   # ~40 s, 357,987 rows x 103 cols
#    (equivalent, if you have mdbtools: mdb-export data/raw/Public.accdb STRIKE_REPORTS > data/raw/strikes.csv)

# 2. build the processed tables (~30 s)
python pipeline/build.py --raw data/raw/strikes.csv --out data/processed

# 3. optional: add airport operations for View D (Q7)
python pipeline/build.py --atads data/raw/atads_2016_2025.csv

# 4. regenerate the report's sample tables
python pipeline/sample_tables.py > docs/sample_tables.md
```

## Processed tables → views → questions

| File | View | Question | Unit (one row =) |
| --- | --- | --- | --- |
| `q1_annual.csv` | B | Q1 | incident year |
| `q2q3_species.csv` | A | Q2, Q3 | species or group label (incl. "Unknown bird" variants) |
| `q2_family.csv` | A (family toggle) | Q2 | family (from hierarchical `SPECIES_ID`) |
| `q2_group_by_region.csv` | A (region filter) | Q2 | FAA region × species group |
| `q4_components.csv` | C | Q4 | aircraft component |
| `q5_phase.csv`, `q5_phase_height.csv` | C | Q5 | phase / phase group × FAA height band |
| `q6_month.csv`, `q6_month_time_of_day.csv` | C | Q6 | month / month × time of day |
| `q7_airports.csv` | D (stretch) | Q7 | airport (top 40 + UNKNOWN) |
| `q8_combinations.csv` | E | Q8 | species group × season × phase group |
| `coverage.csv`, `sensitivity.csv`, `size_class.csv`, `damage_level_counts.csv` | report | all | field / check |

Every rate table has `n_reports`, `n_damage_coded`, `n_damaging`, `pct_damage_coded`, `damage_rate` (damaging ÷ damage-coded), a Wilson 95% interval (`ci95_lo`, `ci95_hi`), and `damage_rate_all_reports` (the FAA annual-report convention, damaging ÷ all reports).

**Definitions.** We count a strike as damaging when `DAMAGE_LEVEL` ∈ {M, M?, S, D}, following the FAA. This flag agrees with the FAA's `INDICATED_DAMAGE` on all but 4 records. Blank damage levels are "Damage not coded" and are excluded from rate denominators, but always shown. 2026 is a partial year (`partial_year = True`).

## Data access

**Restricted / not in the repository.** The raw FAA database (`Public.accdb`, ~375 MB unzipped) is too large for GitHub, so it is **not committed**: download it from the FAA site below into `data/raw/`. ATADS airport operations must be exported by hand from the FAA ASPM site (no direct file link). All **processed** tables the visualizations use are committed in `data/processed/`, so the website and poster run without the raw data.

| Dataset | Access | Used for |
| --- | --- | --- |
| FAA National Wildlife Strike Database | <https://wildlife.faa.gov/> → *Download* → full database (`Public.accdb`, ~375 MB, inside `database.zip`). Our extract was refreshed October 2026. Save to `data/raw/`. Field definitions: <https://wildlife.faa.gov/assets/fieldlist.pdf> (also `read_me.xls` in the download). | All views |
| FAA ATADS airport operations | <https://aspm.faa.gov/opsnet/sys/main.asp> → *Airport Operations*. Select the 40 airports in `q7_airports.csv`, set calendar years 2016–2025, group by Facility and Date, then *Output → Excel*. Save as CSV with columns `LOC_ID, YEAR, TOTAL_OPS` to `data/raw/atads_2016_2025.csv`. Step-by-step guide: <https://faa.gov/newsroom/airport-operations-and-ranking-reports-using-air-traffic-activity-data-system-atads> | View D (Q7, stretch) |
| FAA annual report, *Wildlife Strikes to Civil Aircraft in the U.S., 1990–2025* | <https://www.faa.gov/airports/airport_safety/wildlife/arp-Wildlife-Strike-Report-1990-2025.pdf> | Definitions, benchmark figures |

The OurAirports coordinate join from Milestone 1 has been dropped: the descoped Q7 view has no map.

## Observable notebooks

| Notebook | Purpose |
| --- | --- |
| <https://observablehq.com/@simranjeet-singh/strikes-vs-damage> | Milestone 2 sketches of Views A–E (Observable Plot), built from the sketch-sized CSVs in `observable/data/` (generated by `observable/make_sketch_data.py` from `data/processed/`) |
| https://observablehq.com/d/459b21075dde1498 | Milestone 3 first D3 draft: every view with its controls, write-up and pinned D3 code (cells in `milestone3/observable/cells_notebook2.js`) |

## AI disclosure

**Models and who used them.** Both team members — Simranjeet Singh and Astha Vairat — used **Claude (Anthropic), Claude Opus models**, through the Claude desktop app (Cowork and Code modes). No other AI tools or models were used.

**What was AI-generated or AI-aided, and what was human-made.**

| Part of the project | Human-made | AI-generated / AI-aided |
| --- | --- | --- |
| Project question, domain questions, analysis decisions (denominators, damaging-strike definition, missing-data handling, descoping) | Ours | AI used to brainstorm ideas and review the proposal (M1) |
| Data pipeline (`pipeline/`) | Design, field choices and verification ours | Claude helped draft parts of the code and debug it (M2) |
| Milestone 2 sketches, notebook and README | Sketch specifications ours | AI helped draft README sections and debug code |
| D3 views (`milestone3/views.js`, `milestone4/js/*`, `milestone4/index.html`, `milestone4/css/`) | Written by us | Claude used as a debugging and review aid (error messages, linked-filter logic, label overlap, responsive layout, accessibility, D3 APIs); we chose and adapted suggestions |
| Milestone reports and website text | Questions, findings and answers ours; every number checked against `data/processed/` | Claude proofread and suggested clearer wording |
| Screenshots and multi-width testing | Reviewed by us | Claude helped script screenshot capture and width checks |
| Final poster (`final/poster/`, `final/poster*.pdf`) | Charts (captures of our D3 site), findings and numbers ours; text and recommendations reviewed and edited by us | Poster text (condensed from our report), conclusions/recommendations wording, layout, chart re-capture at print resolution and CMYK conversion done by Claude, using the open-source [posterskill](https://github.com/ethanweber/posterskill) Claude skill template (React layout editor by Ethan Weber) |
| Final write-up (`final/report.*`) | Content from our Milestone 4 report; reviewed by us | Compiled and condensed by Claude |
| This README's final-milestone sections (deliverables, milestone tags, data-access note, this disclosure) | Reviewed by us | Drafted by Claude |

**Purpose and nature of use.** AI was an assistant for debugging, code review, design and accessibility suggestions, proofreading, test/screenshot scripting and, in the final milestone, for assembling the poster, summary write-up and README documentation from work we had already done. It did not choose our questions, make analysis decisions or produce the findings. Per-milestone statements: [`milestone4/README.md`](milestone4/README.md#ai-use-statement), [`milestone3/README.md`](milestone3/README.md#ai-use-statement), [`milestones/milestone2.md`](milestones/milestone2.md#ai-disclosure).
