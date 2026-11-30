# Milestone 3 — First D3 draft (snapshot of the repository README)

> Frozen copy of the root README as it stood at the Milestone 3 deadline (commit `7f146f4`, Nov 16, 2026). The Milestone 3 code and write-up remain unchanged in [`milestone3/`](../milestone3/README.md); the Milestone 3 Observable notebook is https://observablehq.com/d/459b21075dde1498.

## Struck vs. Damaged

**What gets hit most is not what brings aircraft down:** 357,987 FAA wildlife strike reports, 1990–2026.

Team 10 (Flight Risk): Simranjeet Singh (xs2797), Astha Vairat (aav7237). CS-GY 6313 Information Visualization, NYU Tandon, Fall 2026.

We separate how often a species is struck (frequency) from how likely a reported strike is to damage the aircraft (severity). Across the 236 species with at least 30 damage-coded reports, the two rankings are uncorrelated (Spearman ρ = 0.00).

## Milestones

| Milestone | Where to look |
| --- | --- |
| **3 · First D3 draft (current)** | **[`milestone3/README.md`](milestone3/README.md)**: write-up with every question, its D3 chart and code. Observable notebook: https://observablehq.com/d/459b21075dde1498. To run locally: `python3 -m http.server 8000`, then open <http://localhost:8000/milestone3/index.html> |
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

**Tools.** Claude (Anthropic), the Claude Opus model, used through the Claude desktop app (Cowork mode). No other
AI tools were used for this milestone.

**Where we used AI.**
1. *Debugging and recommendations.* We wrote the D3 view code ourselves from our Milestone 2 sketch specifications:
   - `milestone3/views.js`
   - the local preview page `milestone3/index.html`
   - the notebook build script, and the Observable cell file it produces.

   We used Claude as a debugging and review aid: we pasted error messages and code snippets to help find bugs,
   asked for suggestions when labels overlapped or encodings were unclear, and asked about D3 APIs and
   good practice (scales, transitions, handling missing data). We decided which suggestions to use and
   wrote or adapted the code ourselves.
2. *Earlier milestones.* We used AI to brainstorm project ideas, review the proposal and the instructor feedback,
   check FAA definitions, draft parts of the data pipeline and report text, debug code, and draft README sections.

**What is our own work.**
- The project question and the analysis decisions: denominators, the damaging-strike definition, handling of
  missing data, descoping.
- The data pipeline design and its outputs.
- The D3 implementation of all views.
- The written descriptions in this write-up.
- The choice of views and interactions.
- Testing and verification of the visualizations.

In this milestone we wrote the D3 code, and Claude helped with debugging, code review and
design recommendations. The implementation, testing and decisions were ours.

**Verification.** Every figure quoted here can be reproduced from the CSVs in `data/processed/`, which are produced
by `pipeline/build.py` from the FAA download.
