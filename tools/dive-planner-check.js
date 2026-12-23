/* Checks for dive-planner-engine.js against published values and an independent planner.
   Run: node tools/dive-planner-check.js   (no dependencies) */
const P = require("../dive-planner-engine.js");
let fail = 0;
const ok = (name, got, want, tol) => { const pass = Math.abs(got - want) <= (tol || 0); if (!pass) fail++; console.log(`${pass ? "ok  " : "FAIL"} ${name}: ${got} (expected ${want}${tol ? " ± " + tol : ""})`); };
const E = P.env({ water: "salt", altitude: 0 });

// Same numbers as the Nitrox calculator (33 ft per atmosphere, PO2 in ATA)
ok("EAN32 MOD at 1.4, ft", Math.floor(P.modM(E, P.gas(32, 0), 1.4) / P.FT), 111);
ok("EAN36 MOD at 1.4, ft", Math.floor(P.modM(E, P.gas(36, 0), 1.4) / P.FT), 95);
ok("Oxygen PO2 at 20 ft", +P.po2At(E, 20 * P.FT, P.gas(100, 0)).toFixed(3), 1.606);
ok("END Tx 21/35 at 200 ft, ft", Math.round(P.endM(E, 200 * P.FT, P.gas(21, 35)) / P.FT), 118);
// NOAA CNS and the OTU formula (60 min at PO2 1.4 = 40% CNS, about 98 OTU)
ok("CNS limit at 1.4 (min)", P.cnsLimit(1.4), 150);
ok("CNS limit at 1.6 (min)", P.cnsLimit(1.6), 45);
const base = { gases: [{ o2: 21, he: 0 }], gfLow: 1, gfHigh: 1, water: "salt", altitude: 0, descRate: 18, ascRate: 9, stopRate: 9, surfRate: 3, step: 3, lastStop: 3, maxPo2: 1.4, decoPo2: 1.6, switchTime: 1, safetyStop: null, rmv: 20, rmvDeco: 15 };

// Matches decotengu 0.14 (ZH-L16C-GF, 0.09985 bar/m, 10 m/min, 3 m stops) when given its compartment 1 (4 min)
const dtModel = Object.assign({}, P.ZHL16C, { n2ht: [4, ...P.ZHL16C.n2ht.slice(1)], n2a: [1.2599, ...P.ZHL16C.n2a.slice(1)], n2b: [0.505, ...P.ZHL16C.n2b.slice(1)] });
const dt = (gases, depth, time, gfl, gfh) => P.plan(Object.assign({}, base, { model: dtModel, p0: 1.01325, barPerM: 0.09985, descRate: 20, ascRate: 10, stopRate: 10, surfRate: 10, switchTime: 0,
  levels: [{ depth, time, gas: 0 }], gases: gases.map((g, i) => ({ o2: g[0], he: g[1] || 0, deco: i > 0 })), gfLow: gfl, gfHigh: gfh }));
// [gases, depth m, min, GF, decotengu runtime, decotengu deco min]
for (const [g, d, t, gl, gh, rt, deco] of [
  [[[21]], 30, 25, .3, .85, 37, 9], [[[21]], 40, 30, .5, .8, 80, 46], [[[32]], 30, 50, .3, .7, 84, 31],
  [[[21], [50]], 45, 25, .3, .85, 52.5, 23], [[[21, 35], [50], [100]], 60, 25, .3, .8, 68, 37],
  [[[15, 55], [50], [100]], 80, 20, .2, .8, 107, 79], [[[18, 45], [50], [100]], 70, 30, .5, .8, 110, 73], [[[21]], 50, 20, 1, 1, 45, 20]]) {
  const r = dt(g, d, t, gl, gh), name = `${g.map((x) => x.join("/")).join("+")} ${d} m ${t} min GF ${gl * 100}/${gh * 100}`;
  ok(name + " runtime", Math.round(r.runtime), rt, 3); ok(name + " deco", r.decoTime, deco, 3);
}
// No-stop limits vs decotengu (air, GF 100/100): 18 m 63, 24 m 33, 30 m 20, 40 m 11
for (const [d, want] of [[18, 63], [24, 33], [30, 20], [40, 11]]) { const r = dt([[21]], d, d / 20, 1, 1); ok(`NDL ${d} m air GF 100/100`, Math.floor(r.ndl + d / 20), want, 1); }

// ZH-L16B vs decotengu's ZH_L16B_GF (same half-times as ours): runtimes 71 and 64.5 min
const dtB = (gases, depth, time, gfl, gfh) => P.plan(Object.assign({}, base, { modelId: "zhl16b", p0: 1.01325, barPerM: 0.09985, descRate: 20, ascRate: 10, stopRate: 10, surfRate: 10, switchTime: 0,
  levels: [{ depth, time, gas: 0 }], gases: gases.map((g, i) => ({ o2: g[0], he: g[1] || 0, deco: i > 0 })), gfLow: gfl, gfHigh: gfh }));
ok("ZH-L16B air 40 m 30 min GF 30/85 runtime", Math.round(dtB([[21]], 40, 30, .3, .85).runtime), 71, 3);
ok("ZH-L16B air+EAN50 45 m 30 min GF 50/80 runtime", dtB([[21], [50]], 45, 30, .5, .8).runtime, 64.5, 3);
// A is the least conservative, C the most
{ const run = (m) => P.plan(Object.assign({}, base, { modelId: m, levels: [{ depth: 40, time: 30, gas: 0 }], gfLow: .3, gfHigh: .85 })).decoTime;
  const a = run("zhl16a"), b = run("zhl16b"), c = run("zhl16c"); ok("Deco time A ≤ B ≤ C", a <= b && b <= c ? 1 : 0, 1); }

const r60 = P.plan(Object.assign({}, base, { gases: [{ o2: 100, he: 0 }], levels: [{ depth: P.modM(E, P.gas(100, 0), 1.4), time: 60, gas: 0 }], descRate: 1e6, ascRate: 1e6, stopRate: 1e6, surfRate: 1e6 }));
ok("CNS 60 min at PO2 1.4 (%)", +(r60.segs.filter((s) => s.kind === "level")[0].cns * 100).toFixed(1), 40, 0.2);
ok("OTU 60 min at PO2 1.4", Math.round(r60.segs.filter((s) => s.kind === "level")[0].otu), 98, 1);
console.log(fail ? `\n${fail} check(s) failed` : "\nAll checks passed");
process.exit(fail ? 1 : 0);
