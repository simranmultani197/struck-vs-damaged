// Struck vs. Damaged — Milestone 4 D3 views.
// Every view is a function viewX(data, options) -> <svg>. Options carry the shared filter state and callbacks
// (onPick...) so that a click in one chart can filter another (see app.js). Requires d3 v7 as a global.

// ------------------------------------------------------------------ shared helpers
const SIZE_STYLE = {
  Small: {color: "#4e79a7", symbol: d3.symbolCircle},
  Medium: {color: "#f28e2b", symbol: d3.symbolTriangle},
  Large: {color: "#59a14f", symbol: d3.symbolSquare},
  "Not reported": {color: "#9c9c9c", symbol: d3.symbolDiamond}
};
const C = {damaging: "#d1495b", notDamaging: "#4e79a7", count: "#4e79a7", rate: "#d1495b", coded: "#333", grey: "#9c9c9c"};
const pct = d3.format(".1%");
const pct0 = d3.format(".0%");
const num = d3.format(",");
const si = d3.format("~s");
const uid = (p) => `${p}-${Math.random().toString(36).slice(2, 10)}`;
const UNK_LABEL = d => d.species_label === "Unknown bird" ? "Unknown (size not reported)"
  : d.species_label.replace("Unknown bird - ", "Unknown – ");

function hatch(svg, color = "#999") {
  const id = uid("hatch");
  svg.append("defs").append("pattern").attr("id", id).attr("patternUnits", "userSpaceOnUse")
    .attr("width", 6).attr("height", 6).attr("patternTransform", "rotate(45)")
    .call(p => p.append("rect").attr("width", 6).attr("height", 6).attr("fill", "#f2f2f2"))
    .call(p => p.append("line").attr("y2", 6).attr("stroke", color).attr("stroke-width", 2));
  return `url(#${id})`;
}

// Base SVG: responsive (viewBox + max-width), accessible (role/aria-label), readable on narrow screens.
function base(width, height, label) {
  return d3.create("svg").attr("viewBox", [0, 0, width, height]).attr("width", width)
    .attr("role", "img").attr("aria-label", label)
    .attr("style", "max-width:100%;height:auto;font:12px system-ui,-apple-system,Segoe UI,sans-serif;background:white;overflow:visible");
}
function heading(svg, t, sub) {
  svg.append("text").attr("y", 18).attr("font-weight", 700).attr("font-size", 15).text(t);
  if (sub) svg.append("text").attr("y", 37).attr("font-size", 12).attr("fill", "#555").text(sub);
}
function tip(sel, f) { sel.append("title").text(f); }
const rateTip = d => `${num(d.n_reports)} reports · ${num(d.n_damage_coded)} damage-coded (${pct0(d.pct_damage_coded)})\n` +
  `Damaging strikes: ${pct(d.damage_rate)} of damage-coded reports (${num(d.n_damaging)} of ${num(d.n_damage_coded)}; 95% CI ${pct(d.ci95_lo)}–${pct(d.ci95_hi)})`;
const W = w => Math.max(w, 820);   // draw at a readable size; the SVG scales down on narrow screens

