// Page wiring for the Milestone 4 site: loads the processed tables, draws every view, and keeps one shared
// filter state (species group, season, phase group) so a click in one chart filters the others.
const DATA = "../data/processed/";
const FILES = {annual: "q1_annual.csv", species: "q2q3_species.csv", family: "q2_family.csv", byRegion: "q2_group_by_region.csv",
  components: "q4_components.csv", phase: "q5_phase.csv", phaseHeight: "q5_phase_height.csv", month: "q6_month.csv",
  monthTod: "q6_month_time_of_day.csv", airports: "q7_airports.csv", combos: "q8_combinations.csv"};

const $ = id => document.getElementById(id);
const state = {group: null, season: "All", phase: "All", highlight: []};

Promise.all(Object.entries(FILES).map(([k, f]) => d3.csv(DATA + f, d3.autoType).then(t => [k, t])))
  .then(entries => init(Object.fromEntries(entries)))
  .catch(err => { document.querySelector("main").insertAdjacentHTML("afterbegin",
    `<p style="color:#b00">Could not load the data (${err}). If you opened this file directly, run a local server instead: see milestone4/README.md.</p>`); });

function init(D) {
  const width = el => Math.max(320, el.clientWidth - 28);
  const put = (id, node) => $(id).replaceChildren(node);
  const groups = [...new Set(D.combos.filter(d => d.season !== "—").map(d => d.species_group))].sort();
  $("egroup").innerHTML = `<option value="">All</option>` + groups.map(g => `<option>${g}</option>`).join("");
  const regions = [...new Set(D.byRegion.map(d => d.faa_region))];
  $("aregion").innerHTML = regions.map(r => `<option ${r === "AEA" ? "selected" : ""}>${r}</option>`).join("");

  // ---------------- Q2 highlight picker (suggest-as-you-type + removable tags)
  const names = () => $("alevel").value === "Species"
    ? D.species.filter(d => String(d.rankable) === "True" || d.rankable === true).map(d => d.species_label).sort()
    : D.family.filter(d => d.family_code !== "UNK" && d.n_damage_coded >= 30).map(d => d.family).sort();
  const fillNames = () => { $("anames").innerHTML = names().map(n => `<option value="${n}">`).join(""); };
  const addName = n => {
    const ok = names().find(x => x.toLowerCase() === n.trim().toLowerCase());
    if (ok && !state.highlight.includes(ok)) state.highlight.push(ok);
    $("asearch").value = ""; drawChips(); drawA();
  };
  const drawChips = () => {
    $("achips").replaceChildren(...state.highlight.map(n => {
      const c = document.createElement("span"); c.className = "chip"; c.textContent = n;
      const b = document.createElement("button"); b.type = "button"; b.textContent = "×"; b.setAttribute("aria-label", `Remove ${n}`);
      b.onclick = () => { state.highlight = state.highlight.filter(x => x !== n); drawChips(); drawA(); };
      c.append(b); return c;
    }));
  };
  $("aadd").onclick = () => addName($("asearch").value);
  $("asearch").addEventListener("change", e => addName(e.target.value));
  $("asearch").addEventListener("keydown", e => { if (e.key === "Enter") addName(e.target.value); });
  document.querySelectorAll("button.quick").forEach(b => b.onclick = () => {
    if ($("alevel").value !== "Species") { $("alevel").value = "Species"; fillNames(); state.highlight = []; }
    addName(b.textContent);
  });
  $("alevel").addEventListener("input", () => { state.highlight = []; fillNames(); drawChips(); drawA(); });
  fillNames();

  // ---------------- shared filter state
  const setFilter = patch => { Object.assign(state, patch); syncControls(); drawLinked(); };
  const syncControls = () => {
    $("egroup").value = state.group || ""; $("eseason").value = state.season; $("ephase").value = state.phase;
    const bits = [];
    if (state.group) bits.push(["species group", state.group, () => setFilter({group: null})]);
    if (state.season !== "All") bits.push(["season", state.season, () => setFilter({season: "All"})]);
    if (state.phase !== "All") bits.push(["phase", state.phase, () => setFilter({phase: "All"})]);
    const bar = $("filterbar");
    bar.classList.toggle("on", bits.length > 0);
    bar.replaceChildren();
    if (!bits.length) return;
    const lead = document.createElement("b"); lead.textContent = "Linked filter:"; bar.append(lead);
    for (const [k, v, clear] of bits) {
      const c = document.createElement("span"); c.className = "chip"; c.textContent = `${k} = ${v}`;
      const b = document.createElement("button"); b.type = "button"; b.textContent = "×"; b.setAttribute("aria-label", `Clear ${k}`); b.onclick = clear;
      c.append(b); bar.append(c);
    }
    const all = document.createElement("button"); all.type = "button"; all.textContent = "Clear all";
    all.onclick = () => setFilter({group: null, season: "All", phase: "All"});
    const go = document.createElement("a"); go.href = "#q8"; go.textContent = "→ see Q8";
    bar.append(all, go);
  };
  $("egroup").addEventListener("input", e => setFilter({group: e.target.value || null}));
  $("eseason").addEventListener("input", e => setFilter({season: e.target.value}));
  $("ephase").addEventListener("input", e => setFilter({phase: e.target.value}));

  // ---------------- drawing
  const drawB = () => put("chartB", viewB(D.annual, {width: width($("chartB")), mode: document.querySelector("input[name=bmode]:checked").value}));
  const drawA = () => {
    put("chartA", viewA(D.species, D.family, {width: width($("chartA")), level: $("alevel").value, facet: $("afacet").checked,
      highlight: state.highlight, group: state.group,
      onPick: d => setFilter({group: state.group === d.species_group ? null : d.species_group})}));
    put("chartARegion", viewARegion(D.byRegion, {width: width($("chartARegion")), region: $("aregion").value, group: state.group}));
  };
  const drawC2 = () => put("chartC2", viewC2(D.phase, D.phaseHeight, {width: width($("chartC2")), group: $("c2group").value,
    onPick: g => { if (["Departure", "Arrival", "En route", "Local"].includes(g)) $("c2group").value = g;
      setFilter({phase: state.phase === g ? "All" : g}); }}));
  const drawC3 = () => put("chartC3", viewC3(D.month, D.monthTod, {width: width($("chartC3")), metric: $("c3metric").value, season: state.season,
    onPick: s => setFilter({season: state.season === s ? "All" : s})}));
  const drawE = () => put("chartE", viewE(D.combos, {width: width($("chartE")), season: state.season, phaseGroup: state.phase, group: state.group}));
  const drawLinked = () => { drawA(); drawC2(); drawC3(); drawE(); };
  const drawAll = () => {
    drawB(); drawA();
    put("chartASlope", viewASlope(D.species, {width: width($("chartASlope"))}));
    put("chartC1", viewC1(D.components, {width: width($("chartC1")), sortBy: $("c1sort").value}));
    drawC2(); drawC3();
    put("chartD", viewD(D.airports, {width: width($("chartD")), sortBy: $("dsort").value}));
    drawE();
  };
  document.querySelectorAll("input[name=bmode]").forEach(el => el.addEventListener("input", drawB));
  $("afacet").addEventListener("input", drawA); $("aregion").addEventListener("input", drawA);
  $("c1sort").addEventListener("input", () => put("chartC1", viewC1(D.components, {width: width($("chartC1")), sortBy: $("c1sort").value})));
  $("c2group").addEventListener("input", drawC2); $("c3metric").addEventListener("input", drawC3);
  $("dsort").addEventListener("input", () => put("chartD", viewD(D.airports, {width: width($("chartD")), sortBy: $("dsort").value})));
  let t; window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(drawAll, 200); });
  drawAll(); syncControls();

  // ---------------- text ↔ chart references: hover/focus highlights the chart element a number comes from
  document.querySelectorAll(".ref").forEach(r => {
    r.tabIndex = 0;
    const on = () => document.querySelectorAll(`#${r.dataset.chart} svg ${r.dataset.sel}`).forEach(e => e.classList.add("hl"));
    const off = () => document.querySelectorAll(`#${r.dataset.chart} svg .hl`).forEach(e => e.classList.remove("hl"));
    r.addEventListener("mouseenter", on); r.addEventListener("mouseleave", off);
    r.addEventListener("focus", on); r.addEventListener("blur", off);
    r.addEventListener("click", () => $(r.dataset.chart).scrollIntoView({behavior: "smooth", block: "center"}));
  });
}
