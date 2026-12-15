/* Limitless Diving — Elements of tech diving: the gas planning calculator on the Turn pressure page (tech-diving.html#turn).
   Minimum gas by the CAT formula (GUE Fundamentals), then turn pressure for all usable, halves or thirds.
   tech-diving.js calls LDGasCalc.mount(el) after it draws the page. What the diver typed is kept while they move between pages. */
(function () {
  "use strict";

  const TANKS = [  // [label, tank factor: ft³ per 100 psi]
    ["AL 40", 1], ["AL 80", 2.5], ["LP 85 or HP 100", 3], ["LP 95, HP 120 or HP 130", 3.5], ["LP 104", 4],
    ["Double AL 40s", 2], ["Double AL 80s", 5], ["Double LP 85s or HP 100s", 6], ["Double LP 95s, HP 120s or HP 130s", 7], ["Double LP 104s", 8]
  ];
  const RULES = { all: ["All usable", 0], halves: ["Halves", 2], thirds: ["Thirds", 3] };
  const state = { depth: 100, tank: 1, fill: 3000, scr: 0.75, rule: "halves" };
  const n0 = (x) => Math.round(x).toLocaleString("en-US");
  const n1 = (x) => x.toLocaleString("en-US", { maximumFractionDigits: 2 });
  const up100 = (x) => Math.ceil(x / 100 - 1e-9) * 100;

  function plan(s) {
    const tf = TANKS[s.tank][1];
    const ata = Math.round(s.depth / 33) + 1;          // nearest whole ATA, about 33 ft each, as the workbook does
    const C = s.scr * 2, A = (ata + 1) / 2, T = Math.ceil(s.depth / 10) + 1;
    const mgVol = C * A * T, mgPsi = Math.max(500, up100(mgVol / tf * 100));
    const usable = s.fill - mgPsi, div = RULES[s.rule][1];
    const turn = div ? Math.min(s.fill, up100(s.fill - usable / div)) : mgPsi;
    const spend = s.fill - turn, minutes = (spend / 100 * tf) / (s.scr * ata);
    return { tf, ata, C, A, T, mgVol, mgPsi, usable, turn, spend, minutes };
  }

  function result() {
    const s = state;
    if (!(s.depth > 0 && s.fill > 0 && s.scr > 0)) return `<p class="hint">Fill in depth, fill pressure and SCR.</p>`;
    const r = plan(s);
    if (r.usable <= 0) return `<div class="td-note"><b>Not enough gas</b><p>Minimum gas for ${n0(s.depth)} ft is ${n0(r.mgPsi)} psi in this tank, but you only have ${n0(s.fill)} psi. Pick bigger tanks or plan a shallower dive.</p></div>`;
    return `<ol class="td-calc-steps">
        <li><b>C</b> = ${n1(s.scr)} × 2 = ${n1(r.C)} ft³/min</li>
        <li><b>A</b> = (${r.ata} ATA + 1) ÷ 2 = ${n1(r.A)} ATA</li>
        <li><b>T</b> = ${n0(s.depth)} ÷ 10 + 1 = ${r.T} min</li>
        <li><b>Minimum gas</b> = ${n1(r.C)} × ${n1(r.A)} × ${r.T} = <b>${n1(r.mgVol)} ft³</b> → ${n0(r.mgVol / r.tf * 100)} psi, rounded up = <b>${n0(r.mgPsi)} psi</b>${r.mgPsi === 500 && r.mgVol / r.tf * 100 < 500 ? " (the 500 psi floor)" : ""}</li>
        <li><b>Usable gas</b> = ${n0(s.fill)} − ${n0(r.mgPsi)} = ${n0(r.usable)} psi</li>
      </ol>
      <div class="td-calc-out">
        <div><span>Minimum gas</span><b>${n0(r.mgPsi)} psi</b><em>${n1(r.mgVol)} ft³ for the team</em></div>
        <div><span>Turn pressure (${RULES[s.rule][0].toLowerCase()})</span><b>${n0(r.turn)} psi</b><em>${s.rule === "all" ? "turn and go up at minimum gas" : `fill − ${n0(r.usable)} ÷ ${RULES[s.rule][1]}, rounded up`}</em></div>
        <div><span>Time to turn at max depth</span><b>about ${Math.floor(r.minutes)} min</b><em>${n0(r.spend)} psi at ${n1(s.scr)} × ${r.ata} ATA</em></div>
      </div>
      <p class="hint">A planning aid for practice, not a replacement for your training or your team's plan. Teammates with different tanks: use the team's ${n1(r.mgVol)} ft³ and convert it for each set of tanks.</p>`;
  }

  function mount(el) {
    if (!el) return;
    const s = state;
    el.innerHTML = `<h2 class="sec">Try it: plan your gas</h2>
      <div class="td-calc-form">
        <label>Max depth (ft)<input type="number" inputmode="decimal" min="1" max="330" step="1" data-k="depth" value="${s.depth}"></label>
        <label>Tanks<select data-k="tank">${TANKS.map((t, i) => `<option value="${i}"${i === s.tank ? " selected" : ""}>${t[0]} (TF ${t[1]})</option>`).join("")}</select></label>
        <label>Fill pressure (psi)<input type="number" inputmode="decimal" min="1" max="4500" step="50" data-k="fill" value="${s.fill}"></label>
        <label>SCR (ft³/min)<input type="number" inputmode="decimal" min="0.1" max="3" step="0.05" data-k="scr" value="${s.scr}"></label>
        <label>Gas rule<select data-k="rule">${Object.keys(RULES).map(k => `<option value="${k}"${k === s.rule ? " selected" : ""}>${RULES[k][0]}</option>`).join("")}</select></label>
      </div>
      <div class="td-calc-result" aria-live="polite">${result()}</div>`;
    const out = el.querySelector(".td-calc-result");
    el.addEventListener("input", (e) => {
      const k = e.target.dataset.k; if (!k) return;
      s[k] = k === "rule" ? e.target.value : parseFloat(e.target.value);
      out.innerHTML = result();
    });
  }

  window.LDGasCalc = { mount, plan, state };
})();
