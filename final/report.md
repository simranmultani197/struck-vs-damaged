---
title: "Struck vs. Damaged — Final Summary"
subtitle: "What gets hit most is not what damages aircraft: 357,987 FAA wildlife strike reports, 1990–2026"
---

**Team 10 (Flight Risk):** Simranjeet Singh (xs2797) · Astha Vairat (aav7237)\
**Course:** CS-GY 6313 Information Visualization, NYU Tandon, Fall 2026 · Final milestone, December 2026

**Interactive visualizations:** <https://simranmultani197.github.io/struck-vs-damaged/milestone4/>\
**Poster (36 × 24 in, PDF):** <https://github.com/simranmultani197/struck-vs-damaged/blob/main/final/poster.pdf>\
**GitHub repository:** <https://github.com/simranmultani197/struck-vs-damaged> — all links are listed in section 6.

> **AI-use notice.** This write-up, the poster and parts of the repository were produced with AI assistance. See section 5.

## 1. Problem space

Collisions between aircraft and wildlife are a growing aviation hazard: U.S. strike reports reached a record 24,457 in 2025. Airports have limited budgets for wildlife control, so the useful question is not *which animals are hit most often* but *which strikes actually damage aircraft*. These two are routinely conflated.

We use every report in the **FAA National Wildlife Strike Database** (357,987 reports × 103 columns, 1990 to October 2026; extract refreshed October 2026) to separate **frequency** (how often something is struck) from **severity** (how likely a reported strike is to damage the aircraft), and break the gap down by species, aircraft part, flight phase and height, season and airport.

Reporting is voluntary and incomplete, so we keep three populations apart throughout:

| Term | Count | Meaning |
| --- | --- | --- |
| Reports | 357,987 | every strike report |
| Damage-coded reports | 231,406 (64.6%) | FAA `DAMAGE_LEVEL` filled in (N, M, M?, S, D) |
| Damaging strikes | 22,290 | damage level M, M?, S or D (FAA convention) |

**Damage rate** = damaging ÷ damage-coded reports, with a 95% Wilson interval. Uncoded reports are always shown (hatched), never silently dropped. Coding is not random (94% complete on approach, 28% when the phase is missing, lower for small birds), so intervals describe uncertainty among coded reports only. 2026 is a partial year.

## 2. Domain questions

1. How many wildlife strikes are reported each year, and how has that changed from 1990 to 2025?
2. Which species are struck most often, and does the species mix differ by FAA region?
3. Which species most often damage the aircraft, and how different is that ranking from the frequency ranking?
4. Which aircraft components are struck most often, and which strikes most often damage that component?
5. In which phase of flight and at what height do strikes occur, and how does the damage rate change?
6. What is the seasonal and time-of-day signature of strikes, and does it line up with migration?
7. *(Stretch, descoped)* Which airports have the most reports, and how much of that reflects reporting practice? (Originally: normalized by airport operations.)
8. Which combinations of species group, season and flight phase account for the largest share of damaging strikes?

## 3. Answers via our visualizations

All charts are D3 v7 views on the website. Species (Q2–Q3), phase (Q5) and month (Q6) charts are linked to the synthesis chart (Q8): a click filters the others. Numbers in the site's text highlight the chart mark they come from.

### Q1 · More reports, fewer of them damaging

![Q1: reports per year by damage status (top) and damage rate with 95% CI (bottom)](../milestone4/screenshots/chartB.png)

