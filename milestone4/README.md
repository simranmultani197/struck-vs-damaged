# Milestone 4 — Struck vs. Damaged: final D3 visualizations and report

Team 10 (Flight Risk): Simranjeet Singh (xs2797), Astha Vairat (aav7237). CS-GY 6313 Information Visualization, NYU Tandon, Fall 2026.

> **AI-use notice.** This report, the website and the repository were produced with AI assistance. The full statement is in [AI-use statement](#ai-use-statement) below.

## How to access and run

| What | Where |
| --- | --- |
| **Primary interface: the website** | **<https://simranmultani197.github.io/struck-vs-damaged/milestone4/>** (GitHub Pages, no install) |
| Source | [`milestone4/index.html`](index.html), [`milestone4/js/views.js`](js/views.js) (the D3 views), [`milestone4/js/app.js`](js/app.js) (data loading, linked filters), [`milestone4/css/style.css`](css/style.css) |
| Data used by the site | [`data/processed/`](../data/processed/) (built by `pipeline/build.py` from the FAA download; see the root README) |
| Run locally | From the repository root: `python3 -m http.server 8000`, then open <http://localhost:8000/milestone4/>. The page loads the CSVs from `../data/processed/`, so it must be served, not opened as a file. Needs internet access for D3 v7.9.0 from jsDelivr. |
| Earlier milestones (unchanged) | Milestone 3: [`milestone3/`](../milestone3/), the notebook <https://observablehq.com/d/459b21075dde1498>, and [`milestones/milestone3.md`](../milestones/milestone3.md). Milestone 2: [`milestones/milestone2.md`](../milestones/milestone2.md). |

**Primary interface.** The website is the deliverable for Milestone 4. The Milestone 3 Observable notebook is kept only as a record of that milestone and is not updated.

We tested the site in Chromium at 1280 px (desktop), 768 px (tablet) and 390 px (phone). We found no script errors and no horizontal scrolling at those widths. Every chart is an SVG with an accessible label, and every control works from the keyboard.

## Introduction

Wildlife strikes are a growing aviation hazard, and a record number are now reported each year. Airports have limited budgets for wildlife control. Knowing *which animals are hit most often* is less useful to them than knowing *which strikes actually damage aircraft*.

Using all 357,987 reports in the FAA National Wildlife Strike Database (1990 to October 2026), we show that these two rankings are almost unrelated. We then break the gap down by:

- aircraft part
- flight phase and height
- season and time of day
- airport

Finally, we ask where damaging strikes concentrate.

## Definitions

Strike reporting is voluntary, and not every report says whether the aircraft was damaged. We keep three populations separate:

| Term | Count | Meaning |
| --- | --- | --- |
| **Reports** | 357,987 | Every strike report in the database. Measures how often strikes are *reported*, which also depends on how actively airports and airlines report. |
| **Damage-coded reports** | 231,406 (64.6%) | Reports whose FAA `DAMAGE_LEVEL` is filled in (N, M, M?, S or D). The other 35% are shown as "damage not coded" and are never dropped. |
| **Damaging strikes** | 22,290 | Damage-coded reports where the FAA recorded damage: level M, M?, S or D. We treat this FAA record as the ground truth for an aircraft actually being damaged. |
| **Damage rate** | | Damaging strikes ÷ damage-coded reports, with a 95% Wilson interval. The FAA annual report divides by all reports instead; Q1 shows both. |

FAA damage levels:

| Level | Meaning | Counted as |
| --- | --- | --- |
| N | none | not damaging |
| M | minor | damaging |
| M? | undetermined | damaging |
| S | substantial | damaging |
| D | destroyed | damaging |
| blank | unknown | not coded |

Excluding M? barely changes the species ranking (Spearman ρ = 0.94).

**Caveat.** Damage coding is not random. It is 94% complete for approach strikes but only 28% when the phase is missing, and it is lower for small birds. Confidence intervals describe uncertainty among coded reports; they do not correct for selective coding. That is why every chart also shows how much of its data is coded.

## Questions, visualizations and answers

On the site, every number in a "What it shows" list is linked to its chart. Hovering or focusing the underlined reference highlights the chart element the number comes from. The species (Q2–Q3), phase (Q5) and month (Q6) charts are **linked** to the synthesis chart (Q8): clicking one filters the others, and a yellow bar shows the active filter.

### Q1 · How many wildlife strikes are reported each year, and how has that changed from 1990 to 2025?

![Q1 chart](screenshots/chartB.png)

**Visualization.**

- Top panel: stacked bars of reports per year, split into damaging, not damaging and damage-not-coded (hatched).
- Bottom panel: the damage rate per year with its 95% CI (red), and the FAA all-reports convention (dashed).
- A toggle switches the bars between counts and share of each year's reports.
- 2026 is drawn as partial.

**What it shows.**

- Reports rose 11.5×, from 2,120 in 1990 to 24,457 in 2025, with a dip in 2020.
- The damage rate fell from 21.8% to 5.6%; on the FAA's all-reports convention it fell from 17.5% to 3.7%.
- The share of reports with damage coded fell from 80% in 1990 to 51% in 2020, then recovered to 66% in 2025.

**Answer.** Reported strikes have grown more than tenfold since 1990, but the share that damages aircraft has fallen by about three-quarters. The growth reflects more complete reporting of minor strikes, not more dangerous strikes.

### Q2–Q3 · Which species are struck most often, which most often damage the aircraft, and how different are the two rankings? Does the species mix differ by FAA region?

![Q2 scatter with highlighted species](screenshots/A_highlight.png)
![Q2 re-ranking slope chart](screenshots/chartASlope.png)
![Q2 region view](screenshots/chartARegion.png)

**Visualization.**

- **Main view.** A scatter of reports (log scale) against damage rate. There is one mark per species with ≥30 damage-coded reports, and the CI is shown as a vertical line.
  - Shape and colour show the size class most often reported for that species.
  - Hollow rings are "unknown bird" reports, shown for reference but not ranked.
  - Controls: switch between species and family level, facet by size, and highlight species with a suggest-as-you-type picker (removable tags and quick examples).
  - Clicking a mark filters the linked charts by its species group.
- **Slope chart.** Re-ranks the 15 most-struck species by damage rate.
- **Region chart.** Compares the species-group mix and damage rate for a chosen FAA region against all regions, with a region-code legend.

**What it shows.**

- The two rankings are unrelated (Spearman ρ = 0.00 over 236 species).
- Mourning dove (18,788 reports, 5.7% damaging) and barn swallow (12,233; 0.8%) are the most struck.
- White-tailed deer (86.4%), black vulture (69.8%) and Canada goose (55.1%) are the most damaging.
- Of the 15 most-struck species, only Canada goose (#13) and red-tailed hawk (#45) rank in the top 50 by damage rate.
- By region, waterfowl are 12.2% of Alaskan reports but under 1% in the Southern and Southwest regions, while their damage rate stays 33–62% everywhere.

**Answer.** The most frequently struck species are small birds that rarely cause damage. The species most likely to damage aircraft (deer, geese, vultures) are struck far less often. Mitigation based on strike counts alone would target the wrong animals.

### Q4 · Which aircraft components are struck most often, and which strikes most often damage that component?

![Q4 chart](screenshots/chartC1.png)

**Visualization.**

- Left panel: bars of reports where each part was struck.
- Right panel: the percentage of those reports where the FAA flags that part as damaged (part-damage fields such as `DAM_ENG1`), with 95% CI.
- The sort control states exactly what it sorts by.
- A note explains that parts overlap: one report can flag several parts.

**What it shows.**

- Wing/rotor, windshield and nose are struck most often (41,000–45,000 reports each), but are damaged in only 3.7–14.9% of those strikes.
- Engines are struck 30,130 times and damaged 19.8% of the time; the tail is damaged 28.9% of the time.
- 109,403 reports flag no part.

**Answer.** The parts hit most often are rarely damaged, while engine and tail strikes are less common but far more likely to cause damage. The frequency–severity split repeats on the aircraft itself.

### Q5 · In which phase of flight and at what height do strikes occur, and how does the damage rate change?

![Q5 chart](screenshots/chartC2.png)

**Visualization.**

- Panel ①: every phase of flight as count bars (with an axis and tick marks) next to damage-rate dots with CIs. "Not reported" is hatched and labelled with its coded share.
- Panel ②: the height profile for a chosen phase group, with ground level at the bottom and a reference line at 500 ft.
- Clicking a phase filters Q8 by its phase group.

**What it shows.**

- Approach has the most reports (91,534) and a 9.0% damage rate.
- En route strikes are rare (6,457) but damaging 30.3% of the time.
- On departure, the damage rate rises from 9.5% on the ground to 23.8% at 501–1,500 ft.
- "Not reported" is the largest row (141,726 reports), and only 28% of it is coded.

**Answer.** Most strikes happen close to the ground on approach and landing, but those are the least damaging. Strikes higher up are rarer and two to three times as likely to cause damage.

### Q6 · What is the seasonal and time-of-day signature of strikes, and does it line up with migration?

![Q6 chart](screenshots/chartC3.png)

**Visualization.**

- Monthly report bars with the damage rate line.
- A month × time-of-day heatmap. Its colour metric can be switched; each cell shows the selected value large and the other small.
- Clicking a month filters Q8 by that season.

**What it shows.**

- Reports peak July–September (46,000–49,000 a month), when the damage rate is lowest (6–8%).
- The damage rate peaks December–March (16–17%).
- Winter nights stand out: December night strikes are damaging 24.5% of the time.
- Filtering Q8 to Winter shows waterfowl causing 35% of attributable damaging strikes.

**Answer.** The summer peak in strikes coincides with the lowest damage rates, and the winter low in strikes with the highest. The pattern fits a seasonal shift toward larger birds such as waterfowl. This is consistent with migration but does not prove it.

### Q7 (optional) · Which airports have the most reports, and how much of that reflects reporting practice?

![Q7 chart](screenshots/chartD.png)

**Visualization.** The 40 airports with the most reports, drawn in three aligned columns:

- reports
- % damage-coded
- damage rate with CI

The sort control re-orders the rows, and the sorted column is marked. Because all three measures are drawn in every row, any sort can be read without hovering.

**What it shows.**

- Denver has the most reports (12,030), but only 43% are damage-coded.
- Coding completeness ranges from 26% to 87%.
- 48,465 reports have no airport.

**Answer.** Raw airport counts mostly measure how thoroughly an airport reports, not how hazardous it is. A fair ranking needs strikes per flight (an FAA ATADS operations join), which we did not complete, so this view stays descriptive.

### Q8 · Which combinations of species group, season and flight phase account for the largest share of reported damaging strikes?

![Q8 chart, unfiltered](screenshots/chartE.png)
![Q8 chart, filtered by a click in Q2 and Q6](screenshots/E_filtered.png)

**Visualization.**

- Ranked bars of each cell's share of damaging strikes, with a cumulative total.
- The damage rate inside each cell.
- A 100% bar showing how concentrated the total is.
- Filters for species group, season and phase group are shared with Q2–Q3, Q5 and Q6. When a filter is active, the shares and the cumulative total are recomputed within the filtered population.

**What it shows.**

- Waterfowl on arrival lead in fall, winter and spring.
- The top 15 cells hold only 23.4% of damaging strikes.
- 46.3% of damaging strikes have no species or no phase reported, so they cannot be attributed.
- Filtered to waterfowl, 59% of their damaging strikes happen on arrival.

**Answer.** Damaging strikes are spread thinly: no single combination exceeds 3% of the total. The largest concentrations are waterfowl and raptors on arrival, in fall and winter. Nearly half of damaging strikes cannot be attributed, which limits how specific any recommendation can be.

## What changed since Milestone 3

| Feedback / issue | Change |
| --- | --- |
| Unclear primary interface (notebook vs. Framework) | One primary interface: the GitHub Pages website. The Milestone 3 notebook and files are kept unchanged as a record. |
| Distinguish reports, damage-coded reports and damage | New Definitions section, used consistently in every chart and caption. |
| Q1: link text metrics to charts | On every question, underlined references highlight the chart element each number comes from. |
| Q2–Q3: free-text search | Replaced by a suggest-as-you-type picker with removable tags and quick examples. |
| Q4: unclear sort and "damage" | The sort options state what they sort by; "damaged" is defined as the FAA part-damage flag; an overlap note is added. |
| Q5: missing x-axis ticks | Count axes with tick marks on both bar panels. |
| Q7: damage rate not visible when sorting by it | All three measures (reports, % coded, damage rate with CI) are drawn in every row; the sorted column is marked. |
| M2 feedback: linked views, Q8 denominators | Clicking species, phase or month filters Q8 and the species charts; Q8 recomputes shares inside the filtered population. |
| M2 feedback: Q6 heatmap labels | Heatmap cells show both the selected metric and the other value. |
| AI disclosure on every deliverable | AI-use notice at the end of every section of the site, at the top of this report and in the root README, each linking to the full statement. |

Other polish: accessible chart labels, keyboard-usable controls, responsive layout tested at three widths, and an answer box for every question.

**Still incomplete.**

- Q7 has no operations (ATADS) denominator, so it makes no hazard ranking.
- Linked filtering uses the pre-aggregated tables. A species click therefore filters by species *group* (the level of detail in Q8), not by the individual species.

## Division of responsibilities

> **Draft, to be confirmed and edited by the team before submission.**

- **Simranjeet Singh:**
  - FAA Access-database reader and data pipeline (`pipeline/`)
  - processed tables and coverage checks
  - Milestone 2 report and Observable Plot sketches
  - data-access documentation
  - Observable Framework prototype
- **Astha Vairat:**
  - Milestone 3 D3 views and Observable notebook
  - Milestone 3 write-up
  - repository milestone organisation
  - Milestone 4 website, linked views and write-up
- **Both:**
  - project question and scope
  - responses to instructor feedback
  - definitions and denominators
  - review and testing of all views

## AI-use statement

> **[TEAM TO COMPLETE before submission. Replace this block with your statement.]**
>
> The course requires a detailed, easily found statement covering:
>
> - **Models and tools** used, and how you accessed them (for example, the model name and the app).
> - **Where AI was used**:
>   - coding (which files and views, e.g. `milestone4/js/views.js`, `app.js`, `index.html`, `style.css`)
>   - writing (which sections of this report and the site)
>   - debugging
>   - data work
>   - design
>   - testing (e.g. automated screenshots)
> - **How much** of each part was AI-generated versus written or changed by the team, and what the team checked or verified itself.
>
> Use the same statement on the website (`#ai` section of `milestone4/index.html`), in this report and in the root `README.md`.