// ------------------------------------------------------------------ View B · Q1
function viewB(annual, {width = 900, mode = "count"} = {}) {
  width = W(width);
  const data = annual.map(d => ({...d, partial: String(d.partial_year) === "True" || d.partial_year === true}));
  const H = 580, m = {l: 64, r: 24}, top = {t: 60, h: 310}, bot = {t: 430, h: 110};
  const svg = base(width, H, "Q1: stacked bars of wildlife strike reports per year 1990 to 2026 by damage status, and a line of the damage rate per year");
  const fill = {damaging: C.damaging, not_damaging: C.notDamaging, not_coded: hatch(svg)};
  const keys = ["damaging", "not_damaging", "not_coded"];
  const val = (d, k) => ({damaging: d.n_status_damaging, not_damaging: d.n_status_not_damaging, not_coded: d.n_status_not_coded})[k];
  const series = d3.stack().keys(keys).value((d, k) => mode === "share" ? val(d, k) / d.n_reports : val(d, k))(data);
  const x = d3.scaleBand(data.map(d => d.year), [m.l, width - m.r]).padding(0.15);
  const y = d3.scaleLinear([0, mode === "share" ? 1 : d3.max(data, d => d.n_reports) * 1.1], [top.t + top.h, top.t]);
  svg.append("text").attr("y", 18).attr("font-weight", 700).attr("font-size", 13.5).text("① Reports per year, by damage status");
  svg.append("g").attr("class", "ref-bars").selectAll("g").data(series).join("g").attr("fill", s => fill[s.key])
    .attr("class", s => `ref-${s.key}`)
    .selectAll("rect").data(s => s).join("rect")
    .attr("x", d => x(d.data.year)).attr("width", x.bandwidth())
    .attr("y", d => y(d[1])).attr("height", d => y(d[0]) - y(d[1]))
    .attr("stroke", d => d.data.partial ? "#000" : null).attr("stroke-dasharray", "3,2");
  svg.append("g").attr("transform", `translate(${m.l},0)`)
    .call(d3.axisLeft(y).ticks(5).tickFormat(mode === "share" ? pct0 : si)).call(g => g.select(".domain").remove());
  svg.append("text").attr("x", 14).attr("y", top.t + top.h / 2).attr("transform", `rotate(-90,14,${top.t + top.h / 2})`)
    .attr("text-anchor", "middle").text(mode === "share" ? "Share of reports" : "Reports per year");
  if (mode === "count") {
    for (const [yr, t, dx] of [[2009, "2009: US Airways 1549; database opened to the public", 0], [2020, "2020: COVID traffic drop", -20]]) {
      const d = data.find(e => e.year === yr);
      const cx = x(yr) + x.bandwidth() / 2, cy = y(d.n_reports);
      svg.append("line").attr("x1", cx).attr("x2", cx).attr("y1", cy - 4).attr("y2", cy - 34).attr("stroke", "#777");
      svg.append("text").attr("x", cx + dx).attr("y", cy - 38).attr("text-anchor", "middle").attr("font-size", 11).text(t);
    }
    const p = data.find(d => d.partial);
    svg.append("text").attr("transform", `translate(${x(p.year) + x.bandwidth() / 2 + 4},${y(p.n_reports) - 6}) rotate(-90)`)
      .attr("font-size", 11).text("2026 partial");
  }
  const lg = svg.append("g").attr("transform", `translate(${m.l + 8},${top.t + 4})`);
  [["Damaging: FAA damage level M, M?, S or D", fill.damaging], ["Not damaging: FAA level N", fill.not_damaging],
   ["Damage not coded (field blank)", fill.not_coded]].forEach(([t, f], i) => {
    lg.append("rect").attr("y", i * 17).attr("width", 12).attr("height", 12).attr("fill", f).attr("stroke", "#999");
    lg.append("text").attr("x", 18).attr("y", i * 17 + 10).text(t);
  });
  // bottom: damage rates
  const yr = d3.scaleLinear([0, 0.25], [bot.t + bot.h, bot.t]);
  const full = data.filter(d => !d.partial);
  const xc = d => x(d.year) + x.bandwidth() / 2;
  svg.append("text").attr("y", bot.t - 22).attr("font-weight", 700).attr("font-size", 13.5).text("② Damage rate per year");
  const gr = svg.append("g").attr("class", "ref-rate");
  gr.append("path").datum(full).attr("fill", C.rate).attr("opacity", 0.18)
    .attr("d", d3.area().x(xc).y0(d => yr(d.ci95_lo)).y1(d => yr(d.ci95_hi)));
  gr.append("path").datum(full).attr("fill", "none").attr("stroke", C.rate).attr("stroke-width", 2.2)
    .attr("d", d3.line().x(xc).y(d => yr(d.damage_rate)));
  svg.append("path").attr("class", "ref-faa").datum(full).attr("fill", "none").attr("stroke", "#555").attr("stroke-dasharray", "5,4")
    .attr("d", d3.line().x(xc).y(d => yr(d.damage_rate_all_reports)));
  for (const d of [full[0], full[full.length - 1]]) {
    svg.append("text").attr("x", xc(d)).attr("y", yr(d.damage_rate) - 8).attr("text-anchor", "middle").attr("font-size", 11)
      .attr("font-weight", 600).attr("fill", C.rate).text(pct(d.damage_rate));
  }
  const p = data.find(d => d.partial);
  svg.append("circle").attr("cx", xc(p)).attr("cy", yr(p.damage_rate)).attr("r", 4).attr("fill", "white").attr("stroke", C.rate);
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(yr).ticks(4).tickFormat(pct0))
    .call(g => g.select(".domain").remove());
  svg.append("g").attr("transform", `translate(0,${bot.t + bot.h})`)
    .call(d3.axisBottom(x).tickValues(x.domain().filter(y => y % 5 === 0)));
  svg.append("text").attr("x", 14).attr("y", bot.t + bot.h / 2).attr("transform", `rotate(-90,14,${bot.t + bot.h / 2})`)
    .attr("text-anchor", "middle").text("Damage rate");
  const l2 = svg.append("g").attr("transform", `translate(${width - 360},${bot.t - 26})`);
  l2.append("line").attr("x2", 22).attr("stroke", C.rate).attr("stroke-width", 2.2);
  l2.append("text").attr("x", 28).attr("y", 4).text("damaging ÷ damage-coded, with 95% CI");
  l2.append("line").attr("y1", 16).attr("y2", 16).attr("x2", 22).attr("stroke", "#555").attr("stroke-dasharray", "5,4");
  l2.append("text").attr("x", 28).attr("y", 20).text("damaging ÷ all reports (FAA report convention)");
  svg.append("g").selectAll("rect").data(data).join("rect")
    .attr("x", d => x(d.year)).attr("width", x.bandwidth()).attr("y", top.t).attr("height", bot.t + bot.h - top.t)
    .attr("fill", "transparent")
    .on("mouseenter", function () { d3.select(this).attr("fill", "rgba(0,0,0,0.06)"); })
    .on("mouseleave", function () { d3.select(this).attr("fill", "transparent"); })
    .call(tip, d => `${d.year}${d.partial ? " (partial year)" : ""}\n${num(d.n_reports)} reports\n` +
      `${num(d.n_status_damaging)} damaging · ${num(d.n_status_not_damaging)} not damaging · ${num(d.n_status_not_coded)} not coded\n` +
      `damage rate ${pct(d.damage_rate)} (95% CI ${pct(d.ci95_lo)}–${pct(d.ci95_hi)}) · FAA convention ${pct(d.damage_rate_all_reports)}`);
  return svg.node();
}

