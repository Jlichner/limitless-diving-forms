/* Limitless Diving — dive planner engine (dive-planner.html). No page code here, so it can be tested on its own.
   Decompression: Bühlmann ZH-L16C (16 compartments, 1b half-times) with gradient factors (Erik Baker's method):
   GF low sets the first stop, GF high the limit at the surface, straight line between them.
   Works in metres and bar inside; the page converts feet. Depth to pressure follows the Nitrox calculator:
   33 ft (10.058 m) of salt water or 34 ft (10.363 m) of fresh water per atmosphere.
   Oxygen: NOAA single-dive limits for CNS %, OTU = t × ((PO2 − 0.5) / 0.5)^0.83.
   Gas use: RMV × ambient pressure (ATA) × time. */
(function (root) {
  "use strict";

  // ZH-L16C. Nitrogen: half-time (min), a (bar), b. Helium the same.
  const N2_HT = [5.0, 8.0, 12.5, 18.5, 27.0, 38.3, 54.3, 77.0, 109, 146, 187, 239, 305, 390, 498, 635];
  const N2_A = [1.1696, 1.0, 0.8618, 0.7562, 0.6200, 0.5043, 0.4410, 0.4000, 0.3750, 0.3500, 0.3295, 0.3065, 0.2835, 0.2610, 0.2480, 0.2327];
  const N2_B = [0.5578, 0.6514, 0.7222, 0.7825, 0.8126, 0.8434, 0.8693, 0.8910, 0.9092, 0.9222, 0.9319, 0.9403, 0.9477, 0.9544, 0.9602, 0.9653];
  const HE_HT = [1.88, 3.02, 4.72, 6.99, 10.21, 14.48, 20.53, 29.11, 41.20, 55.19, 70.69, 90.34, 115.29, 147.42, 188.24, 240.03];
  const HE_A = [1.6189, 1.3830, 1.1919, 1.0458, 0.9220, 0.8205, 0.7305, 0.6502, 0.5950, 0.5545, 0.5333, 0.5189, 0.5181, 0.5176, 0.5172, 0.5119];
  const HE_B = [0.4770, 0.5747, 0.6527, 0.7223, 0.7582, 0.7957, 0.8279, 0.8553, 0.8757, 0.8903, 0.8997, 0.9073, 0.9122, 0.9171, 0.9217, 0.9267];
  const ZHL16C = { n2ht: N2_HT, n2a: N2_A, n2b: N2_B, heht: HE_HT, hea: HE_A, heb: HE_B };
  // ZH-L16B (printed tables) and ZH-L16A (Bühlmann's 1986 set): same half-times, b values and helium; only nitrogen a differs.
  // B matches decotengu's ZH_L16B_GF; A differs from B only in compartments 6, 7, 8 and 13 (Bühlmann).
  const N2_A_B = [1.1696, 1.0, 0.8618, 0.7562, 0.6667, 0.5600, 0.4947, 0.4500, 0.4187, 0.3798, 0.3497, 0.3223, 0.2850, 0.2737, 0.2523, 0.2327];
  const N2_A_A = N2_A_B.map((x, i) => ({ 5: 0.5933, 6: 0.5282, 7: 0.4701, 12: 0.2971 }[i] || x));
  const ZHL16B = Object.assign({}, ZHL16C, { n2a: N2_A_B });
  const ZHL16A = Object.assign({}, ZHL16C, { n2a: N2_A_A });
  const MODELS = { "zhl16c": ["ZH-L16C", ZHL16C], "zhl16b": ["ZH-L16B", ZHL16B], "zhl16a": ["ZH-L16A", ZHL16A] };

  const ATM = 1.01325;          // bar
  const H2O = 0.0627;           // water vapour in the lungs, bar (Bühlmann)
  const N2_AIR = 0.7902;        // inert fraction of air (argon counted as nitrogen)
  const FT = 0.3048;
  const NOAA = [[0.6, 720], [0.7, 570], [0.8, 450], [0.9, 360], [1.0, 300], [1.1, 240], [1.2, 210], [1.3, 180], [1.4, 150], [1.5, 120], [1.6, 45]];
  const EPS = 1e-9;

  // ---------- pressure ----------
  function surfacePressure(altM) {       // standard atmosphere, bar
    return ATM * Math.pow(1 - 2.25577e-5 * (altM || 0), 5.25588);
  }
  function barPerM(water) { return ATM / (water === "fresh" ? 34 * FT : 33 * FT); }
  function env(s) { return { p0: s.p0 || surfacePressure(s.altitude), k: s.barPerM || barPerM(s.water) }; }
  const pAt = (E, d) => E.p0 + Math.max(0, d) * E.k;
  const dAt = (E, p) => (p - E.p0) / E.k;

  // ---------- gases ----------
  function gas(o2, he) { o2 = +o2; he = +he || 0; return { o2: o2 / 100, he: he / 100, n2: 1 - o2 / 100 - he / 100 }; }
  function gasName(g) {
    const o = Math.round(g.o2 * 100), h = Math.round(g.he * 100);
    if (h > 0) return `Tx ${o}/${h}`;
    if (o === 21) return "Air";
    if (o === 100) return "Oxygen";
    return `EAN${o}`;
  }
  // PO2 is in ATA (atmospheres absolute), like the Nitrox calculator and the NOAA table.
  const po2At = (E, d, g) => pAt(E, d) / ATM * g.o2;
  const modM = (E, g, po2) => dAt(E, po2 * ATM / g.o2);

  // ---------- tissues ----------
  function tissues(E, model) {
    const pn = (E.p0 - H2O) * N2_AIR;
    return { n2: model.n2ht.map(() => pn), he: model.heht.map(() => 0) };
  }
  const clone = (T) => ({ n2: T.n2.slice(), he: T.he.slice() });

  // Schreiner equation: depth from d1 to d2 (m) over t minutes on gas g.
  function load(T, E, model, d1, d2, t, g) {
    if (t <= 0) return;
    const pi1 = pAt(E, d1) - H2O, rate = (pAt(E, d2) - pAt(E, d1)) / t;
    for (let i = 0; i < T.n2.length; i++) {
      const kn = Math.LN2 / model.n2ht[i], kh = Math.LN2 / model.heht[i];
      const pn0 = pi1 * g.n2, rn = rate * g.n2, ph0 = pi1 * g.he, rh = rate * g.he;
      T.n2[i] = pn0 + rn * (t - 1 / kn) - (pn0 - T.n2[i] - rn / kn) * Math.exp(-kn * t);
      T.he[i] = ph0 + rh * (t - 1 / kh) - (ph0 - T.he[i] - rh / kh) * Math.exp(-kh * t);
    }
  }

  // Lowest ambient pressure each compartment allows at gradient factor gf; returns the highest (bar).
  function ceilingP(T, model, gf) {
    let worst = 0;
    for (let i = 0; i < T.n2.length; i++) {
      const pn = T.n2[i], ph = T.he[i], p = pn + ph;
      if (p <= 0) continue;
      const a = (model.n2a[i] * pn + model.hea[i] * ph) / p, b = (model.n2b[i] * pn + model.heb[i] * ph) / p;
      const tol = (p - a * gf) / (gf / b + 1 - gf);
      if (tol > worst) worst = tol;
    }
    return worst;
  }
  const ceilingD = (T, E, model, gf) => dAt(E, ceilingP(T, model, gf));

  // ---------- oxygen ----------
  function cnsLimit(po2) {
    if (po2 <= 0.5) return Infinity;
    if (po2 <= 0.6) return 720;
    if (po2 > 1.6) return 45 * Math.pow(0.5, (po2 - 1.6) / 0.05);   // beyond the table: shrinks fast; any time above 1.6 is flagged anyway
    for (let i = 1; i < NOAA.length; i++) {
      const [p1, t1] = NOAA[i - 1], [p2, t2] = NOAA[i];
      if (po2 <= p2) return t1 + (t2 - t1) * (po2 - p1) / (p2 - p1);
    }
    return 45;
  }
  function oxygen(E, d1, d2, t, g) {   // CNS fraction and OTU for one segment, in 6-second slices
    if (t <= 0) return { cns: 0, otu: 0 };
    const n = Math.max(1, Math.ceil(t * 10)), dt = t / n;
    let cns = 0, otu = 0;
    for (let j = 0; j < n; j++) {
      const d = d1 + (d2 - d1) * (j + 0.5) / n, po2 = po2At(E, d, g);
      cns += dt / cnsLimit(po2);
      if (po2 > 0.5) otu += dt * Math.pow((po2 - 0.5) / 0.5, 0.83);
    }
    return { cns, otu };
  }

  // ---------- the plan ----------
  /* s: { levels:[{depth m, time min (runtime at that level, travel included), gas index}], gases:[{o2,he,deco:boolean,travel:boolean}],
          gfLow, gfHigh (0–1), water, altitude (m), descRate, ascRate, stopRate, surfRate (m/min), step (m), lastStop (m),
          maxPo2 (working), decoPo2, switchTime (min), safetyStop:{depth m, time min}|null, rmv, rmvDeco (surface volume/min),
          model (optional table), noDecoGas (ignore deco gases) } */
  function plan(s) {
    const E = env(s), model = s.model || (MODELS[s.modelId] || MODELS.zhl16c)[1];
    const gases = s.gases.map((g) => Object.assign(gas(g.o2, g.he), { deco: !!g.deco, travel: !!g.travel, label: gasName(gas(g.o2, g.he)) }));
    const T = tissues(E, model);
    const segs = [];
    let rt = 0, depth = 0, cur = null;

    function seg(kind, d2, t, gi) {
      const g = gases[gi], d1 = depth;
      load(T, E, model, d1, d2, t, g);
      const ox = oxygen(E, d1, d2, t, g);
      const avgP = (pAt(E, d1) + pAt(E, d2)) / 2 / ATM;
      segs.push({ kind, from: d1, to: d2, time: t, start: rt, end: rt + t, gas: gi, cns: ox.cns, otu: ox.otu,
        po2: po2At(E, Math.max(d1, d2), g), po2Min: po2At(E, Math.min(d1, d2), g), ata: avgP,
        ceil: ceilingD(T, E, model, s.gfHigh), ceil100: ceilingD(T, E, model, 1) });
      rt += t; depth = d2; cur = gi;
    }
    function travel(kind, d2, rate, gi) { const t = Math.abs(d2 - depth) / rate; if (t > EPS) seg(kind, d2, t, gi); else depth = d2; }

    // Levels: each level's time is the runtime spent getting there and staying.
    let levelGas = 0;
    for (const L of s.levels) {
      levelGas = L.gas;
      const startRt = rt;
      // Travel stage: breathe it on the way down until the level gas reaches PO2 0.18, then switch.
      if (L.depth > depth && po2At(E, depth, gases[L.gas]) < 0.18 - EPS) {
        const sd = Math.min(L.depth, Math.ceil((modM(E, gases[L.gas], 0.18) - 1e-6) / s.step) * s.step);
        const tIdx = gases.map((g, i) => i).filter((i) => gases[i].travel && po2At(E, sd, gases[i]) <= s.maxPo2 + 0.005)
          .sort((a, b) => gases[b].o2 - gases[a].o2)[0];
        if (tIdx !== undefined && sd > depth) travel("descent", sd, s.descRate, tIdx);
      }
      travel(L.depth >= depth ? "descent" : "ascent", L.depth, L.depth >= depth ? s.descRate : s.ascRate, L.gas);
      const stay = L.time - (rt - startRt);
      if (stay > EPS) seg("level", L.depth, stay, L.gas);
    }
    const bottomEnd = rt, maxDepth = Math.max(...s.levels.map((l) => l.depth));

    // Deco gases you can switch to at depth d: richest oxygen whose PO2 stays within decoPo2.
    const decoIdx = gases.map((g, i) => i).filter((i) => (gases[i].deco && !s.noDecoGas) || gases[i].travel);   // travel stages are used on the way up too
    // Switch at the deepest stop where PO2 is within decoPo2, allowing 0.01 so oxygen still goes on at 20 ft (PO2 1.606) as is usual.
    const switchDepth = (i) => Math.floor((modM(E, gases[i], s.decoPo2 + 0.01) + 1e-6) / s.step) * s.step;
    function bestGas(d) {
      let best = cur;
      for (const i of decoIdx) if (switchDepth(i) >= d - 1e-6 && gases[i].o2 > gases[best].o2 + EPS) best = i;
      return best;
    }

    // No-stop check: straight up at the ascent rate, inside GF high all the way?
    function directOk(Tc) {
      const t = clone(Tc); let d = depth, gi = cur;
      while (d > 0) {
        const nd = Math.max(0, d - s.step);
        load(t, E, model, d, nd, (d - nd) / s.ascRate, gases[gi]); d = nd;
        if (ceilingD(t, E, model, s.gfHigh) > d + 1e-6) return false;
      }
      return ceilingD(t, E, model, s.gfHigh) <= 1e-6;
    }
    let ndl = null;   // minutes of no-stop time left at the end of the bottom time
    if (directOk(T)) {
      const probe = clone(T); let m = 0;
      const save = { T: clone(T) };
      while (m < 999) {
        load(probe, E, model, depth, depth, 1, gases[cur]);
        const keep = clone(T); T.n2 = probe.n2.slice(); T.he = probe.he.slice();
        const ok = directOk(T); T.n2 = keep.n2; T.he = keep.he;
        if (!ok) break; m++;
      }
      T.n2 = save.T.n2; T.he = save.T.he;
      ndl = m;
    }

    const stops = []; let firstStop = 0;
    if (ndl !== null) {
      const ss = s.safetyStop;
      if (ss && maxDepth > ss.depth + 1e-6) {
        travel("ascent", ss.depth, s.ascRate, cur);
        seg("safety", ss.depth, ss.time, cur);
        stops.push({ depth: ss.depth, time: ss.time, gas: cur, safety: true });
      }
      travel("surface", 0, s.surfRate, cur);
    } else {
      // Walk up one stop step at a time on GF low until the ceiling stops us: that depth is the first stop.
      const grid = (d) => Math.round(d / s.step) * s.step;
      let anchor = 0;
      const gfAt = (d) => (anchor <= 0 ? s.gfLow : s.gfHigh + (s.gfLow - s.gfHigh) * Math.min(d, anchor) / anchor);
      const nextUp = (d) => {
        const onGrid = Math.abs(grid(d) - d) < 1e-6;
        let nd = onGrid ? grid(d) - s.step : Math.floor(d / s.step) * s.step;
        if (nd < s.lastStop - 1e-6) nd = 0;
        return nd;
      };
      // first stop
      while (true) {
        const nd = nextUp(depth);
        const gfn = nd <= 0 ? s.gfHigh : s.gfLow;
        if (ceilingD(T, E, model, gfn) > nd + 1e-6) { anchor = Math.max(depth, s.lastStop); if (anchor > depth + 1e-6) travel("ascent", anchor, s.ascRate, cur); break; }
        if (nd <= 0) break;   // should not happen: no-stop check said otherwise
        travel("ascent", nd, s.ascRate, cur);
        const g = bestGas(depth);
        if (g !== cur) {
          cur = g;
          if (s.switchTime > 0) { seg("stop", depth, s.switchTime, g); stops.push({ depth, time: s.switchTime, gas: g, sw: true }); }
          else stops.push({ depth, time: 0, gas: g, sw: true });
        }
      }
      firstStop = anchor;
      // stops
      let prev = null;
      while (depth > 1e-6) {
        let g = bestGas(depth), switched = false;
        if (g !== cur) { cur = g; switched = true; }
        const nd = nextUp(depth);
        const gfn = nd <= 0 ? s.gfHigh : gfAt(nd);
        let t = 0;
        const minT = switched ? s.switchTime : 0;
        while ((ceilingD(T, E, model, gfn) > nd + 1e-6 || t < minT - EPS) && t < 2000) { seg("stop", depth, 1, cur); t += 1; }
        if (t > 0 || switched) {
          const last = stops[stops.length - 1];
          if (last && Math.abs(last.depth - depth) < 1e-6) { last.time += t; last.gas = cur; if (switched) last.sw = true; }
          else stops.push({ depth, time: t, gas: cur, sw: switched });
        }
        travel(nd <= 0 ? "surface" : "ascent", nd, nd <= 0 ? s.surfRate : s.stopRate, cur);
        prev = nd;
      }
    }

    // totals
    let cns = 0, otu = 0;
    const use = gases.map(() => 0);
    for (const x of segs) {
      cns += x.cns; otu += x.otu;
      const bottom = x.start < bottomEnd - EPS;
      use[x.gas] += (bottom ? s.rmv : s.rmvDeco) * x.ata * x.time;
    }
    const decoTime = stops.filter((x) => !x.safety).reduce((a, x) => a + x.time, 0);
    const timed = stops.filter((x) => !x.safety && x.time > 0);
    return { E, gases, segs, stops, runtime: rt, bottomEnd, maxDepth, ndl, gfAnchor: firstStop, firstStop: timed.length ? timed[0].depth : 0, decoTime, cns, otu, use,
      tissues: T, levelGas };
  }

  // Minimum gas (rock bottom) the way the Gas management page teaches it (CAT): C = 2 × RMV, A = average ATA
  // (nearest whole ATA at depth, plus surface, halved), T = depth ÷ 10 ft + 1 minute. Returns surface volume.
  function minimumGas(depthM, rmv, water) {
    const ft = depthM / FT, perAtm = water === "fresh" ? 34 : 33;
    const ata = Math.round(ft / perAtm) + 1;
    return (rmv * 2) * ((ata + 1) / 2) * (Math.ceil(ft / 10 - 1e-9) + 1);
  }

  function endM(E, d, g) {    // equivalent narcotic depth, oxygen counted as narcotic
    return Math.max(0, dAt(E, pAt(E, d) * (1 - g.he)));
  }

  const api = { plan, po2At, MODELS, ZHL16A, ZHL16B, gas, gasName, env, pAt, dAt, modM, cnsLimit, minimumGas, endM, tissues, load, ceilingP, ceilingD, ZHL16C, ATM, H2O, FT };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.LDPlannerEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