Reports rose 11.5×, from 2,120 (1990) to 24,457 (2025), with a dip in 2020. The damage rate fell from 21.8% to 5.6% (17.5% → 3.7% on the FAA's all-reports convention). Damage coding fell from 80% to 51% (2020), then recovered to 66%.
**Answer:** reported strikes grew more than tenfold, but the share that damages aircraft fell by about three-quarters: the growth reflects fuller reporting of minor strikes, not more dangerous strikes.

### Q2–Q3 · Frequency and severity are unrelated (the central finding)

![Q2–Q3: reported strikes (log) vs. damage rate, one mark per species](../milestone4/screenshots/chartA.png)

![Q2–Q3: the 15 most-struck species re-ranked by damage rate](../milestone4/screenshots/chartASlope.png)

Across 236 species with ≥30 damage-coded reports the two rankings are uncorrelated (**Spearman ρ = 0.00**). Mourning dove (18,788 reports, 5.7% damaging) and barn swallow (12,233; 0.8%) are struck most; white-tailed deer (86.4%), black vulture (69.8%) and Canada goose (55.1%) are the most damaging. Of the 15 most-struck species only Canada goose (#13) and red-tailed hawk (#45) are in the top 50 by damage rate. By region, waterfowl are 12.2% of Alaskan reports but under 1% in the Southern and Southwest regions, while damaging 33–62% of the time everywhere.
**Answer:** the most-struck species are small birds that rarely cause damage; deer, geese and vultures are struck far less often but do the damage. Mitigation based on strike counts would target the wrong animals.

### Q4 · The part hit most is rarely the part damaged

![Q4: reports per aircraft part and % of those where the part was damaged](../milestone4/screenshots/chartC1.png)

Wing/rotor, windshield and nose are struck most (41,000–45,000 reports each) but damaged in only 3.7–14.9% of those strikes. Engines (30,130 strikes) are damaged 19.8% of the time and the tail 28.9%. 109,403 reports flag no part.
**Answer:** the frequency–severity split repeats on the aircraft itself: engine and tail strikes are less common but far more damaging.

### Q5 · Higher is rarer, and worse

![Q5: reports and damage rate by phase of flight, and the departure height profile](../milestone4/screenshots/chartC2.png)

Approach has the most reports (91,534; 9.0% damaging). En route strikes are rare (6,457) but damaging 30.3% of the time. On departure the damage rate rises from 9.5% on the ground to 23.8% at 501–1,500 ft. "Not reported" is the largest phase row (141,726) and only 28% coded.
**Answer:** most strikes happen near the ground on approach and landing, but those are the least damaging; strikes higher up are rarer and two to three times as likely to cause damage.

### Q6 · Summer volume, winter damage

![Q6: monthly reports with damage rate, and month × time-of-day heatmap](../milestone4/screenshots/chartC3.png)

Reports peak July–September (46,000–49,000 a month) when the damage rate is lowest (6–8%); the damage rate peaks December–March (16–17%), with December night strikes damaging 24.5% of the time. Filtering Q8 to winter shows waterfowl causing 35% of attributable damaging strikes.
**Answer:** the summer peak in strikes coincides with the lowest damage rates and the winter low with the highest — consistent with a seasonal shift toward larger birds such as waterfowl (consistent with migration, not proof of it).

### Q7 (stretch) · Airport counts measure reporting effort

![Q7: top 40 airports — reports, % damage-coded, damage rate](../milestone4/screenshots/chartD.png)

Denver has the most reports (12,030) but only 43% are damage-coded; coding completeness ranges 26–87% across the top 40 airports, and 48,465 reports have no airport.
**Answer:** raw airport counts mostly reflect how thoroughly an airport reports. A fair hazard ranking needs strikes per flight (FAA ATADS operations); we did not complete that join, so this view stays descriptive.

### Q8 · Damage is spread thin

![Q8: species group × season × phase cells ranked by share of damaging strikes](../milestone4/screenshots/chartE.png)

No single combination exceeds 3% of damaging strikes; the top 15 cells hold 23.4%. Waterfowl on arrival lead in fall, winter and spring, followed by raptors on arrival. 46.3% of damaging strikes lack a species or phase and cannot be attributed. Filtered to waterfowl, 59% of their damaging strikes happen on arrival.
**Answer:** the largest concentrations are waterfowl and raptors on arrival in fall and winter, but damage is spread thinly and nearly half of it cannot be attributed — which limits how specific any mitigation recommendation can be.

### Conclusions and recommendations

**Conclusions.** How often a species is struck tells us almost nothing about how often it damages aircraft (ρ = 0.00). Large birds and mammals, strikes above 500 ft, winter months, and engine and tail hits carry the damage. Raw airport counts mostly measure reporting effort. Missing damage, species and phase codes are the main limit on precision, so every view shows them.

**Recommendations** (also on the poster):

1. Rank wildlife hazards by **damage rate**, not strike count: deer, geese, vultures and hawks before small songbirds.
2. Focus mitigation on **arrivals in fall and winter** and on climb-out above 500 ft.
3. Make **damage level, species and phase** required report fields: 35% of reports lack damage coding and 46% of damaging strikes cannot be attributed.
4. Compare airports by **strikes per flight** (FAA ATADS operations), not raw counts.

## 4. Workload breakdown

| Member | Contributions |
| ---- | -------------------- |
| **Simranjeet Singh** | FAA Access-database reader and data pipeline (`pipeline/`), processed tables and coverage/sensitivity checks; data-access documentation; Milestone 2 Observable Plot sketches; Milestone 4 views for Q1 (annual trend), Q4 (components) and Q5 (phase and height); linked-filter state and data loading (`milestone4/js/app.js`); report sections Definitions, Q1, Q4, Q5 and "What changed since Milestone 3"; final repository README, poster and this write-up. |
| **Astha Vairat** | Milestone 3 D3 views, Observable notebook and write-up; Milestone 4 views for Q2–Q3 (species scatter, slope and region charts), Q6 (season and time of day), Q7 (airports) and Q8 (synthesis); website layout, styling and accessibility (`milestone4/index.html`, `milestone4/css/style.css`); report sections Introduction, Q2–Q3, Q6, Q7, Q8; repository milestone organisation. |
| **Both** | Project question and scope; definitions and denominators; responses to instructor feedback; review and testing of all views at desktop, tablet and phone widths; AI-use statement; review of the final poster and write-up. |

## 5. AI disclosure statement

**Models and users.** Both team members (Simranjeet Singh and Astha Vairat) used **Claude (Anthropic), Claude Opus models**, through the Claude desktop app (including its Cowork and Code modes). No other AI tools or models were used.

| Part of the project | Human-made | AI-generated / AI-aided |
| --- | --- | --- |
| Project question, domain questions, analysis decisions (denominators, damaging-strike definition, missing-data handling, descoping) | Ours | AI used to brainstorm ideas and review the proposal (M1) |
| Data pipeline (`pipeline/`) | Design, field choices and verification ours; we reviewed and tested all code | Claude helped write parts of the code and debug it (M2) |
| Milestone 2 sketches and README | Sketch specifications ours | AI helped draft README sections and debug notebook code |
| D3 views, Milestone 3 and 4 (`milestone3/views.js`, `milestone4/js/*`, `milestone4/index.html`, `css/`) | View designs, encodings and interactions ours; we reviewed, adapted and tested all code | Claude helped write parts of the code and was used for debugging and review (error messages, linked-filter logic, label overlap, responsive layout, accessibility, D3 APIs); we decided what to use, adapted it and tested it |
| Milestone reports and website text | Questions, findings and answers ours; every number checked against `data/processed/` | Claude proofread and suggested clearer wording |
| Screenshots and multi-width testing | Reviewed by us | Claude helped script the screenshot capture and width checks |
| **Final poster** (`final/poster/index.html` / `final/poster*.pdf`) | Charts (captures of our D3 site), findings and numbers are ours; text and recommendations reviewed and edited by us | Poster text (condensed from our report), conclusions/recommendations wording, layout, print-resolution chart capture and CMYK conversion by Claude, using the open-source posterskill template (github.com/ethanweber/posterskill). The poster footer carries a short AI disclosure pointing to this statement and the README |
| **This final write-up** (`final/report.md` / `.pdf`) | Content drawn from our Milestone 4 report; reviewed by us | Compiled and condensed by Claude, including the conclusions/recommendations wording, the links section and a check that every link resolves |
| **Final README updates** (milestone tags, links, this disclosure) | Reviewed by us | Drafted by Claude |

**Purpose and nature of use.** We used AI as an assistant for writing parts of the code (data pipeline and D3 views), debugging, code review, design and accessibility suggestions, proofreading, test/screenshot scripting, and — for the final milestone — for assembling the poster, this summary and README documentation from work we had already done. AI did not choose our questions, make analysis decisions or produce the findings; every figure quoted here is reproducible from `data/processed/` via `pipeline/build.py`.

## 6. Links

| Deliverable | Link |
| -------- | ------------- |
| GitHub repository (code, data, README with run instructions and AI disclosure) | <https://github.com/simranmultani197/struck-vs-damaged> |
| Final visualizations: interactive website (primary interface) | <https://simranmultani197.github.io/struck-vs-damaged/milestone4/> |
| Poster, 36 × 24 in, digital copy (PDF) | <https://github.com/simranmultani197/struck-vs-damaged/blob/main/final/poster.pdf> |
| Poster, print copy (CMYK, 300 DPI) | <https://github.com/simranmultani197/struck-vs-damaged/blob/main/final/poster_print_cmyk_300dpi.pdf> |
| Poster source (interactive layout editor) | <https://github.com/simranmultani197/struck-vs-damaged/tree/main/final/poster> |
| This write-up (source) | <https://github.com/simranmultani197/struck-vs-damaged/blob/main/final/report.md> |
| Full Milestone 4 report | <https://github.com/simranmultani197/struck-vs-damaged/blob/main/milestone4/README.md> |
| Data pipeline code | <https://github.com/simranmultani197/struck-vs-damaged/tree/main/pipeline> (run steps: README, "How to run the data processing pipeline") |
| Visualization code | <https://github.com/simranmultani197/struck-vs-damaged/tree/main/milestone4/js> |
| Data source | FAA National Wildlife Strike Database, <https://wildlife.faa.gov/> (raw file too large for GitHub; processed tables are in `data/processed/`) |
| Earlier milestones | Git tags `milestone-2` (`f18f658`), `milestone-3` (`7f146f4`), `milestone-4` (`cffe9e8`), `final`; Milestone 1 proposal <https://github.com/simranmultani197/struck-vs-damaged/blob/main/milestones/milestone1_proposal.pdf>; Observable notebooks <https://observablehq.com/@simranjeet-singh/strikes-vs-damage> (M2) and <https://observablehq.com/d/459b21075dde1498> (M3) |

### Poster

![Final poster (36 × 24 in): problem and motivation, six key visualizations with their findings, conclusions and recommendations, and the poster's AI disclosure in the footer.](poster_preview.jpg){.poster}