// ------------------------------------------------------------------ View A · Q2–Q3
// highlight: array of species/family names to emphasise; group: species group selected in the shared filter.
function viewA(species, family, {width = 900, level = "Species", facet = false, highlight = [], group = null, onPick = null} = {}) {
  width = W(width);
  const isSp = level === "Species";
  const pts = isSp ? species.filter(d => String(d.rankable) === "True" || d.rankable === true)
                   : family.filter(d => d.family_code !== "UNK" && d.n_damage_coded >= 30);
  const unk = isSp ? species.filter(d => d.id_level === "Unknown") : [];
  const sizeOf = d => isSp ? (SIZE_STYLE[d.modal_size] ? d.modal_size : "Not reported") : "Not reported";
  const name = d => isSp ? d.species_label : d.family;
  const hl = new Set(highlight);
  const isOn = d => (hl.size ? hl.has(name(d)) : true) && (!group || d.species_group === group);
  const panels = facet && isSp ? ["Small", "Medium", "Large"] : ["All"];
  const gap = 24, m = {l: 60, r: 18, t: 84, b: 48}, H = facet && isSp ? 440 : 540;
  const pw = (width - m.l - m.r - gap * (panels.length - 1)) / panels.length;
  const svg = base(width, H, "Q2–Q3: scatterplot of species, reports on a log x-axis against damage rate on the y-axis");
  heading(svg, `What gets hit most is not what does damage (${level.toLowerCase()} level)`,
    `${pts.length} ${isSp ? "species" : "families"} with ≥30 damage-coded reports · each mark = one ${isSp ? "species" : "family"} · ` +
    `click a mark to filter the other charts by its species group`);
  const x = d3.scaleLog([25, 250000], [0, pw]).clamp(true);
  const y = d3.scaleLinear([0, 1], [H - m.b, m.t]);
  const xmed = d3.median(pts, d => d.n_reports), ymed = d3.median(pts, d => d.damage_rate);
  const lg = svg.append("g").attr("transform", `translate(${m.l},58)`);
  if (isSp) {
    lg.append("text").attr("y", 4).attr("fill", "#555").text("Size most often reported:");
    ["Small", "Medium", "Large"].forEach((s, i) => {
      lg.append("path").attr("transform", `translate(${160 + i * 82},0)`).attr("d", d3.symbol(SIZE_STYLE[s].symbol, 60)()).attr("fill", SIZE_STYLE[s].color);
      lg.append("text").attr("x", 170 + i * 82).attr("y", 4).text(s);
    });
    lg.append("circle").attr("cx", 420).attr("r", 6).attr("fill", "none").attr("stroke", "#000");
    lg.append("text").attr("x", 430).attr("y", 4).text("Unknown bird (reference only, not ranked)");
  }
  panels.forEach((panel, i) => {
    const g = svg.append("g").attr("transform", `translate(${m.l + i * (pw + gap)},0)`);
    const inP = d => panel === "All" || sizeOf(d) === panel;
    if (panel !== "All") g.append("text").attr("x", pw / 2).attr("y", m.t - 8).attr("text-anchor", "middle")
      .attr("font-weight", 700).attr("fill", SIZE_STYLE[panel].color).text(`${panel} birds`);
    g.append("g").attr("transform", `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(5, "~s"));
    g.append("g").call(d3.axisLeft(y).ticks(5).tickFormat(pct0)).call(a => i > 0 && a.selectAll("text").remove());
    g.append("line").attr("x1", x(xmed)).attr("x2", x(xmed)).attr("y1", m.t).attr("y2", H - m.b).attr("stroke", "#bbb").attr("stroke-dasharray", "2,3");
    g.append("line").attr("x1", 0).attr("x2", pw).attr("y1", y(ymed)).attr("y2", y(ymed)).attr("stroke", "#bbb").attr("stroke-dasharray", "2,3");
    g.append("text").attr("x", 4).attr("y", m.t + 12).attr("fill", "#777").attr("font-style", "italic").text("rare but damaging");
    g.append("text").attr("x", pw - 4).attr("y", y(0.2)).attr("text-anchor", "end").attr("fill", "#777").attr("font-style", "italic").text("common, rarely damaging ↓");
    g.append("g").selectAll("circle").data(pts.filter(d => !inP(d))).join("circle")
      .attr("cx", d => x(d.n_reports)).attr("cy", d => y(d.damage_rate)).attr("r", 2).attr("fill", "#ddd");
    const P = pts.filter(inP).sort((a, b) => isOn(a) - isOn(b));
    const color = d => isSp ? SIZE_STYLE[sizeOf(d)].color : "#5b8fa8";
    const dots = g.append("g").selectAll("g").data(P).join("g")
      .attr("transform", d => `translate(${x(d.n_reports)},${y(d.damage_rate)})`)
      .attr("opacity", d => isOn(d) ? 1 : 0.13).style("cursor", onPick ? "pointer" : null)
      .on("click", (e, d) => onPick && onPick(d));
    dots.append("line").attr("y1", d => y(d.ci95_lo) - y(d.damage_rate)).attr("y2", d => y(d.ci95_hi) - y(d.damage_rate))
      .attr("stroke", color).attr("opacity", 0.35);
    dots.append("path").attr("d", d => d3.symbol(SIZE_STYLE[sizeOf(d)].symbol, 44)()).attr("fill", color)
      .attr("stroke", d => hl.has(name(d)) ? "#000" : "white").attr("stroke-width", d => hl.has(name(d)) ? 1.6 : 0.6);
    dots.call(tip, d => `${name(d)}${isSp ? ` (${d.family}; most-reported size ${d.modal_size})` : ""}\n` +
      `species group: ${d.species_group}\n` + rateTip(d) +
      (isSp ? `\nfrequency rank #${d.frequency_rank} · damage-rate rank #${d.damage_rate_rank} of 236` : "") +
      (onPick ? "\n(click to filter the other charts by this species group)" : ""));
    const anchors = isSp ? ["White-tailed deer", "Canada goose", "Black vulture", "Turkey vulture", "Red-tailed hawk",
      "Mourning dove", "Barn swallow", "Killdeer", "Snow goose", "Rock pigeon"] : [];
    const lab = hl.size ? P.filter(d => hl.has(name(d)))
      : P.filter(d => isOn(d) && (isSp ? anchors.includes(name(d)) : ((d.damage_rate > 0.45 && d.n_reports > 1000) || d.n_reports > 20000)));
    g.append("g").selectAll("text").data(lab.slice(0, 20)).join("text")
      .attr("x", d => x(d.n_reports) + 7).attr("y", d => y(d.damage_rate) - 5).attr("font-size", 11)
      .attr("paint-order", "stroke").attr("stroke", "white").attr("stroke-width", 3).text(name);
    const U = unk.filter(d => panel === "All" || d.modal_size === panel);
    g.append("g").selectAll("g").data(U).join("g").attr("transform", d => `translate(${x(d.n_reports)},${y(d.damage_rate)})`)
      .call(s => s.append("circle").attr("r", 6).attr("fill", "white").attr("stroke", "#000"))
      .call(s => s.append("text").attr("font-size", 10).attr("font-style", "italic")
        .attr("x", d => /small|size not|bat/.test(UNK_LABEL(d)) ? 9 : -9).attr("y", d => /size not/.test(UNK_LABEL(d)) ? -7 : /small/.test(UNK_LABEL(d)) ? 11 : -8)
        .attr("text-anchor", d => /small|size not|bat/.test(UNK_LABEL(d)) ? "start" : "end").text(UNK_LABEL))
      .call(tip, d => `${d.species_label} (not ranked)\n` + rateTip(d));
    g.append("text").attr("x", pw / 2).attr("y", H - 10).attr("text-anchor", "middle").text("Total reported strikes, 1990–2026 (log scale)");
  });
  svg.append("text").attr("x", 14).attr("y", (m.t + H - m.b) / 2).attr("text-anchor", "middle")
    .attr("transform", `rotate(-90,14,${(m.t + H - m.b) / 2})`).text("Damaging strikes (% of damage-coded reports)");
  return svg.node();
}

