# Struck vs. Damaged

**What gets hit most is not what damages aircraft:** 357,987 FAA wildlife strike reports, 1990–2026.

**▶ Primary interface (Milestone 4): <https://simranmultani197.github.io/struck-vs-damaged/milestone4/>** · report: [`milestone4/README.md`](milestone4/README.md)

> **AI-use notice.** This repository was produced with AI assistance. See [AI use](#ai-use) below for the full statement.

Team 10 (Flight Risk): Simranjeet Singh (xs2797), Astha Vairat (aav7237). CS-GY 6313 Information Visualization, NYU Tandon, Fall 2026.

We separate how often a species is struck (frequency) from how likely a reported strike is to damage the aircraft (severity). Across the 236 species with at least 30 damage-coded reports, the two rankings are uncorrelated (Spearman ρ = 0.00).

## Milestones

| Milestone | Where to look |
| --- | --- |
| **4 · Final visualizations (current)** | **Website (primary interface): <https://simranmultani197.github.io/struck-vs-damaged/milestone4/>**. Report: **[`milestone4/README.md`](milestone4/README.md)**. Source: `milestone4/`. To run locally: `python3 -m http.server 8000` from the repository root, then open <http://localhost:8000/milestone4/> |
| 3 · First D3 draft | [`milestones/milestone3.md`](milestones/milestone3.md) (README snapshot), [`milestone3/README.md`](milestone3/README.md), notebook https://observablehq.com/d/459b21075dde1498 (kept as a record, not updated) |
| 2 · Data analysis & sketches | [`milestones/milestone2.md`](milestones/milestone2.md) (README snapshot), `sketches/`, `docs/sample_tables.md`, M2 Observable sketch notebook below |
| 1 · Proposal | submitted on Brightspace |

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
milestone4/          # Milestone 4: website (index.html, js/views.js, js/app.js, css/), report README, screenshots
milestone3/          # Milestone 3: D3 views (views.js), local page (index.html), Observable cells, write-up
milestones/          # frozen copies of earlier milestone READMEs
```

## How to run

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

## AI use

**Tools.** Claude (Anthropic), the Claude Opus model, used through the Claude desktop app. No other AI tools were used.

**Milestone 4.** We wrote the website code (`milestone4/js/views.js`, `milestone4/js/app.js`, `milestone4/index.html`, `milestone4/css/style.css`) ourselves. Claude was used as a debugging and review aid (error messages, linked-filter logic, label overlap, responsive layout, accessibility, D3 APIs), to proofread the report and site text, and to help script the screenshots and multi-width checks. We decided which suggestions to use and wrote or adapted the code ourselves. The project question, analysis decisions, pipeline design, D3 implementation, written answers and verification are our own work. Full statement: [`milestone4/README.md`](milestone4/README.md#ai-use-statement) and the [website](https://simranmultani197.github.io/struck-vs-damaged/milestone4/#ai).

The Milestone 3 statement is kept in [`milestone3/README.md`](milestone3/README.md#ai-use-statement).
