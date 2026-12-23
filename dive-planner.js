/* Limitless Diving — Dive planner page (dive-planner.html). Members only, like the other Tools.
   The diver enters levels (depth and time), gases with their cylinders, and conservatism (gradient factors).
   dive-planner-engine.js works out the ascent: stops, gas switches, runtime, gas needed, PO2, END, CNS and OTU,
   plus contingency plans (deeper, longer, lost deco gas). Feet or metres; what the diver typed is kept in this
   browser (localStorage "ld-planner"). Nothing is sent anywhere. */
(function () {
  "use strict";

  const P = window.LDPlannerEngine, main = document.getElementById("planner");
  if (!P || !main) return;
  const FT = P.FT;

  // Cylinders. Imperial: tank factor = ft³ per 100 psi (same list as the Gas management page). Metric: water litres.
  const TANKS_FT = [["None", 0, 0], ["AL 40", 1, 3000], ["AL 80", 2.5, 3000], ["LP 85 or HP 100", 3, 3400], ["LP 95, HP 120 or HP 130", 3.5, 3400], ["LP 104", 4, 2640],
    ["Double AL 40s", 2, 3000], ["Double AL 80s", 5, 3000], ["Double LP 85s or HP 100s", 6, 3400], ["Double LP 95s, HP 120s or HP 130s", 7, 3400], ["Double LP 104s", 8, 2640]];
  const TANKS_M = [["None", 0, 0], ["5.7 L (AL 40)", 5.7, 207], ["7 L", 7, 232], ["11.1 L (AL 80)", 11.1, 207], ["12 L", 12, 232], ["15 L", 15, 232], ["Twin 7 L", 14, 232], ["Twin 10 L", 20, 232], ["Twin 12 L", 24, 232]];
  const BACK_PICKS = [["Air", 21, 0], ["EAN32", 32, 0], ["EAN36", 36, 0], ["Tx 21/35", 21, 35], ["Tx 18/45", 18, 45], ["Tx 15/55", 15, 55], ["Tx 10/70", 10, 70]];
  const STAGE_PICKS = [["EAN50 deco", 50, 0, "deco"], ["EAN80 deco", 80, 0, "deco"], ["Oxygen deco", 100, 0, "deco"], ["Tx 35/25 travel", 35, 25, "travel"], ["EAN32 travel", 32, 0, "travel"]];
  let openPicker = null;   // which "add" menu is open: "back", "stage" or null
  const COLORS = ["#0864b0", "#1e8a5a", "#d9a83c", "#8a4fc9", "#d0473b", "#2aa3b8"];

  const DEFAULTS = {
    units: "ft", water: "salt", altitude: 0, model: "zhl16c", gfLow: 50, gfHigh: 80,
    levels: [{ depth: 60, time: 20, gas: 0 }],
    gases: [{ o2: 21, he: 0, deco: false, tank: 2, fill: 3000 }],
    rmv: 0.75, rmvDeco: 0.6, maxPo2: 1.4, decoPo2: 1.6,
    desc: 60, asc: 30, stopRate: 30, surf: 10, lastStop: 10, switchTime: 1, safety: true,
    deeper: 10, longer: 5, advanced: false, rName: "", rTeam: "", rSite: "", rDate: ""
  };
  let v = JSON.parse(JSON.stringify(DEFAULTS));
  try { const saved = JSON.parse(localStorage.getItem("ld-planner") || "null"); if (saved && typeof saved === "object" && Array.isArray(saved.levels)) v = Object.assign(v, saved); } catch (e) { /* private window */ }
  const save = () => { try { localStorage.setItem("ld-planner", JSON.stringify(v)); } catch (e) { /* ignore */ } };

  // ---------- units ----------
  const imp = () => v.units === "ft";
  const du = () => (imp() ? "ft" : "m");
  const vu = () => (imp() ? "ft³" : "L");
  const pu = () => (imp() ? "psi" : "bar");
  const toM = (d) => (imp() ? d * FT : d);
  const fromM = (m) => (imp() ? m / FT : m);
  const fmtD = (m) => (imp() ? Math.round(m / FT) : Math.round(m * 10) / 10) + " " + du();
  const fmtV = (x) => Math.ceil(x).toLocaleString("en-US") + " " + vu();
  const n2 = (x) => x.toFixed(2);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function mmss(t) { const s = Math.round(t * 60); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  const tanks = () => (imp() ? TANKS_FT : TANKS_M);

  function switchUnits(to) {
    if (to === v.units) return;
    const f = to === "m" ? FT : 1 / FT, r1 = (x) => Math.round(x);
    v.levels.forEach((L) => { L.depth = r1(L.depth * f); });
    v.altitude = r1(v.altitude * f);
    ["desc", "asc", "stopRate", "surf"].forEach((k) => { v[k] = r1(v[k] * f); });
    v.lastStop = to === "m" ? (v.lastStop >= 20 ? 6 : 3) : (v.lastStop >= 6 ? 20 : 10);
    v.deeper = to === "m" ? 3 : 10;
    const vf = to === "m" ? 28.3168 : 1 / 28.3168;
    v.rmv = Math.round(v.rmv * vf * (to === "m" ? 1 : 100)) / (to === "m" ? 1 : 100);
    v.rmvDeco = Math.round(v.rmvDeco * vf * (to === "m" ? 1 : 100)) / (to === "m" ? 1 : 100);
    v.gases.forEach((g) => { g.tank = g.tank ? Math.min(g.tank, (to === "m" ? TANKS_M : TANKS_FT).length - 1) : 0; g.fill = to === "m" ? r1(g.fill / 14.5038) : r1(g.fill * 14.5038 / 50) * 50; });
    v.units = to;
  }

  // ---------- settings for the engine ----------
  function engineSettings(over) {
    const o = Object.assign({}, over || {});
    const step = imp() ? 10 * FT : 3;
    const levels = (o.levels || v.levels).map((L) => ({ depth: toM(+L.depth), time: +L.time, gas: +L.gas }));
    return {
      levels, gases: v.gases.map((g) => ({ o2: +g.o2, he: +g.he || 0, deco: !!g.deco, travel: !!g.travel })),
      gfLow: v.gfLow / 100, gfHigh: v.gfHigh / 100, water: v.water, altitude: imp() ? v.altitude * FT : v.altitude,
      descRate: toM(v.desc), ascRate: toM(v.asc), stopRate: toM(v.stopRate), surfRate: toM(v.surf),
      step, lastStop: imp() ? v.lastStop * FT : v.lastStop, maxPo2: v.maxPo2, decoPo2: v.decoPo2, switchTime: +v.switchTime || 0,
      safetyStop: v.safety ? { depth: imp() ? 15 * FT : 5, time: 3 } : null,
      rmv: +v.rmv, rmvDeco: +v.rmvDeco, noDecoGas: !!o.noDecoGas, modelId: v.model
    };
  }

  function problems() {
    const out = [];
    if (!v.levels.length) out.push("Add at least one level.");
    v.levels.forEach((L, i) => {
      if (!(L.depth > 0)) out.push(`Level ${i + 1}: enter a depth.`);
      if (!(L.time > 0)) out.push(`Level ${i + 1}: enter a time.`);
      if (!v.gases[L.gas]) out.push(`Level ${i + 1}: pick a gas.`);
    });
    if (imp() ? v.levels.some((L) => L.depth > 660) : v.levels.some((L) => L.depth > 200)) out.push(`This planner stops at ${imp() ? "660 ft" : "200 m"}.`);
    v.gases.forEach((g, i) => {
      if (!(g.o2 >= 5 && g.o2 <= 100) || !(g.he >= 0) || g.o2 + (+g.he || 0) > 100) out.push(`Gas ${i + 1}: oxygen 5–100% and oxygen + helium no more than 100%.`);
    });
    if (!(v.gfLow >= 10 && v.gfLow <= 100 && v.gfHigh >= 10 && v.gfHigh <= 100 && v.gfLow <= v.gfHigh)) out.push("Gradient factors: 10 to 100, with GF low no higher than GF high.");
    if (!(v.desc > 0 && v.asc > 0 && v.stopRate > 0 && v.surf > 0)) out.push("Descent and ascent rates must be above zero.");
    if (!(v.rmv > 0 && v.rmvDeco > 0)) out.push("Enter your RMV (breathing rate at the surface).");
    return out;
  }

  // ---------- checks on a plan ----------
  function warnings(r) {
    const w = [], E = r.E, g = r.gases;
    const seen = new Set();
    const add = (cls, txt) => { if (!seen.has(txt)) { seen.add(txt); w.push([cls, txt]); } };
    for (const s of r.segs) {
      const gas = g[s.gas], deco = s.start >= r.bottomEnd - 1e-9;
      const lim = deco ? v.decoPo2 + 0.01 : v.maxPo2 + 0.005;
      if (s.po2 > lim) add(s.po2 > 1.6 + 0.01 ? "bad" : "warn", `PO2 ${n2(s.po2)} on ${gas.label} at ${fmtD(Math.max(s.from, s.to))} is above your ${deco ? "deco" : "working"} limit of ${v[deco ? "decoPo2" : "maxPo2"]}.`);
      if (s.po2Min < 0.16 - 1e-9) add("bad", `${gas.label} is hypoxic shallower than ${fmtD(P.modM(E, gas, 0.16))} (PO2 ${n2(s.po2Min)}). You need a travel gas for the descent and the shallow part of the ascent.`);
    }
    v.levels.forEach((L) => {
      const gas = g[L.gas]; if (!gas) return;
      const end = P.endM(E, toM(L.depth), gas);
      if (end > 30.48 + 0.01) add("warn", `END on ${gas.label} at ${fmtD(toM(L.depth))} is ${fmtD(end)}. Plan 100 ft (30 m) or less: add helium or go shallower.`);
    });
    // Helium to nitrogen switches: the "rule of fifths" for isobaric counterdiffusion.
    let prev = null;
    for (const s of r.segs) {
      if (prev !== null && s.gas !== prev) {
        const a = g[prev], b = g[s.gas], dHe = a.he - b.he, dN2 = b.n2 - a.n2;
        if (dHe > 0 && dN2 > dHe / 5 + 1e-9) add("warn", `Switching from ${a.label} to ${b.label}: nitrogen goes up by more than a fifth of the helium drop (${Math.round(dN2 * 100)}% vs ${Math.round(dHe * 100)}%). Watch for isobaric counterdiffusion.`);
      }
      prev = s.gas;
    }
    if (r.cns > 1) add("bad", `CNS ${Math.round(r.cns * 100)}%: over the daily oxygen limit.`);
    else if (r.cns > 0.8) add("warn", `CNS ${Math.round(r.cns * 100)}%: close to the limit. Keep it under 80% with margin.`);
    if (r.otu > 300) add("warn", `${Math.round(r.otu)} OTU: above 300 for one day.`);
    gasRows(r).forEach((x) => { if (x.short) add("bad", `Not enough ${x.label}: you need ${fmtV(x.withReserve)} with a third in reserve, the cylinder holds ${fmtV(x.cap)}.`); });
    if (r.ndl === null) add("info", "This is a decompression dive. It needs decompression training and the gas to do it.");
    const unusedDeco = r.gases.map((x, i) => i).filter((i) => r.gases[i].deco && r.use[i] === 0);
    unusedDeco.forEach((i) => add("info", `${r.gases[i].label} isn't used: ${r.ndl !== null ? "no stops needed" : `it can't be breathed at ${v.decoPo2} until ${fmtD(Math.floor(P.modM(r.E, r.gases[i], v.decoPo2 + 0.01) / (imp() ? 10 * FT : 3)) * (imp() ? 10 * FT : 3))}`}.`));
    return w;
  }

  function gasRows(r) {
    const T = tanks();
    return r.gases.map((gas, i) => {
      const gi = v.gases[i], t = T[gi.tank] || T[0], need = r.use[i], withReserve = need * 1.5;
      let cap = 0, used = null, left = null;
      if (t[1] > 0 && gi.fill > 0) {
        cap = imp() ? gi.fill / 100 * t[1] : gi.fill * t[1];
        used = imp() ? need / t[1] * 100 : need / t[1];
        left = gi.fill - used;
      }
      return { i, label: gas.label, need, withReserve, cap, used, left, short: cap > 0 && withReserve > cap + 1e-6, tank: t };
    });
  }

  const useOf = (g) => (g.travel ? "2" : g.deco ? "1" : "0");
  function gasRow(g, i, stage) {
    const T = tanks(), backs = v.gases.filter((x) => !x.deco && !x.travel).length;
    const canDel = stage || backs > 1;
    return `<div class="dp-item dp-gas${stage ? " dp-stage" : ""}" data-gas="${i}" style="--k:${COLORS[i % COLORS.length]}">
        <span class="dp-swatch" aria-hidden="true"></span>
        ${stage ? `<div class="dp-stage-top"><b>${esc(P.gasName(P.gas(g.o2, g.he || 0)))}</b>
          <div class="seg-switch small" role="group" aria-label="Stage use">${[["1", "Deco"], ["2", "Travel"]].map(([val, lab]) => `<button type="button" data-act="stage-use" data-i="${i}" data-val="${val}" class="${useOf(g) === val ? "on" : ""}" aria-pressed="${useOf(g) === val}">${lab}</button>`).join("")}</div></div>` : ""}
        <label>O₂ %<input type="number" inputmode="decimal" min="5" max="100" step="1" data-g="o2" value="${esc(g.o2)}"></label>
        <label>He %<input type="number" inputmode="decimal" min="0" max="95" step="1" data-g="he" value="${esc(g.he)}"></label>
        <label class="dp-cyl">Cylinder<select data-g="tank">${T.map((t, j) => `<option value="${j}"${j === +g.tank ? " selected" : ""}>${esc(t[0])}</option>`).join("")}</select></label>
        <label>Fill (${pu()})<input type="number" inputmode="decimal" min="0" step="${imp() ? 100 : 10}" data-g="fill" value="${esc(g.fill)}"></label>
        ${canDel ? `<button type="button" class="btn small danger dp-del" data-act="del-gas" data-i="${i}" aria-label="Remove ${esc(P.gasName(P.gas(g.o2, g.he || 0)))}">✕</button>` : ""}
      </div>`;
  }
  function picker(kind, label, picks) {
    return `<div class="row-actions dp-picker"><button type="button" class="btn small${openPicker === kind ? " active" : ""}" data-act="picker" data-kind="${kind}" aria-expanded="${openPicker === kind}">${label}</button>
      ${openPicker === kind ? `<span class="dp-picks">${picks.map((q, j) => `<button type="button" class="btn small" data-act="add-gas" data-kind="${kind}" data-i="${j}">${esc(q[0])}</button>`).join("")}</span>` : ""}</div>`;
  }

  // ---------- page ----------
  function num(k, label, attrs, val) {
    return `<label>${label}<input type="number" inputmode="decimal" data-k="${k}" value="${esc(val !== undefined ? val : v[k])}" ${attrs || ""}></label>`;
  }
  function seg(k, opts) {
    return `<div class="seg-switch" role="group" data-seg="${k}">${opts.map(([val, lab]) => `<button type="button" data-val="${val}" class="${String(v[k]) === String(val) ? "on" : ""}" aria-pressed="${String(v[k]) === String(val)}">${lab}</button>`).join("")}</div>`;
  }

  // ---------- warning to accept before the planner opens (once per browser; bump the key to show it again after a wording change) ----------
  const ACCEPT_KEY = "ld-planner-accepted-v1";
  function accepted() { try { return localStorage.getItem(ACCEPT_KEY) === "yes"; } catch (e) { return false; } }
  function renderGate() {
    main.innerHTML = `<section class="pub-hero"><span class="eyebrow">Tools</span><h1>Dive planner</h1></section>
      <section class="panel dp-gate" aria-labelledby="dp-gate-h">
        <h2 id="dp-gate-h">Before you plan a dive</h2>
        <p><b>A planning aid for trained divers.</b> It doesn't replace your training, your team's plan or your dive computer.</p>
        <ul>
          <li>Diving, and decompression diving above all, carries a real risk of injury or death, even when every plan is followed.</li>
          <li>No decompression model can promise you won't be bent. These plans are worked out from published models and may contain errors.</li>
          <li>Stay within your certification and your experience. Decompression, trimix and gas-switch dives need training for them.</li>
          <li>Check every plan with a second tool before you dive it, and dive it with a dive computer.</li>
          <li>Limitless Diving gives this planner as-is, with no promise that it's accurate or fit for your dive. You use it, and dive any plan from it, at your own risk.</li>
        </ul>
        <label class="dp-check"><input type="checkbox" id="dp-accept"> I have read this, I understand it, and I accept the risk.</label>
        <div class="row-actions"><button type="button" class="btn primary" id="dp-go" disabled>Continue to the planner</button></div>
      </section>`;
    const box = main.querySelector("#dp-accept"), go = main.querySelector("#dp-go");
    box.addEventListener("change", () => { go.disabled = !box.checked; });
    go.addEventListener("click", () => { if (!box.checked) return; try { localStorage.setItem(ACCEPT_KEY, "yes"); } catch (e) { /* private window: ask again next visit */ } gateOpen = true; render(); });
  }
  let gateOpen = accepted();

  function render() {
    if (!gateOpen) return renderGate();
    const T = tanks();
    main.innerHTML = `<section class="pub-hero"><span class="eyebrow">Tools</span><h1>Dive planner</h1>
        <p>Enter your levels and gases. The ascent, deco stops, gas switches, gas needed and oxygen exposure are worked out as you type.</p></section>
      <div class="dp-grid">
        <form class="panel dp-form" autocomplete="off" onsubmit="return false">
          <div class="dp-row">${seg("units", [["ft", "Feet"], ["m", "Metres"]])}${seg("water", [["salt", "Salt"], ["fresh", "Fresh"]])}</div>

          <h2 class="dp-h">Levels</h2>
          <p class="hint">Each time is the minutes from leaving the last level (or the surface) to leaving this one, so the descent counts.</p>
          <div class="dp-list">${v.levels.map((L, i) => `<div class="dp-item" data-level="${i}">
              <label>Depth (${du()})<input type="number" inputmode="decimal" min="1" step="1" data-l="depth" value="${esc(L.depth)}"></label>
              <label>Time (min)<input type="number" inputmode="decimal" min="1" step="1" data-l="time" value="${esc(L.time)}"></label>
              <label>Gas<select data-l="gas">${v.gases.map((g, j) => `<option value="${j}"${j === +L.gas ? " selected" : ""}>${esc(P.gasName(P.gas(g.o2, g.he)))}${g.deco || g.travel ? " (stage)" : ""}</option>`).join("")}</select></label>
              ${v.levels.length > 1 ? `<button type="button" class="btn small danger" data-act="del-level" data-i="${i}" aria-label="Remove level ${i + 1}">✕</button>` : ""}
            </div>`).join("")}</div>
          <div class="row-actions"><button type="button" class="btn small" data-act="add-level">+ Add level</button></div>

          <h2 class="dp-h">Back gas</h2>
          <p class="hint">The cylinders on your back: what you breathe at the levels.</p>
          <div class="dp-list">${v.gases.map((g, i) => (g.deco || g.travel) ? "" : gasRow(g, i, false)).join("")}</div>
          ${picker("back", "+ Add back gas", BACK_PICKS)}

          <h2 class="dp-h">Stage bottles</h2>
          <p class="hint"><b>Deco</b> bottles are used on the way up, switching at the deepest stop where PO2 is within ${v.decoPo2}. A <b>travel</b> bottle is breathed on the way down until a hypoxic back gas is safe (PO2 0.18), and on the way up.</p>
          ${v.gases.some((g) => g.deco || g.travel) ? `<div class="dp-list">${v.gases.map((g, i) => (g.deco || g.travel) ? gasRow(g, i, true) : "").join("")}</div>` : `<p class="dp-empty">No stage bottles.</p>`}
          ${picker("stage", "+ Add stage bottle", STAGE_PICKS)}

          <h2 class="dp-h">Model and conservatism</h2>
          <div class="dp-row">
            <label>Decompression model<select data-k="model" data-text="1">${Object.keys(P.MODELS).map((k) => `<option value="${k}"${v.model === k ? " selected" : ""}>Bühlmann ${P.MODELS[k][0]}</option>`).join("")}</select></label>
          </div>
          <div class="dp-row">
            ${num("gfLow", "GF low", 'min="10" max="100" step="5"')}
            ${num("gfHigh", "GF high", 'min="10" max="100" step="5"')}
            <div class="dp-presets">${[[30, 70], [40, 85], [50, 80], [70, 85]].map(([a, b]) => `<button type="button" class="btn small${v.gfLow === a && v.gfHigh === b ? " active" : ""}" data-act="gf" data-a="${a}" data-b="${b}">${a}/${b}</button>`).join("")}</div>
          </div>
          <p class="hint">C is the set dive computers use (most conservative), B the set for printed tables, A Bühlmann's original 1986 set. Lower gradient factors are more conservative: GF low sets how deep the first stop is, GF high how close to the limit you surface. 100/100 is plain Bühlmann.</p>

          <details class="dp-adv"${v.advanced ? " open" : ""}><summary>More settings</summary>
            <div class="dp-row">
              ${num("rmv", `RMV working (${vu()}/min)`, `min="0.1" step="${imp() ? 0.05 : 1}"`)}
              ${num("rmvDeco", `RMV deco (${vu()}/min)`, `min="0.1" step="${imp() ? 0.05 : 1}"`)}
              ${num("maxPo2", "Max PO2 working", 'min="1" max="1.6" step="0.1"')}
              ${num("decoPo2", "Max PO2 deco", 'min="1" max="1.6" step="0.1"')}
            </div>
            <div class="dp-row">
              ${num("desc", `Descent (${du()}/min)`, 'min="1" step="5"')}
              ${num("asc", `Ascent to first stop (${du()}/min)`, 'min="1" step="5"')}
              ${num("stopRate", `Between stops (${du()}/min)`, 'min="1" step="5"')}
              ${num("surf", `Last stop to surface (${du()}/min)`, 'min="1" step="1"')}
            </div>
            <div class="dp-row">
              <label>Last stop<select data-k="lastStop">${(imp() ? [10, 20] : [3, 6]).map((d) => `<option value="${d}"${+v.lastStop === d ? " selected" : ""}>${d} ${du()}</option>`).join("")}</select></label>
              ${num("switchTime", "Minutes at a gas switch", 'min="0" max="5" step="1"')}
              ${num("altitude", `Altitude (${du()})`, 'min="0" step="100"')}
              <label class="dp-check"><input type="checkbox" data-k="safety"${v.safety ? " checked" : ""}> 3 min safety stop at ${imp() ? "15 ft" : "5 m"} on no-stop dives</label>
            </div>
            <div class="dp-row">
              ${num("deeper", `Contingency: deeper by (${du()})`, 'min="0" step="1"')}
              ${num("longer", "Contingency: longer by (min)", 'min="0" step="1"')}
            </div>
            <div class="row-actions"><button type="button" class="btn small" data-act="reset">Reset to defaults</button></div>
          </details>
        </form>
        <div class="dp-out" aria-live="polite"></div>
      </div>
      <p class="nx-note"><b>A planning aid for trained divers.</b> It doesn't replace your training, your team's plan or your dive computer. Stay within your certification. Check every plan with a second tool before you dive it.</p>`;
    output();
  }

  function output() {
    const box = main.querySelector(".dp-out");
    const bad = problems();
    if (bad.length) { box.innerHTML = `<div class="panel"><h2>Check your entries</h2><ul class="dp-warn">${bad.map((x) => `<li class="warn">${esc(x)}</li>`).join("")}</ul></div>`; save(); return; }
    let r;
    try { r = P.plan(engineSettings()); } catch (e) { box.innerHTML = `<div class="panel"><p>Couldn't work out this plan. Check your entries.</p></div>`; return; }
    const maxL = v.levels.reduce((a, L) => (+L.depth > +a.depth ? L : a), v.levels[0]);
    const title = v.levels.length === 1 ? `${v.levels[0].time} min at ${v.levels[0].depth} ${du()}` : `${v.levels.length} levels, max ${maxL.depth} ${du()}`;
    const totalGas = r.use.reduce((a, x) => a + x, 0);
    const W = warnings(r);
    box.innerHTML = `<section class="panel dp-sum">
        <span class="eyebrow">${(P.MODELS[v.model] || P.MODELS.zhl16c)[0]} · GF ${v.gfLow}/${v.gfHigh} · ${v.water === "salt" ? "salt" : "fresh"} water${+v.altitude ? ` · ${v.altitude} ${du()} altitude` : ""}</span>
        <h2>${esc(title)}</h2>
        <div class="dp-tiles">
          <div><span>Runtime</span><b>${Math.ceil(r.runtime - 1e-6)} min</b></div>
          ${r.ndl !== null ? `<div><span>No-stop time left</span><b>${r.ndl >= 999 ? "999+" : r.ndl} min</b><em>at the end of the bottom time</em></div>`
            : `<div><span>Deco stops</span><b>${r.decoTime} min</b><em>first stop ${fmtD(r.firstStop)}</em></div>`}
          <div><span>Gas needed</span><b>${fmtV(totalGas)}</b><em>at your RMV, no reserve</em></div>
          <div><span>CNS · OTU</span><b>${Math.round(r.cns * 100)}% · ${Math.round(r.otu)}</b></div>
        </div>
        ${W.length ? `<ul class="dp-warn">${W.map(([c, t]) => `<li class="${c}">${esc(t)}</li>`).join("")}</ul>` : ""}
      </section>
      <section class="panel"><h2>Profile</h2>${chart(r)}</section>
      <section class="panel"><h2>Schedule</h2>${schedule(r)}${slate(r)}</section>
      <section class="panel"><h2>Gas</h2>${gasTable(r)}</section>
      <section class="panel"><h2>Contingencies</h2>${contingencies(r)}</section>
      <section class="panel dp-report-box"><h2>Dive report</h2>
        <p class="hint">A one-page plan to print or save: summary, schedule, wet notes slate, gas, oxygen and backup schedules.</p>
        <div class="dp-row">
          <label>Dive name<input type="text" data-k="rName" data-text="1" maxlength="80" value="${esc(v.rName)}" placeholder="e.g. Wreck dive, day 2"></label>
          <label>Team<input type="text" data-k="rTeam" data-text="1" maxlength="120" value="${esc(v.rTeam)}" placeholder="Names"></label>
          <label>Dive site<input type="text" data-k="rSite" data-text="1" maxlength="80" value="${esc(v.rSite)}"></label>
          <label>Date<input type="date" data-k="rDate" data-text="1" value="${esc(v.rDate)}"></label>
        </div>
        <div class="row-actions">
          <button type="button" class="btn primary dp-print-btn" data-act="print">Print report</button>
          <button type="button" class="btn dp-save-btn" data-act="save-report" hidden>Save report</button>
        </div>
        <p class="hint dp-save-note" hidden></p>
      </section>`;
    previewButtons();
    save();
  }

  function schedule(r) {
    // Merge each stop's 1-minute pieces into one row.
    const rows = [];
    for (const s of r.segs) {
      const last = rows[rows.length - 1];
      const kind = s.kind === "level" ? "Level" : s.kind === "descent" ? "Descend" : s.kind === "stop" ? "Stop" : s.kind === "safety" ? "Safety stop" : "Ascend";
      if (last && last.kind === kind && last.gas === s.gas && ((kind === "Stop" && Math.abs(last.to - s.to) < 1e-6) || kind === "Ascend")) { last.time += s.time; last.end = s.end; last.to = s.to; continue; }
      rows.push({ kind, from: s.from, to: s.to, time: s.time, end: s.end, gas: s.gas, po2: s.kind === "level" || s.kind === "stop" || s.kind === "safety" ? s.po2 : s.po2 });
    }
    let prevGas = null;
    return `<div class="td-table dp-table"><table><thead><tr><th>Phase</th><th>Depth</th><th>Time</th><th>Runtime</th><th>Gas</th><th>PO2</th></tr></thead><tbody>
      ${rows.map((x) => { const sw = prevGas !== null && x.gas !== prevGas; prevGas = x.gas; const g = r.gases[x.gas];
        const travel = x.kind === "Descend" || x.kind === "Ascend";
        return `<tr class="${travel ? "dp-travel" : ""}"><td>${x.kind}${sw ? ' <span class="dp-tag">switch</span>' : ""}</td><td>${travel ? `${x.kind === "Descend" ? "to" : "to"} ${fmtD(x.to)}` : fmtD(x.to)}</td><td>${travel ? mmss(x.time) : Math.round(x.time) + " min"}</td><td>${mmss(x.end)}</td><td><span class="dp-dot" style="--k:${COLORS[x.gas % COLORS.length]}"></span>${esc(g.label)}</td><td>${n2(x.po2)}</td></tr>`; }).join("")}
      </tbody></table></div>`;
  }

  function slate(r) {
    if (!r.stops.length) return "";
    let rt = 0;
    const items = r.stops.filter((s) => s.time > 0).map((s) => {
      const end = r.segs.filter((x) => (x.kind === "stop" || x.kind === "safety") && Math.abs(x.to - s.depth) < 1e-6).reduce((a, x) => Math.max(a, x.end), 0);
      rt = end;
      return `<li><b>${fmtD(s.depth)}</b><span>${s.time} min</span><em>${Math.ceil(end - 1e-6)}′ · ${esc(r.gases[s.gas].label)}</em></li>`;
    });
    return `<h3 class="dp-h3">Wet notes</h3><p class="hint">Stop, minutes at the stop, runtime when you leave it, and gas.</p><ol class="dp-slate">${items.join("")}</ol>`;
  }

  function gasTable(r) {
    const rows = gasRows(r);
    const bottomIdx = v.levels.find((L) => +L.depth === Math.max(...v.levels.map((x) => +x.depth))).gas;
    const mg = P.minimumGas(r.maxDepth, +v.rmv * (imp() ? 1 : 1), v.water);
    const t = rows[bottomIdx] ? rows[bottomIdx].tank : null, gi = v.gases[bottomIdx];
    const mgP = t && t[1] > 0 ? (imp() ? Math.max(500, Math.ceil(mg / t[1] - 1e-9) * 100) : Math.ceil(mg / t[1])) : null;
    return `<div class="td-table dp-table"><table><thead><tr><th>Gas</th><th>Needed</th><th>+ ⅓ reserve</th><th>Cylinder</th><th>Used</th><th>Left at the end</th></tr></thead><tbody>
      ${rows.map((x) => `<tr class="${x.short ? "dp-short" : ""}"><td><span class="dp-dot" style="--k:${COLORS[x.i % COLORS.length]}"></span>${esc(x.label)}</td><td>${fmtV(x.need)}</td><td>${fmtV(x.withReserve)}</td>
        <td>${x.cap ? `${esc(x.tank[0])}, ${fmtV(x.cap)}` : "—"}</td><td>${x.used !== null ? Math.ceil(x.used).toLocaleString("en-US") + " " + pu() : "—"}</td><td>${x.left !== null ? Math.floor(x.left).toLocaleString("en-US") + " " + pu() : "—"}</td></tr>`).join("")}
      </tbody></table></div>
      <p class="hint">Needed = RMV × ambient pressure × time for every phase (working RMV on the way down and at the levels, deco RMV on the ascent). The reserve column adds half again, so the plan uses two thirds.</p>
      <div class="dp-tiles small">
        <div><span>Minimum gas at ${fmtD(r.maxDepth)}</span><b>${fmtV(mg)}${mgP !== null ? ` · ${mgP.toLocaleString("en-US")} ${pu()}` : ""}</b><em>for the team, worked out like the Gas management page (2 × RMV)</em></div>
      </div>`;
  }

  function caseList(base) {
    const deepest = v.levels.reduce((bi, L, i) => (+L.depth > +v.levels[bi].depth ? i : bi), 0);
    const mod = (dd, dt) => v.levels.map((L, i) => (i === deepest ? { depth: +L.depth + dd, time: +L.time + dt, gas: L.gas } : L));
    const cases = [["Plan", base]];
    const run = (over) => { try { return P.plan(engineSettings(over)); } catch (e) { return null; } };
    if (+v.deeper > 0) cases.push([`${v.deeper} ${du()} deeper`, run({ levels: mod(+v.deeper, 0) })]);
    if (+v.longer > 0) cases.push([`${v.longer} min longer`, run({ levels: mod(0, +v.longer) })]);
    if (+v.deeper > 0 && +v.longer > 0) cases.push(["Deeper and longer", run({ levels: mod(+v.deeper, +v.longer) })]);
    if (v.gases.some((g) => g.deco)) cases.push(["Lost deco gas", run({ noDecoGas: true })]);
    return { cases, bottomIdx: v.levels[deepest].gas };
  }
  function contingencies(base) {
    const { cases, bottomIdx } = caseList(base);
    return `<div class="td-table dp-table"><table><thead><tr><th>If…</th><th>Runtime</th><th>Deco</th><th>First stop</th><th>${esc(base.gases[bottomIdx].label)} needed</th><th>CNS</th></tr></thead><tbody>
      ${cases.map(([name, r]) => r ? `<tr><td>${esc(name)}</td><td>${Math.ceil(r.runtime - 1e-6)} min</td><td>${r.ndl !== null ? "none" : r.decoTime + " min"}</td><td>${r.ndl !== null ? "—" : fmtD(r.firstStop)}</td><td>${fmtV(r.use[bottomIdx])}</td><td>${Math.round(r.cns * 100)}%</td></tr>` : "").join("")}
      </tbody></table></div>
      <p class="hint">Copy the backup schedules you might need into your wet notes. "Lost deco gas" is the whole ascent on the bottom gas.</p>`;
  }

  function chart(r) {
    const Wd = 640, H = 240, L = 44, R = 12, Tp = 12, B = 28;
    const tMax = Math.max(1, r.runtime), dMax = fromM(r.maxDepth) * 1.08;
    const x = (t) => L + (t / tMax) * (Wd - L - R), y = (dm) => Tp + (fromM(Math.max(0, dm)) / dMax) * (H - Tp - B);
    const tickStep = (max, n) => { const raw = max / n, p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 5, 10].map((m) => m * p).find((s) => s >= raw); };
    const ts = tickStep(tMax, 6), dsStep = tickStep(dMax, 4);
    let grid = "";
    for (let t = 0; t <= tMax + 1e-6; t += ts) grid += `<line x1="${x(t)}" x2="${x(t)}" y1="${Tp}" y2="${H - B}" class="dp-grid-l"/><text x="${x(t)}" y="${H - B + 16}" text-anchor="middle">${Math.round(t)}</text>`;
    for (let d = 0; d <= dMax + 1e-6; d += dsStep) { const yy = Tp + (d / dMax) * (H - Tp - B); grid += `<line x1="${L}" x2="${Wd - R}" y1="${yy}" y2="${yy}" class="dp-grid-l"/><text x="${L - 6}" y="${yy + 4}" text-anchor="end">${Math.round(d)}</text>`; }
    const paths = r.segs.map((s) => `<line x1="${x(s.start).toFixed(1)}" y1="${y(s.from).toFixed(1)}" x2="${x(s.end).toFixed(1)}" y2="${y(s.to).toFixed(1)}" stroke="${COLORS[s.gas % COLORS.length]}" class="dp-prof"/>`).join("");
    const ceil = r.segs.map((s) => `${x(s.end).toFixed(1)},${y(Math.max(0, s.ceil)).toFixed(1)}`).join(" ");
    const area = `M${x(0)},${y(0)} ` + r.segs.map((s) => `L${x(s.end).toFixed(1)},${y(s.to).toFixed(1)}`).join(" ") + " Z";
    const used = [...new Set(r.segs.map((s) => s.gas))];
    return `<svg class="dp-chart" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="Dive profile: depth against time">
        <g class="dp-axis">${grid}</g>
        <path d="${area}" class="dp-area"/>
        <polyline points="${x(0)},${y(0)} ${ceil}" class="dp-ceil"/>
        ${paths}
        <text x="${L}" y="${H - 2}" class="dp-ax-lab">min</text><text x="4" y="${Tp + 4}" class="dp-ax-lab">${du()}</text>
      </svg>
      <p class="dp-legend">${used.map((i) => `<span><span class="dp-dot" style="--k:${COLORS[i % COLORS.length]}"></span>${esc(r.gases[i].label)}</span>`).join("")}<span><span class="dp-dash"></span>Ceiling at GF ${v.gfHigh}</span></p>`;
  }

  // ---------- printable report ----------
  function stopList(r) {
    return r.stops.filter((s) => s.time > 0).map((s) => {
      const end = r.segs.filter((x) => (x.kind === "stop" || x.kind === "safety") && Math.abs(x.to - s.depth) < 1e-6).reduce((a, x) => Math.max(a, x.end), 0);
      return { depth: s.depth, time: s.time, end, gas: r.gases[s.gas].label, safety: s.safety };
    });
  }
  function reportHtml() {
    const r = P.plan(engineSettings());
    const { cases, bottomIdx } = caseList(r);
    const model = (P.MODELS[v.model] || P.MODELS.zhl16c)[0];
    const maxL = v.levels.reduce((a, L) => (+L.depth > +a.depth ? L : a), v.levels[0]);
    const title = v.rName || (v.levels.length === 1 ? `${v.levels[0].time} min at ${v.levels[0].depth} ${du()}` : `${v.levels.length} levels, max ${maxL.depth} ${du()}`);
    const W = warnings(r), rows = gasRows(r);
    const mg = P.minimumGas(r.maxDepth, +v.rmv, v.water);
    const date = v.rDate ? new Date(v.rDate + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" }) : "";
    const slateRows = (list) => list.length ? list.map((s) => `<tr><td>${fmtD(s.depth)}</td><td>${s.time}</td><td>${Math.ceil(s.end - 1e-6)}</td><td>${esc(s.gas)}${s.safety ? " (safety)" : ""}</td></tr>`).join("") : `<tr><td colspan="4">No stops: ascend at ${v.surf} ${du()}/min.</td></tr>`;
    const backups = cases.slice(1).filter(([, c]) => c).map(([name, c]) => `<div class="bk"><h4>${esc(name)}</h4><p>${Math.ceil(c.runtime - 1e-6)} min runtime · ${c.ndl !== null ? "no deco" : c.decoTime + " min deco"}</p>
      <table><thead><tr><th>Stop</th><th>Min</th><th>RT</th><th>Gas</th></tr></thead><tbody>${slateRows(stopList(c))}</tbody></table></div>`).join("");
    const css = `*{box-sizing:border-box}body{margin:0;font:12px/1.4 "Source Sans 3",Arial,sans-serif;color:#0a1628;background:#fff}
      .pg{max-width:780px;margin:0 auto;padding:22px}h1,h2,h3,h4{font-family:"Barlow Semi Condensed","Arial Narrow",Arial,sans-serif;margin:0}
      .hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #0a1628;padding-bottom:8px;margin-bottom:12px;gap:12px}
      .hd .org{font-family:"Barlow Semi Condensed","Arial Narrow",Arial,sans-serif;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:14px;color:#0864b0}
      .hd h1{font-size:26px}.meta{text-align:right;font-size:12px;color:#4a5a70}
      .tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}.tiles div{border:1px solid #cfd9e6;border-top:3px solid #0864b0;border-radius:6px;padding:6px 8px}
      .tiles span{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#4a5a70}.tiles b{font-family:"Barlow Semi Condensed",Arial,sans-serif;font-size:20px}
      h2{font-size:16px;margin:14px 0 4px;border-bottom:1px solid #cfd9e6;padding-bottom:2px}h4{font-size:13px}
      table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:3px 6px;border-bottom:1px solid #e1e8f0;font-variant-numeric:tabular-nums}
      th{font-size:10px;text-transform:uppercase;letter-spacing:.05em;color:#4a5a70}
      .two{display:grid;grid-template-columns:1.2fr 1fr;gap:16px}.slate{border:2px solid #0a1628;border-radius:8px;padding:6px 10px}
      .slate td{font-family:"Barlow Semi Condensed",Arial,sans-serif;font-size:17px;font-weight:600}
      .bks{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}.bk{border:1px solid #cfd9e6;border-radius:6px;padding:6px 8px;break-inside:avoid}.bk p{margin:0 0 4px;color:#4a5a70}
      ul.w{margin:6px 0;padding-left:18px}ul.w li.bad{color:#a1211a;font-weight:600}ul.w li.warn{color:#8a5300}
      svg{width:100%;height:auto;max-height:200px}td{white-space:nowrap}.bk td,.bk th{padding:2px 4px}svg text{font-family:Arial,sans-serif;font-size:11px;fill:#4a5a70}.dp-grid-l{stroke:#e1e8f0}.dp-area{fill:#dcebfa}.dp-prof{stroke-width:3;stroke-linecap:round}.dp-ceil{fill:none;stroke:#a1211a;stroke-width:1.5;stroke-dasharray:5 4}
      .dp-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:#4a5a70;margin:2px 0}.dp-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--k);margin-right:5px}.dp-dash{display:inline-block;width:16px;border-top:2px dashed #a1211a;margin-right:5px;vertical-align:middle}
      .set{font-size:11px;color:#4a5a70}.disc{margin-top:14px;border-top:2px solid #0a1628;padding-top:8px;font-size:11px}
      .sign{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:22px;font-size:11px;color:#4a5a70}.sign div{border-top:1px solid #0a1628;padding-top:3px}
      @page{size:letter;margin:12mm}@media print{.pg{padding:0}}`;
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Dive plan · ${esc(title)}</title><style>${css}</style></head><body><div class="pg">
      <div class="hd"><div><div class="org">Limitless Diving &amp; Technical Training</div><h1>${esc(title)}</h1></div>
        <div class="meta">${[date, v.rSite, v.rTeam].filter(Boolean).map(esc).join("<br>")}</div></div>
      <div class="tiles"><div><span>Max depth</span><b>${fmtD(r.maxDepth)}</b></div><div><span>Runtime</span><b>${Math.ceil(r.runtime - 1e-6)} min</b></div>
        <div><span>${r.ndl !== null ? "No-stop time left" : "Deco"}</span><b>${r.ndl !== null ? (r.ndl >= 999 ? "999+" : r.ndl) + " min" : r.decoTime + " min"}</b></div><div><span>CNS · OTU</span><b>${Math.round(r.cns * 100)}% · ${Math.round(r.otu)}</b></div></div>
      <p class="set">${esc(model)} · GF ${v.gfLow}/${v.gfHigh} · ${v.water} water${+v.altitude ? ` · ${v.altitude} ${du()} altitude` : ""} · PO2 ${v.maxPo2} working / ${v.decoPo2} deco · descent ${v.desc}, ascent ${v.asc}, between stops ${v.stopRate}, last stop to surface ${v.surf} ${du()}/min · RMV ${v.rmv} / ${v.rmvDeco} ${vu()}/min</p>
      ${W.length ? `<h2>Check before you dive</h2><ul class="w">${W.map(([c, t]) => `<li class="${c}">${esc(t)}</li>`).join("")}</ul>` : ""}
      <h2>Profile</h2>${chart(r)}
      <div class="two"><div><h2>Plan</h2><table><thead><tr><th>Level</th><th>Depth</th><th>Leave at</th><th>Gas</th></tr></thead><tbody>
          ${(() => { let rt = 0; return v.levels.map((L, i) => { rt += +L.time; return `<tr><td>${i + 1}</td><td>${fmtD(toM(+L.depth))}</td><td>${rt} min</td><td>${esc(r.gases[L.gas].label)}</td></tr>`; }).join(""); })()}
          </tbody></table>
          <h2>Gas</h2><table><thead><tr><th>Gas</th><th>Needed</th><th>+ ⅓</th><th>Cylinder</th><th>Left</th></tr></thead><tbody>
          ${rows.map((x) => `<tr><td><span class="dp-dot" style="--k:${COLORS[x.i % COLORS.length]}"></span>${esc(x.label)}${r.gases[x.i].deco ? " (deco)" : r.gases[x.i].travel ? " (travel)" : ""}</td><td>${fmtV(x.need)}</td><td>${fmtV(x.withReserve)}</td><td>${x.cap ? esc(x.tank[0]) + " @ " + Math.round(v.gases[x.i].fill) + " " + pu() : "—"}</td><td>${x.left !== null ? Math.floor(x.left) + " " + pu() : "—"}</td></tr>`).join("")}
          </tbody></table><p class="set">Minimum gas at ${fmtD(r.maxDepth)}: ${fmtV(mg)} for the team.</p></div>
        <div><h2>Wet notes</h2><div class="slate"><table><thead><tr><th>Stop</th><th>Min</th><th>RT</th><th>Gas</th></tr></thead><tbody>${slateRows(stopList(r))}</tbody></table></div></div></div>
      ${backups ? `<h2>Backup schedules</h2><div class="bks">${backups}</div>` : ""}
      <div class="disc"><b>A planning aid for trained divers.</b> It doesn't replace your training, your team's plan or your dive computer. Stay within your certification. Check every plan with a second tool before you dive it.
        Printed ${new Date().toLocaleDateString("en-US")} from the Limitless Diving dive planner.</div>
      <div class="sign"><div>Diver</div><div>Buddy / team</div><div>Checked by</div></div>
      </div></body></html>`;
  }
  function printReport() {
    let html; try { html = reportHtml(); } catch (e) { return; }
    const f = document.createElement("iframe");
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    f.setAttribute("aria-hidden", "true");
    document.body.appendChild(f);
    const d = f.contentDocument; d.open(); d.write(html); d.close();
    setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { /* ignore */ } setTimeout(() => f.remove(), 60000); }, 300);
  }
  window.LDPlannerReport = reportHtml;   // for testing and for other pages
  let downloads = null;
  async function saveReport(btn) {
    const note = main.querySelector(".dp-save-note");
    if (!downloads) return;
    const name = (v.rName || "dive-plan").replace(/[^\w -]+/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "dive-plan";
    try { await downloads.save({ filename: name + ".html", data: reportHtml() }); if (note) { note.hidden = false; note.textContent = "Saved. Open the file and print it from your browser."; } }
    catch (e) { if (note) { note.hidden = false; note.textContent = "The report wasn't saved."; } }
  }
  // In the private preview (no printing allowed there), offer Save instead of Print.
  function previewButtons() {
    if (!window.LD_PLANNER_PREVIEW) return;
    main.querySelectorAll(".dp-print-btn").forEach((b) => { b.hidden = true; });
    main.querySelectorAll(".dp-save-btn").forEach((b) => { b.hidden = !downloads; b.classList.add("primary"); });
  }
  if (window.LD_PLANNER_PREVIEW && window.claude && window.claude.use) {
    window.claude.use("downloads").then((d) => { downloads = d; previewButtons(); }).catch(() => {});
  }

  // ---------- events ----------
  function readNum(x) { const n = parseFloat(x); return isFinite(n) ? n : NaN; }
  main.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.k) {
      v[t.dataset.k] = t.type === "checkbox" ? t.checked : t.dataset.text ? t.value : readNum(t.value);
      if (/^r[A-Z]/.test(t.dataset.k)) { save(); return; }
      output(); return;
    }
    const li = t.closest("[data-level]"), gi = t.closest("[data-gas]");
    if (li && t.dataset.l) { v.levels[+li.dataset.level][t.dataset.l] = readNum(t.value); output(); return; }
    if (gi && t.dataset.g) {
      const g = v.gases[+gi.dataset.gas], k = t.dataset.g;
      if (k === "use") { g.deco = t.value === "1"; g.travel = t.value === "2"; if ((g.deco || g.travel) && !g.tank) { g.tank = imp() ? 2 : 3; g.fill = tanks()[g.tank][2]; render(); return; } }
      else g[k] = readNum(t.value);
      if (k === "o2" || k === "he") { // keep the gas names in the level menus current
        main.querySelectorAll('select[data-l="gas"]').forEach((s) => { const o = s.options[+gi.dataset.gas]; if (o && g.o2 > 0) o.textContent = P.gasName(P.gas(g.o2, g.he || 0)); });
        const tb = gi.querySelector(".dp-stage-top b"); if (tb && g.o2 > 0) tb.textContent = P.gasName(P.gas(g.o2, g.he || 0));
      }
      if (k === "tank" && g.fill === 0) { g.fill = tanks()[g.tank][2]; t.closest("[data-gas]").querySelector('[data-g="fill"]').value = g.fill; }
      output();
    }
  });
  main.addEventListener("toggle", (e) => { if (e.target.classList && e.target.classList.contains("dp-adv")) { v.advanced = e.target.open; save(); } }, true);
  main.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.closest("[data-seg]")) {
      const k = b.closest("[data-seg]").dataset.seg, val = b.dataset.val;
      if (k === "units") switchUnits(val); else v[k] = val;
      render(); return;
    }
    const act = b.dataset.act; if (!act) return;
    if (act === "add-level") { const last = v.levels[v.levels.length - 1]; v.levels.push({ depth: Math.max(1, Math.round(last.depth * 0.6)), time: last.time + 10, gas: last.gas }); }
    if (act === "del-level") v.levels.splice(+b.dataset.i, 1);
    if (act === "picker") { openPicker = openPicker === b.dataset.kind ? null : b.dataset.kind; }
    if (act === "add-gas") {
      const stage = b.dataset.kind === "stage", q = (stage ? STAGE_PICKS : BACK_PICKS)[+b.dataset.i], T = tanks();
      const tank = stage ? (imp() ? 2 : 3) : (v.gases.find((g) => !g.deco && !g.travel) || { tank: imp() ? 2 : 3 }).tank;
      v.gases.push({ o2: q[1], he: q[2], deco: q[3] === "deco", travel: q[3] === "travel", tank, fill: tank ? T[tank][2] : 0 });
      openPicker = null;
    }
    if (act === "stage-use") { const g = v.gases[+b.dataset.i]; g.deco = b.dataset.val === "1"; g.travel = b.dataset.val === "2"; }
    if (act === "del-gas") {
      const i = +b.dataset.i; v.gases.splice(i, 1);
      v.levels.forEach((L) => { if (+L.gas === i) L.gas = 0; else if (+L.gas > i) L.gas = +L.gas - 1; });
    }
    if (act === "gf") { v.gfLow = +b.dataset.a; v.gfHigh = +b.dataset.b; }
    if (act === "reset") { const u = v.units; v = JSON.parse(JSON.stringify(DEFAULTS)); if (u === "m") switchUnits("m"); }
    if (act === "print") { printReport(); return; }
    if (act === "save-report") { saveReport(b); return; }
    render();
  });

  render();
})();