function viewASlope(species, {width = 600} = {}) {
  width = Math.max(width, 600);
  const top = species.filter(d => String(d.rankable) === "True" || d.rankable === true)
    .sort((a, b) => a.frequency_rank - b.frequency_rank).slice(0, 15);
  const H = 480, m = {t: 74, b: 26}, xL = 165, xR = width - 185;
  const svg = base(width, H, "Slope chart: the 15 most-struck species, rank by frequency versus rank by damage rate");
  heading(svg, "Re-ranking the 15 most-struck species", "left: rank by number of reports · right: rank by damage rate (of 236)");
  const yL = d3.scaleLinear([1, 15], [m.t, H - m.b]);
  const yR = d3.scaleLinear([1, 236], [m.t, H - m.b]);
  const ry = new Map(); let last = -Infinity;
  top.slice().sort((a, b) => a.damage_rate_rank - b.damage_rate_rank).forEach(d => {
    const v = Math.max(yR(d.damage_rate_rank), last + 13); ry.set(d, v); last = v; });
  const g = svg.append("g").selectAll("g").data(top).join("g")
    .call(tip, d => `${d.species_label}: #${d.frequency_rank} by reports, #${d.damage_rate_rank} by damage rate (${pct(d.damage_rate)})`);
  g.append("line").attr("x1", xL).attr("x2", xR).attr("y1", d => yL(d.frequency_rank)).attr("y2", d => yR(d.damage_rate_rank))
    .attr("stroke", d => (SIZE_STYLE[d.modal_size] || SIZE_STYLE["Not reported"]).color).attr("stroke-width", 1.8);
  g.append("text").attr("x", xL - 6).attr("y", d => yL(d.frequency_rank) + 4).attr("text-anchor", "end").text(d => `#${d.frequency_rank} ${d.species_label}`);
  g.append("text").attr("x", xR + 6).attr("y", d => ry.get(d) + 4).attr("font-size", 11).text(d => `#${d.damage_rate_rank} ${d.species_label}`);
  g.on("mouseenter", function () { d3.select(this).select("line").attr("stroke-width", 4); })
   .on("mouseleave", function () { d3.select(this).select("line").attr("stroke-width", 1.8); });
  svg.append("text").attr("x", xL).attr("y", m.t - 16).attr("text-anchor", "middle").attr("font-weight", 700).text("by reports");
  svg.append("text").attr("x", xR).attr("y", m.t - 16).attr("text-anchor", "middle").attr("font-weight", 700).text("by damage rate");
  return svg.node();
}

function viewARegion(byRegion, {width = 900, region = "AEA", group = null} = {}) {
  width = W(width);
  const rows = byRegion.filter(d => d.faa_region === region).sort((a, b) => b.share_within_region - a.share_within_region);
  const H = 76 + rows.length * 23 + 48, m = {l: 190, t: 76}, mid = m.l + (width - m.l) * 0.55;
  const svg = base(width, H, `Species-group mix in FAA region ${region}`);
  heading(svg, `Species-group mix in FAA region ${region}`,
    `${num(rows[0] ? rows[0].region_reports : 0)} reports in this region · bar = share of the region's reports · dot = damage rate (95% CI)`);
  const y = d3.scaleBand(rows.map(d => d.species_group), [m.t, H - 48]).padding(0.2);
  const x = d3.scaleLinear([0, d3.max(rows, d => d.share_within_region) || 1], [m.l, mid - 130]);
  const xr = d3.scaleLinear([0, 1], [mid, width - 20]);
  const unkFill = hatch(svg);
  const on = d => !group || d.species_group === group;
  svg.append("g").selectAll("rect").data(rows).join("rect").attr("x", m.l).attr("y", d => y(d.species_group))
    .attr("height", y.bandwidth()).attr("width", d => x(d.share_within_region) - m.l).attr("opacity", d => on(d) ? 1 : 0.3)
    .attr("fill", d => d.species_group === "Unknown bird" ? unkFill : C.count).call(tip, d => `${d.species_group}\n` + rateTip(d));
  svg.append("g").selectAll("text").data(rows).join("text").attr("x", d => x(d.share_within_region) + 4)
    .attr("y", d => y(d.species_group) + y.bandwidth() / 2 + 4).attr("font-size", 11).text(d => `${pct(d.share_within_region)} (${num(d.n_reports)})`);
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickSize(0)).call(g => g.select(".domain").remove());
  svg.append("g").attr("transform", `translate(0,${H - 48})`).call(d3.axisBottom(x).ticks(4).tickFormat(pct0));
  const r = svg.append("g").selectAll("g").data(rows.filter(d => d.n_damage_coded >= 30)).join("g").attr("opacity", d => on(d) ? 1 : 0.3);
  const cy = d => y(d.species_group) + y.bandwidth() / 2;
  r.append("line").attr("x1", d => xr(d.ci95_lo)).attr("x2", d => xr(d.ci95_hi)).attr("y1", cy).attr("y2", cy).attr("stroke", C.rate);
  r.append("circle").attr("cx", d => xr(d.damage_rate)).attr("cy", cy).attr("r", 4.5).attr("fill", C.rate);
  svg.append("g").attr("transform", `translate(0,${H - 48})`).call(d3.axisBottom(xr).ticks(5).tickFormat(pct0));
  svg.append("text").attr("x", (m.l + mid - 130) / 2).attr("y", H - 12).attr("text-anchor", "middle").text("Share of region's reports");
  svg.append("text").attr("x", (mid + width) / 2).attr("y", H - 12).attr("text-anchor", "middle").text("Damage rate (groups with ≥30 coded reports)");
  return svg.node();
}

// ------------------------------------------------------------------ View C1 · Q4
function viewC1(components, {width = 900, sortBy = "n_struck"} = {}) {
  width = W(width);
  const rows = components.filter(d => d.component !== "No component flagged").sort((a, b) => d3.descending(a[sortBy], b[sortBy]));
  const none = components.find(d => d.component === "No component flagged");
  const H = 96 + rows.length * 30 + 56, m = {l: 120, t: 96}, mid = m.l + (width - m.l) * 0.5;
  const svg = base(width, H, "Q4: aircraft components, reports where struck and percentage damaged when struck");
  heading(svg, "Where on the aircraft strikes do damage",
    `Parts overlap: one report can flag several parts, so bars do not add up to all reports. ${none ? num(none.n_struck) + " reports flag no part." : ""}`);
  svg.append("text").attr("x", m.l).attr("y", m.t - 30).attr("font-weight", 700).text("① Reports where the part was struck");
  svg.append("text").attr("x", mid).attr("y", m.t - 30).attr("font-weight", 700).text("② % of those where the FAA report flags the part as damaged");
  const y = d3.scaleBand(rows.map(d => d.component), [m.t, H - 56]).padding(0.25);
  const x = d3.scaleLinear([0, d3.max(rows, d => d.n_struck)], [m.l, mid - 70]);
  const xr = d3.scaleLinear([0, 0.8], [mid, width - 30]);
  svg.append("g").selectAll("rect").data(rows).join("rect").attr("x", m.l).attr("y", d => y(d.component))
    .attr("height", y.bandwidth()).attr("width", d => x(d.n_struck) - m.l).attr("fill", C.count)
    .call(tip, d => `${d.component}: struck in ${num(d.n_struck)} reports; part flagged damaged in ${num(d.n_component_damaged)} (${pct(d.component_damage_rate)})\n` +
      `whole-aircraft damage rate when this part was struck: ${pct(d.aircraft_damage_rate_when_struck)}`);
  svg.append("g").selectAll("text").data(rows).join("text").attr("x", d => x(d.n_struck) + 4)
    .attr("y", d => y(d.component) + y.bandwidth() / 2 + 4).attr("font-size", 11).text(d => num(d.n_struck));
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickSize(0)).call(g => g.select(".domain").remove());
  const g = svg.append("g").selectAll("g").data(rows).join("g");
  const cy = d => y(d.component) + y.bandwidth() / 2;
  g.append("line").attr("x1", d => xr(d.ci95_lo)).attr("x2", d => xr(d.ci95_hi)).attr("y1", cy).attr("y2", cy).attr("stroke", C.rate);
  g.append("path").attr("transform", d => `translate(${xr(d.component_damage_rate)},${cy(d)})`).attr("d", d3.symbol(d3.symbolDiamond, 54)()).attr("fill", C.rate);
  g.append("text").attr("x", d => xr(d.component_damage_rate) + 9).attr("y", d => cy(d) - 6).attr("font-size", 11).text(d => pct(d.component_damage_rate));
  svg.append("g").attr("transform", `translate(0,${H - 56})`).call(d3.axisBottom(xr).ticks(4).tickFormat(pct0));
  svg.append("g").attr("transform", `translate(0,${H - 56})`).call(d3.axisBottom(x).ticks(4, "~s"));
  svg.append("text").attr("x", (m.l + mid - 70) / 2).attr("y", H - 18).attr("text-anchor", "middle").text("Reports");
  svg.append("text").attr("x", (mid + width) / 2).attr("y", H - 18).attr("text-anchor", "middle").text("% damaged when struck (95% CI)");
  return svg.node();
}

// ------------------------------------------------------------------ View C2 · Q5
const BANDS = ["0 ft (on ground)", "1–500 ft", "501–1,500 ft", "1,501–3,500 ft", ">3,500 ft"];
function viewC2(phase, phaseHeight, {width = 900, group = "Departure", onPick = null} = {}) {
  width = W(width);
  const H = 700, m = {l: 130, t: 66};
  const svg = base(width, H, "Q5: reports and damage rate by phase of flight, and by height band for one phase group");
  heading(svg, "Fewer strikes up high, but more of them do damage",
    "Bars = reports · dot = damage rate (95% CI) · click a phase to filter the synthesis chart (Q8) by its phase group");
  const nrFill = hatch(svg);
  const mid = m.l + (width - m.l) * 0.5;
  const xr = d3.scaleLinear([0, 0.4], [mid, width - 30]);
  const panel = (rows, y, key, x, axisY, pick) => {
    const isNR = d => d[key] === "Not reported";
    const sel = d => key === "phase" && d.phase_group === group;
    svg.append("g").selectAll("rect").data(rows).join("rect").attr("x", m.l).attr("y", d => y(d[key])).attr("height", y.bandwidth())
      .attr("width", d => x(d.n_reports) - m.l).attr("fill", d => isNR(d) ? nrFill : C.count)
      .attr("stroke", d => sel(d) ? "#000" : isNR(d) ? "#999" : null).attr("stroke-width", d => sel(d) ? 1.5 : 1)
      .attr("stroke-dasharray", d => isNR(d) ? "3,2" : null)
      .style("cursor", pick ? "pointer" : null).on("click", (e, d) => pick && !isNR(d) && pick(d))
      .call(tip, d => `${d[key]} (${d.phase_group})\n` + rateTip(d) + (pick && !isNR(d) ? "\n(click to filter Q8 by this phase group)" : ""));
    svg.append("g").selectAll("text").data(rows).join("text").attr("x", d => x(d.n_reports) + 4)
      .attr("y", d => y(d[key]) + y.bandwidth() / 2 + 4).attr("font-size", 11)
      .text(d => `${num(d.n_reports)}${isNR(d) ? ` (only ${pct0(d.pct_damage_coded)} damage-coded)` : ""}`);
    svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickSize(0)).call(g => g.select(".domain").remove());
    svg.append("g").attr("transform", `translate(0,${axisY})`).call(d3.axisBottom(x).ticks(4, "~s"));        // count axis (M3 feedback)
    svg.append("g").attr("transform", `translate(0,${axisY})`).call(d3.axisBottom(xr).ticks(4).tickFormat(pct0));
    const g = svg.append("g").selectAll("g").data(rows.filter(d => d.n_damage_coded >= 30)).join("g");
    const cy = d => y(d[key]) + y.bandwidth() / 2;
    g.append("line").attr("x1", d => xr(Math.min(d.ci95_lo, 0.4))).attr("x2", d => xr(Math.min(d.ci95_hi, 0.4))).attr("y1", cy).attr("y2", cy).attr("stroke", C.rate);
    g.append("circle").attr("cx", d => xr(Math.min(d.damage_rate, 0.4))).attr("cy", cy).attr("r", 4.5).attr("fill", C.rate);
    g.append("text").attr("x", d => xr(Math.min(d.damage_rate, 0.4)) + 8).attr("y", d => cy(d) - 5).attr("font-size", 11).text(d => pct(d.damage_rate));
  };
  const ph = phase.slice().sort((a, b) => (a.phase === "Not reported") - (b.phase === "Not reported") || b.n_reports - a.n_reports);
  svg.append("text").attr("x", m.l).attr("y", m.t + 6).attr("font-weight", 700).text("① Every phase of flight");
  const y1 = d3.scaleBand(ph.map(d => d.phase), [m.t + 16, 336]).padding(0.2);
  panel(ph, y1, "phase", d3.scaleLinear([0, d3.max(ph, d => d.n_reports)], [m.l, mid - 200]), 340, onPick ? d => onPick(d.phase_group) : null);
  const rows = BANDS.map(b => phaseHeight.find(d => d.phase_group === group && d.height_band === b)).filter(Boolean).reverse();
  const nr = phaseHeight.find(d => d.phase_group === group && d.height_band === "Not reported");
  const all = nr ? [...rows, nr] : rows;
  svg.append("text").attr("x", m.l).attr("y", 398).attr("font-weight", 700).text(`② ${group}: height above ground (ground at the bottom)`);
  const y2 = d3.scaleBand(all.map(d => d.height_band), [410, H - 70]).padding(0.2);
  panel(all, y2, "height_band", d3.scaleLinear([0, d3.max(all, d => d.n_reports)], [m.l, mid - 200]), H - 66, null);
  if (y2("1–500 ft") !== undefined && y2("501–1,500 ft") !== undefined) {
    const y500 = (y2("1–500 ft") + y2("501–1,500 ft") + y2.bandwidth()) / 2;
    svg.append("line").attr("x1", m.l - 10).attr("x2", width - 20).attr("y1", y500).attr("y2", y500).attr("stroke", "#000").attr("stroke-dasharray", "4,3");
    svg.append("text").attr("x", width - 20).attr("y", y500 - 4).attr("text-anchor", "end").attr("font-size", 11)
      .text("500 ft · FAA: strikes above 500 ft are more often damaging");
  }
  svg.append("text").attr("x", (m.l + mid - 200) / 2).attr("y", H - 30).attr("text-anchor", "middle").text("Reports");
  svg.append("text").attr("x", (mid + width) / 2).attr("y", H - 30).attr("text-anchor", "middle").text("Damage rate (rows with ≥30 coded reports)");
  return svg.node();
}

// ------------------------------------------------------------------ View C3 · Q6
function viewC3(month, monthTod, {width = 900, metric = "damage_rate", season = "All", onPick = null} = {}) {
  width = W(width);
  const H = 640, m = {l: 92, r: 20, t: 62};
  const svg = base(width, H, "Q6: reports and damage rate by month, and a month by time-of-day heatmap");
  const M = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  heading(svg, "Strikes peak in summer; damage peaks in winter",
    "All years pooled · shaded = spring (Mar–May) and fall (Aug–Nov) migration · click a month to filter Q8 by its season");
  const x = d3.scaleBand(d3.range(1, 13), [m.l, width - m.r]).padding(0.12);
  const yb = d3.scaleLinear([0, d3.max(month, d => d.n_reports) * 1.12], [236, m.t + 22]);
  const yl = d3.scaleLinear([0, 0.2], [340, 262]);
  for (const [a, b, t] of [[3, 5, "spring migration"], [8, 11, "fall migration"]]) {
    svg.append("rect").attr("x", x(a) - 3).attr("width", x(b) + x.bandwidth() - x(a) + 6).attr("y", m.t + 6).attr("height", 284).attr("fill", "#f1f1f1");
    svg.append("text").attr("x", (x(a) + x(b) + x.bandwidth()) / 2).attr("y", m.t + 20).attr("text-anchor", "middle").attr("fill", "#666").text(t);
  }
  const selM = d => season !== "All" && d.season === season;
  svg.append("g").attr("class", "ref-monthbars").selectAll("rect").data(month).join("rect").attr("x", d => x(d.INCIDENT_MONTH)).attr("width", x.bandwidth())
    .attr("y", d => yb(d.n_reports)).attr("height", d => yb(0) - yb(d.n_reports)).attr("fill", C.count)
    .attr("stroke", d => selM(d) ? "#000" : null).attr("stroke-width", 1.5)
    .style("cursor", onPick ? "pointer" : null).on("click", (e, d) => onPick && onPick(d.season))
    .call(tip, d => `${M[d.INCIDENT_MONTH - 1]} (${d.season}; ${d.migration_window})\n` + rateTip(d) + (onPick ? "\n(click to filter Q8 by this season)" : ""));
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(yb).ticks(4, "~s")).call(g => g.select(".domain").remove());
  svg.append("text").attr("x", m.l - 54).attr("y", 160).attr("transform", `rotate(-90,${m.l - 54},160)`).attr("text-anchor", "middle").text("① Reports");
  const cx = d => x(d.INCIDENT_MONTH) + x.bandwidth() / 2;
  const gl = svg.append("g").attr("class", "ref-monthrate");
  gl.append("path").datum(month).attr("fill", C.rate).attr("opacity", 0.18).attr("d", d3.area().x(cx).y0(d => yl(d.ci95_lo)).y1(d => yl(d.ci95_hi)));
  gl.append("path").datum(month).attr("fill", "none").attr("stroke", C.rate).attr("stroke-width", 2.2).attr("d", d3.line().x(cx).y(d => yl(d.damage_rate)));
  gl.append("g").selectAll("circle").data(month).join("circle").attr("cx", cx).attr("cy", d => yl(d.damage_rate)).attr("r", 3).attr("fill", C.rate);
  gl.append("g").selectAll("text").data(month).join("text").attr("x", cx).attr("y", d => yl(d.damage_rate) - 8)
    .attr("text-anchor", "middle").attr("font-size", 10.5).text(d => pct0(d.damage_rate));
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(yl).ticks(3).tickFormat(pct0)).call(g => g.select(".domain").remove());
  svg.append("text").attr("x", m.l - 54).attr("y", 301).attr("transform", `rotate(-90,${m.l - 54},301)`).attr("text-anchor", "middle").text("② Damage rate");
  // ③ heatmap: cell colour + big number = the selected metric; small number = the other one (M2/M3 feedback)
  const tods = ["Dawn", "Day", "Dusk", "Night", "Not reported"];
  svg.append("text").attr("x", m.l).attr("y", 382).attr("font-weight", 700)
    .text(metric === "damage_rate" ? "③ Damage rate by light condition (large = damage rate, small = reports)" : "③ Reports by light condition (large = reports, small = damage rate)");
  const yh = d3.scaleBand(tods, [392, H - 34]).padding(0.06);
  const color = metric === "damage_rate" ? d3.scaleSequential([0, 0.25], d3.interpolateOrRd)
                                         : d3.scaleSequentialLog([100, d3.max(monthTod, d => d.n_reports)], d3.interpolateBlues);
  const cell = svg.append("g").attr("class", "ref-heat").selectAll("g").data(monthTod).join("g")
    .attr("transform", d => `translate(${x(d.INCIDENT_MONTH)},${yh(d.time_of_day)})`)
    .call(tip, d => `${M[d.INCIDENT_MONTH - 1]} · ${d.time_of_day}\n` + rateTip(d));
  const small = d => d.n_damage_coded < 30;
  cell.append("rect").attr("width", x.bandwidth()).attr("height", yh.bandwidth())
    .attr("fill", d => metric === "damage_rate" && small(d) ? "#e6e6e6" : color(metric === "damage_rate" ? d.damage_rate : d.n_reports))
    .attr("stroke", d => d.time_of_day === "Not reported" ? "#888" : "white").attr("stroke-dasharray", d => d.time_of_day === "Not reported" ? "3,2" : null);
  const dark = d => metric === "damage_rate" ? d.damage_rate > 0.17 : d.n_reports > 8000;
  cell.append("text").attr("x", x.bandwidth() / 2).attr("y", yh.bandwidth() / 2 + 1).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", 600)
    .attr("fill", d => dark(d) ? "white" : "#222").text(d => metric === "damage_rate" ? (small(d) ? "n<30" : pct0(d.damage_rate)) : si(d.n_reports));
  cell.append("text").attr("x", x.bandwidth() / 2).attr("y", yh.bandwidth() / 2 + 14).attr("text-anchor", "middle").attr("font-size", 9.5)
    .attr("fill", d => dark(d) ? "white" : "#444").text(d => metric === "damage_rate" ? `n=${num(d.n_reports)}` : pct0(d.damage_rate));
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(yh).tickSize(0)).call(g => g.select(".domain").remove());
  svg.append("g").attr("transform", `translate(0,${H - 34})`).call(d3.axisBottom(x).tickFormat(i => M[i - 1]).tickSize(0)).call(g => g.select(".domain").remove());
  return svg.node();
}

// ------------------------------------------------------------------ View D · Q7 (optional)
function viewD(airports, {width = 900, sortBy = "n_reports", totalReports = 357987} = {}) {
  width = W(width);
  const unk = airports.find(d => d.airport_id === "UNKNOWN");
  const rows = airports.filter(d => d.airport_id !== "UNKNOWN").sort((a, b) => d3.descending(a[sortBy], b[sortBy]));
  const H = 140 + rows.length * 18 + 40, m = {l: 230, t: 132};
  const c1 = [m.l, m.l + (width - m.l) * 0.38], c2 = [c1[1] + 40, c1[1] + 40 + (width - m.l) * 0.24], c3 = [c2[1] + 40, width - 20];
  const svg = base(width, H, "Q7: top 40 airports by reports, with the share damage-coded and the damage rate");
  heading(svg, "Most reports ≠ most hazard: what airport counts actually measure",
    "Top 40 airports by reports · descriptive only: no operations denominator, so no strikes-per-flight ranking");
  if (unk) svg.append("text").attr("y", 60).attr("font-size", 12)
    .text(`Not ranked: ${num(unk.n_reports)} reports (${pct(unk.n_reports / totalReports)} of all) have no airport ("UNKNOWN"); ${pct0(unk.pct_damage_coded)} damage-coded.`);
  const y = d3.scaleBand(rows.map(d => d.airport_id), [m.t, H - 40]).padding(0.18);
  const x = d3.scaleLinear([0, d3.max(rows, d => d.n_reports)], c1);
  const xc = d3.scaleLinear([0, 1], c2);
  const xr = d3.scaleLinear([0, 0.3], c3).clamp(true);
  const hdr = [["① Reports, 1990–2026", c1, sortBy === "n_reports"], ["② % damage-coded (○)", c2, sortBy === "pct_damage_coded"],
               ["③ Damage rate (●, 95% CI)", c3, sortBy === "damage_rate"]];
  for (const [t, [a, b], on] of hdr) svg.append("text").attr("x", (a + b) / 2).attr("y", m.t - 34).attr("text-anchor", "middle")
    .attr("font-weight", on ? 700 : 400).text(t + (on ? "  ▼ sorted" : ""));
  svg.append("g").attr("transform", `translate(0,${m.t - 4})`).call(d3.axisTop(x).ticks(4, "~s"));
  svg.append("g").attr("transform", `translate(0,${m.t - 4})`).call(d3.axisTop(xc).ticks(4).tickFormat(pct0));
  svg.append("g").attr("transform", `translate(0,${m.t - 4})`).call(d3.axisTop(xr).ticks(3).tickFormat(pct0));
  const cy = d => y(d.airport_id) + y.bandwidth() / 2;
  svg.append("g").selectAll("rect").data(rows).join("rect").attr("x", c1[0]).attr("y", d => y(d.airport_id)).attr("height", y.bandwidth())
    .attr("width", d => x(d.n_reports) - c1[0]).attr("fill", C.count).call(tip, d => `${d.airport_id} ${d.airport_name} (${d.state})\n` + rateTip(d));
  svg.append("g").attr("transform", `translate(${m.l},0)`)
    .call(d3.axisLeft(y).tickSize(0).tickFormat(id => { const d = rows.find(r => r.airport_id === id); return `${id} · ${d.airport_name.slice(0, 24)}`; }))
    .call(g => g.select(".domain").remove()).call(g => g.selectAll("text").attr("font-size", 10));
  svg.append("g").selectAll("circle").data(rows).join("circle").attr("cx", d => xc(d.pct_damage_coded)).attr("cy", cy)
    .attr("r", 4.5).attr("fill", "none").attr("stroke", C.coded).call(tip, d => `${d.airport_id}: ${pct(d.pct_damage_coded)} of reports damage-coded`);
  const r = svg.append("g").selectAll("g").data(rows).join("g").call(tip, d => `${d.airport_id}\n` + rateTip(d));
  r.append("line").attr("x1", d => xr(d.ci95_lo)).attr("x2", d => xr(d.ci95_hi)).attr("y1", cy).attr("y2", cy).attr("stroke", C.rate);
  r.append("circle").attr("cx", d => xr(d.damage_rate)).attr("cy", cy).attr("r", 4).attr("fill", C.rate);
  r.append("text").attr("x", d => Math.max(xr(d.damage_rate) + 7, xr(d.ci95_hi) + 4)).attr("y", d => cy(d) + 3.5).attr("font-size", 9.5).text(d => pct0(d.damage_rate));
  return svg.node();
}

// ------------------------------------------------------------------ View E · Q8 synthesis
// Shares are recomputed inside the filtered population (M2 feedback); the share of ALL damaging strikes is kept in labels.
function viewE(combos, {width = 900, season = "All", phaseGroup = "All", group = null, topN = 15} = {}) {
  width = W(width);
  const missing = combos.find(d => d.season === "—");
  const known = combos.filter(d => d.season !== "—");
  const total = d3.sum(combos, d => d.n_damaging);
  const f = known.filter(d => (season === "All" || d.season === season) && (phaseGroup === "All" || d.phase_group === phaseGroup)
    && (!group || d.species_group === group)).sort((a, b) => b.n_damaging - a.n_damaging);
  const fTotal = d3.sum(f, d => d.n_damaging);
  const filtered = season !== "All" || phaseGroup !== "All" || !!group;
  const denom = filtered ? fTotal : total;
  const top = f.slice(0, topN);
  const H = 130 + Math.max(top.length, 1) * 25 + 110, m = {l: 290, t: 96}, mid = m.l + (width - m.l) * 0.58;
  const svg = base(width, H, "Q8: ranked bars of species group, season and phase combinations by share of damaging strikes");
  const desc = [group && `species group = ${group}`, season !== "All" && `season = ${season}`, phaseGroup !== "All" && `phase = ${phaseGroup}`].filter(Boolean).join(" · ");
  heading(svg, "Where reported damaging strikes concentrate",
    filtered ? `Filtered: ${desc} · ${num(fTotal)} damaging strikes in the matching cells = 100% for the bars`
             : `All ${num(total)} damaging strikes · species group × season × phase cells`);
  const key = d => `${d.species_group} · ${d.season} · ${d.phase_group}`;
  const y = d3.scaleBand(top.map(key), [m.t, m.t + top.length * 25]).padding(0.2);
  let cum = 0;
  const rows = top.map(d => ({...d, share: d.n_damaging / denom, shareAll: d.n_damaging / total, cum: (cum += d.n_damaging / denom)}));
  const x = d3.scaleLinear([0, Math.max(0.03, d3.max(rows, d => d.share) || 0)], [m.l, mid - 130]);
  const xr = d3.scaleLinear([0, 1], [mid + 10, width - 20]);
  svg.append("text").attr("x", (m.l + mid - 130) / 2).attr("y", m.t - 30).attr("text-anchor", "middle").attr("font-weight", 700)
    .text(filtered ? "① Share of the filtered damaging strikes" : "① Share of all damaging strikes");
  svg.append("text").attr("x", (mid + width) / 2).attr("y", m.t - 30).attr("text-anchor", "middle").attr("font-weight", 700).text("② Damage rate inside the cell");
  svg.append("g").attr("transform", `translate(0,${m.t - 4})`).call(d3.axisTop(xr).ticks(5).tickFormat(pct0));
  svg.append("g").selectAll("rect").data(rows).join("rect").attr("x", m.l).attr("y", d => y(key(d))).attr("height", y.bandwidth())
    .attr("width", d => x(d.share) - m.l).attr("fill", C.damaging)
    .call(tip, d => `${key(d)}\n${num(d.n_damaging)} damaging strikes = ${pct(d.share)} of ${filtered ? "the filtered" : "all"} damaging strikes` +
      (filtered ? ` (${pct(d.shareAll)} of all)` : "") + `\ndamage rate in cell ${pct(d.damage_rate_in_cell)} of ${num(d.n_damage_coded_cell)} coded reports`);
  svg.append("g").selectAll("text").data(rows).join("text").attr("x", d => x(d.share) + 4).attr("y", d => y(key(d)) + y.bandwidth() / 2 + 4)
    .attr("font-size", 11).text(d => `${pct(d.share)} · cum. ${pct(d.cum)}`);
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickSize(0)).call(g => g.select(".domain").remove());
  svg.append("g").selectAll("circle").data(rows).join("circle").attr("cx", d => xr(d.damage_rate_in_cell)).attr("cy", d => y(key(d)) + y.bandwidth() / 2)
    .attr("r", d => Math.max(2.5, Math.sqrt(d.n_damage_coded_cell) / 6)).attr("fill", "#333").attr("opacity", 0.8);
  svg.append("g").selectAll("text.r").data(rows).join("text").attr("x", d => xr(d.damage_rate_in_cell) + 9)
    .attr("y", d => y(key(d)) + y.bandwidth() / 2 + 4).attr("font-size", 10.5).text(d => `${pct0(d.damage_rate_in_cell)} of ${num(d.n_damage_coded_cell)}`);
  if (!top.length) svg.append("text").attr("x", m.l).attr("y", m.t + 18).text("No cells match this filter.");
  const by = m.t + Math.max(top.length, 1) * 25 + 40;
  const xb = d3.scaleLinear([0, 1], [0, width - 20]);
  const parts = filtered
    ? [[`Top ${top.length} cells`, d3.sum(rows, d => d.share), C.damaging], ["Other matching cells", 1 - d3.sum(rows, d => d.share), "#f3b6b7"]]
    : [[`Top ${top.length} cells`, d3.sum(rows, d => d.share), C.damaging],
       ["Other known cells", d3.sum(known, d => d.n_damaging) / total - d3.sum(rows, d => d.share), "#f3b6b7"],
       ["Species or phase not reported", missing ? missing.n_damaging / total : 0, hatch(svg)]];
  svg.append("text").attr("y", by - 10).attr("font-weight", 700)
    .text(filtered ? `③ The ${num(fTotal)} filtered damaging strikes = 100%` : `③ All ${num(total)} damaging strikes = 100%`);
  let acc = 0;
  for (const [t, v, fl] of parts) {
    svg.append("rect").attr("x", xb(acc)).attr("width", Math.max(0, xb(v) - xb(0))).attr("y", by).attr("height", 28).attr("fill", fl).attr("stroke", "#999");
    if (v > 0.08) svg.append("text").attr("x", xb(acc + v / 2)).attr("y", by + 18).attr("text-anchor", "middle").attr("font-size", 11).text(`${t} ${pct(v)}`);
    acc += v;
  }
  svg.append("text").attr("y", by + 50).attr("font-style", "italic").attr("fill", "#555")
    .text(filtered ? `Strikes with no species or phase reported (${pct(missing ? missing.n_damaging / total : 0)} of all damaging strikes) cannot be assigned to a filter and are excluded here.`
                   : "Share of REPORTED damaging strikes; not a probability of damage per flight.");
  return svg.node();
}
