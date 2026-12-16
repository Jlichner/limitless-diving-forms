/* Limitless Diving — Elements of Technical Diving test (tech-diving.html#test).
   30 multiple choice questions drawn from every tab, answer choices shuffled each attempt. 90% (27 of 30) passes.
   The answer key is NOT in this file: it lives in submit_tech_test() in supabase/schema.sql, which grades the
   attempt and saves it to tech_test_results on the student's account. If you change a question here, change
   its key there too (and re-run schema.sql). After grading, the site walks the student through every answer.
   Staff can open any saved attempt from Records → Student accounts (tech-diving.html?result=<id>#test).
   tech-diving.js calls LDTechTest.mount(el) after it draws the Test page. */
(function () {
  "use strict";

  // id (matches the key in schema.sql), page (the lesson it comes from), q, o (options in the order shown), why (shown in the review)
  const QUESTIONS = [
    { id: "q01", page: "dir", q: "Why is the primary light held in the left hand?",
      o: ["Most divers write wet notes with their right hand", "The scooter is driven with the right hand", "It keeps the right hand free for the wing inflator", "The light canister sits on the left hip"],
      why: "The scooter is driven with the right hand, so the light goes in the left. That in turn puts the computer on the right wrist, where the light can shine on it." },
    { id: "q02", page: "exposure", q: "At 66 ft (3 ATA), how big are the gas bubbles in your wetsuit foam compared with the surface?",
      o: ["About the same size", "About half the size", "About a third of the size", "About two thirds of the size"],
      why: "Boyle's law: at 3 ATA the bubbles are a third of their surface size. You've lost about two thirds of the suit's warmth and lift." },
    { id: "q03", page: "backplate", q: "Which of these does NOT belong on a tech harness?",
      o: ["One continuous piece of webbing", "Quick release buckles on the shoulder straps", "A crotch strap with a rear D-ring", "Chest D-rings bent slightly outward"],
      why: "No quick releases. Buckles fail, and they fail at the worst time. The harness is one continuous piece of webbing." },
    { id: "q04", page: "wing", q: "Why does the wing's rear dump go at the bottom left?",
      o: ["So a rescuer holding a diver in trouble knows where to vent their wing", "So it vents faster than the inflator can fill", "So it doesn't rub on the light canister", "So it can't be opened by accident"],
      why: "With the dump in the same place on every diver, a rescuer can vent a teammate's wing and control the ascent. That's what makes team rescues work." },
    { id: "q05", page: "regulators", q: "An out of gas diver is in front of you. What do you give them?",
      o: ["Your necklace backup regulator", "A spare octopus clipped to your chest", "The regulator in your mouth, on the long hose", "Your SPG hose so they can check your gas"],
      why: "Donate the regulator you're breathing, on the 7 ft long hose. You know it works and it's turned on. Then switch to your necklace backup." },
    { id: "q06", page: "fins", q: "Why don't split fins or long thin blades suit tech diving?",
      o: ["They're too negative and pull your feet down", "They make the frog kick, back kick and helicopter turn hard or impossible", "They can't be fitted with spring straps", "They only fit wetsuit booties"],
      why: "They're built for flutter kicking. Silty water, wrecks and caves need the frog kick, modified frog, back kick and helicopter turn." },
    { id: "q07", page: "bands", q: "What holds a set of doubles together?",
      o: ["The manifold", "The isolator valve", "The backplate bolts", "The tank bands"],
      why: "The bands. They hold the tanks rigidly side by side and take all the strain off the manifold, which should carry no load at all." },
    { id: "q08", page: "manifolds", q: "Your left post is bubbling. You close the left post and it keeps bubbling. What now?",
      o: ["Close the isolator to save the right tank, stay on the long hose, call your teammate in and end the dive", "Open the left post again and breathe the left side dry", "Close the right post as well", "Carry on, it will stop once the pressure drops"],
      why: "Bubbles that don't stop when the post is closed mean a left side manifold failure. It won't stop underwater, so close the isolator to save the right tank, then end the dive." },
    { id: "q09", page: "compass", q: "Your heading out was 70°. What's your heading home?",
      o: ["110°", "160°", "250°", "290°"],
      why: "A reciprocal heading is 180° away: 70 + 180 = 250°." },
    { id: "q10", page: "lights", q: "You plan a 50 minute dive. How much primary light burn time do you need at the start?",
      o: ["50 minutes", "75 minutes", "As long as the backups last", "At least 100 minutes"],
      why: "Never start a dive with less than twice the burn time you'll need. That applies to the backups too." },
    { id: "q11", page: "spools", q: "Where is your safety spool, and when do you use it?",
      o: ["Right pocket, to send up the SMB on every dive", "Left pocket, only in an emergency like a lost line or lost buddy", "Rear D-ring, to lay line into a wreck", "Chest D-ring, for marking jumps"],
      why: "The 75 ft safety spool lives in the left pocket and is for emergencies only. The SMB spool is in the right pocket." },
    { id: "q12", page: "predive-gue", q: "Why is the long hose check (S drill) always the last check before the dive?",
      o: ["It uses the most gas", "The team leader has to see it", "Almost anything done before it, like connecting a drysuit hose, can trap the long hose", "It's the easiest one to skip"],
      why: "Checking it last proves the long hose runs free when the dive starts." },
    { id: "q13", page: "predive-naui", q: "Your team's RMVs are 0.5, 0.6 and 0.8 cubic feet a minute. Which one do you plan the team's gas on?",
      o: ["0.5", "0.6", "The average, about 0.63", "0.8"],
      why: "Plan the whole team on the highest RMV, as if everyone breathes as fast as the hungriest diver." },
    { id: "q14", page: "predive-tdi", q: "In START, what does the A stand for?",
      o: ["Air: gas matching. Starting pressure, mix, turn pressure and minimum gas", "Ascent: the ascent rate and stops", "Assembly: every hose and clip in place", "Alternate: who donates if someone runs out of gas"],
      why: "A is Air: each diver states their starting pressure and mix, and the team agrees on turn pressure and minimum gas." },
    { id: "q15", page: "gasuse", q: "You used 1,500 psi from an AL80 in 25 minutes at an average depth of 66 ft. What's your SCR?",
      o: ["0.5 ft³/min", "0.75 ft³/min", "1.0 ft³/min", "1.5 ft³/min"],
      why: "1,500 psi in an AL80 is 15 × 2.5 = 37.5 ft³. 66 ft is 3 ATA, so 37.5 ÷ (25 × 3) = 0.5 ft³/min." },
    { id: "q16", page: "mingas", q: "Using the CAT formula, what's the minimum gas for a 60 ft dive in an AL80?",
      o: ["500 psi", "700 psi", "900 psi", "1,700 psi"],
      why: "C 1.5 × A 2 × T 7 = 21 ft³. 21 ÷ 2.5 × 100 = 840 psi, rounded up to 900 psi." },
    { id: "q17", page: "turn", q: "On this dive you can't go straight up: you have to swim back to the exit first. Which gas rule do you use?",
      o: ["All usable", "Halves", "Thirds", "Half plus 200 psi"],
      why: "Thirds when you can't go straight up. Halves when you can but would rather not, all usable when going straight up is easy." },
    { id: "q18", page: "buoyancy", q: "What's the buoyancy and trim standard we look for at the technical level?",
      o: ["Within 3 ft of the target depth and within 5° of horizontal", "Within 5 ft and within 15°", "Within 10 ft and within 20°", "Anything, as long as you don't touch the bottom"],
      why: "Technical: within 3 ft and 5°. Recreational is within 5 ft and 15°." },
    { id: "q19", page: "trim", q: "Your feet keep sinking. What should you try first?",
      o: ["Add ankle weights", "Move weight to the top of the tanks", "Arch your back, bend your knees to bring your fins up, and look forward", "Put more gas in your drysuit"],
      why: "Trim is a body position you hold. Fix the position first; moving gear or weight is the last thing you change." },
    { id: "q20", page: "kicks", q: "You're over a silty bottom and need to back up 3 ft. Which kick?",
      o: ["Flutter kick", "Frog kick", "Helicopter turn", "Back kick"],
      why: "The back kick moves you backward without turning. Add a helicopter turn if you then need to face another way." },
    { id: "q21", page: "skills", q: "Your hands keep sculling while you swim. What's the most likely cause?",
      o: ["You're slightly heavy", "Your fins are too stiff", "Your wing is too big", "You're breathing too slowly"],
      why: "Hands that paddle usually mean you're a little heavy. Add a little gas to the wing, get flat, and let the fins do the work." },
    { id: "q22", page: "drills", q: "During the bubble check you see small bubbles at your teammate's right first stage. What now?",
      o: ["Note it and check it again at the first stop", "Stop and fix it before the dive goes on, or call the dive", "Ignore it, small bubbles are normal", "Have them close the isolator for the dive"],
      why: "Any problem found in the S drill gets fixed before the dive goes on. Never take a problem underwater that you could solve on the surface." },
    { id: "q23", page: "planning", q: "You reach the planned max time just as you spot the wreck's bell. What do you do?",
      o: ["Grab a quick look, it's only a minute", "Ask your teammates if they want to stay", "Turn the dive", "Stay and add the extra time to your deco"],
      why: "The plan beats the goal. Depth and time limits are fixed; the bell will still be there next time." },
    { id: "q24", page: "writtenplan", q: "Which three schedules should be in your wet notes?",
      o: ["Air, nitrox and trimix", "The planned dive, the next deeper and longer dive, and the lost deco gas schedule", "Bottom time, stop time and surface interval", "Yours, your teammate's and the boat's"],
      why: "The plan, deeper and longer in case you go past it, and decompressing on bottom gas if you lose your deco gas." },
    { id: "q25", page: "gases", q: "What's the PO₂ of EAN32 at 99 ft?",
      o: ["0.96", "1.28", "1.40", "1.60"],
      why: "99 ft is 4 ATA. 0.32 × 4 = 1.28." },
    { id: "q26", page: "oxygen", q: "On a stop breathing oxygen at 20 ft, your lips start twitching. What do you do?",
      o: ["Signal your team and switch to the gas with the least oxygen right away", "Finish the stop, there's only a few minutes left", "Ascend straight to the surface", "Breathe faster to clear the CO₂"],
      why: "Twitching is a VENTID warning sign of CNS oxygen toxicity. Lower your PO₂ at once by switching to your bottom gas, and let your teammate watch you." },
    { id: "q27", page: "inert", q: "You're short of breath at 110 ft after swimming hard into a current. What do you do?",
      o: ["Kick harder to get out of the current", "Stop all work, hold onto something, signal your team, and take slow deep breaths with long exhales", "Switch to your deco gas", "Ascend as fast as you can"],
      why: "That's CO₂ building up in dense gas. Stop, rest, slow deep breaths with long exhales. Ascend a little or end the dive if it doesn't settle." },
    { id: "q28", page: "ascents", q: "How fast do you ascend from your last stop to the surface?",
      o: ["30 ft a minute", "60 ft a minute", "As fast as your computer allows", "10 ft a minute or slower"],
      why: "No faster than 30 ft a minute to the first stop and between stops, then 10 ft a minute or slower from the last stop to the surface." },
    { id: "q29", page: "dci", q: "Your teammate feels tingling in one hand 30 minutes after a deco dive. What do you do?",
      o: ["Wait an hour and see if it goes away", "Put them back in the water to recompress", "Give oxygen straight away, call emergency services and DAN, and keep them lying down and warm", "Give them a hot shower and fluids"],
      why: "Treat it as DCI: oxygen first, then emergency services and DAN, keep them lying down and warm, write down the dive and repeat the neuro check." },
    { id: "q30", page: "contingency", q: "Your right post regulator starts free flowing at 120 ft. What do you do?",
      o: ["Breathe the necklace, shut the right post, signal your team and end the dive", "Close the isolator and keep breathing the long hose", "Shut the left post", "Feather the purge and carry on with the dive"],
      why: "Switch to the other regulator, shut the bad post and end the dive. Move toward your teammate in case you need their long hose." }
  ];
  const PASS = 0.9;
  const PASS_MARK = Math.ceil(QUESTIONS.length * PASS);
  const LETTERS = "ABCD";
  const SAVE = "ld-tech-test";   // answers in progress, kept if you move between pages

  const C = () => window.LDCloud;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pageLabel = (id) => { const P = (window.LDTechContent && window.LDTechContent.PAGES) || []; const p = P.find(x => x.id === id); return p ? (p.title || p.label) : id; };
  const fmtWhen = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + ", " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); };

  let el = null;
  const st = { mode: "intro", picked: {}, order: null, reviewOrder: null, result: null, past: null, pastFor: null, busy: false, error: "", staffView: false };
  try { const s = JSON.parse(sessionStorage.getItem(SAVE) || "null"); if (s && s.picked) { st.picked = s.picked; st.order = s.order || null; st.mode = "taking"; } } catch (e) { /* none saved */ }
  const keep = () => { try { if (st.mode === "taking") sessionStorage.setItem(SAVE, JSON.stringify({ picked: st.picked, order: st.order })); else sessionStorage.removeItem(SAVE); } catch (e) { /* private mode */ } };
  const answered = () => QUESTIONS.filter(q => Number.isInteger(st.picked[q.id])).length;
  // Answer choices are shuffled for each attempt. The radio values stay the original option numbers, so the key in schema.sql still matches.
  function shuffled() {
    const o = {};
    QUESTIONS.forEach(q => { const a = q.o.map((x, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } o[q.id] = a; });
    return o;
  }
  const orderOf = (q, order) => (order && Array.isArray(order[q.id]) && order[q.id].length === q.o.length) ? order[q.id] : q.o.map((x, i) => i);
  const resultParam = () => { const m = /[?&]result=(\d+)/.exec(location.search); return m ? m[1] : ""; };

  // ---------- data ----------
  async function loadPast() {
    const c = C();
    if (!c || !c.client || !c.user) { st.past = []; return; }
    st.pastFor = c.user.id;
    const r = await c.client.from("tech_test_results").select("id,taken_at,score,total,passed").eq("user_id", c.user.id).order("taken_at", { ascending: false }).limit(20);
    st.past = r.error ? null : r.data || [];
    if (r.error) st.error = /tech_test_results|relation|schema cache/i.test(r.error.message || "") ? "setup" : "";
  }
  async function openResult(id) {
    const c = C(); st.busy = true; draw();
    const r = await c.client.from("tech_test_results").select("*").eq("id", id).maybeSingle();
    st.busy = false;
    if (r.error || !r.data) { st.error = r.error ? c.explain(r.error) : "That test result wasn't found, or it isn't yours to see."; st.mode = "intro"; draw(); return; }
    st.result = r.data; st.reviewOrder = null; st.staffView = !!(c.user && r.data.user_id !== c.user.id); st.mode = "review"; st.error = ""; draw();
    if (st.staffView) {   // put the student's name on it
      const m = await c.client.rpc("member_directory").then(x => x, () => ({ error: true }));
      const who = !m.error && (m.data || []).find(a => a.id === r.data.user_id);
      if (who) { st.result.who = who.full_name || who.email || ""; draw(); }
    }
  }
  async function submit() {
    const c = C();
    if (answered() < QUESTIONS.length) { st.error = `Answer all ${QUESTIONS.length} questions first. ${QUESTIONS.length - answered()} to go.`; draw(); return; }
    st.busy = true; st.error = ""; draw();
    let r;
    try { r = await c.client.rpc("submit_tech_test", { picked: st.picked }); } catch (e) { r = { error: e }; }
    st.busy = false;
    if (r.error) {
      st.error = /submit_tech_test|function|schema cache/i.test(r.error.message || "") && !/open for your account|Log in/i.test(r.error.message || "")
        ? "The test can't be marked yet: the latest supabase/schema.sql needs to be run in Supabase. Your answers are kept on this device."
        : "Not saved. " + c.explain(r.error) + " Your answers are kept on this device.";
      draw(); return;
    }
    st.result = r.data; st.staffView = false; st.mode = "review"; st.reviewOrder = st.order; st.picked = {}; st.order = null; keep();
    st.past = null; draw(); await loadPast(); draw();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- views ----------
  function pastList() {
    if (st.past === null) return st.error === "setup" ? `<p class="hint">Saved results show here once the latest <code>supabase/schema.sql</code> has been run.</p>` : "";
    if (!st.past.length) return `<p class="hint">You haven't taken the test yet.</p>`;
    const best = st.past.some(x => x.passed);
    return `${best ? `<p class="tt-badge pass">Passed</p>` : ""}<ul class="tt-past">${st.past.map(x => `<li>
        <span class="tt-pill ${x.passed ? "pass" : "fail"}">${x.passed ? "Pass" : "Not yet"}</span>
        <b>${x.score} / ${x.total}</b> <span class="hint">${Math.round(x.score / x.total * 100)}% · ${esc(fmtWhen(x.taken_at))}</span>
        <button class="linkbtn" data-tt="open" data-id="${x.id}">Review</button></li>`).join("")}</ul>`;
  }
  function intro() {
    return `<h2 class="sec">How it works</h2>
      <ul><li>${QUESTIONS.length} multiple choice questions from every part of Elements of Technical Diving: gear, pre dive checks, gas, buoyancy, skills, planning, gases, deco and safety.</li>
        <li>You need <b>90%</b> to pass: ${PASS_MARK} out of ${QUESTIONS.length}.</li>
        <li>Your result is saved to your account, and your instructor can see it.</li>
        <li>When you finish, we go through every answer with you, with a link back to the lesson.</li>
        <li>Didn't pass? Read the lessons you missed and take it again.</li></ul>
      <div class="row-actions"><button class="btn primary" data-tt="start">${Object.keys(st.picked).length ? "Carry on with the test" : "Start the test"}</button></div>
      <h2 class="sec">Your results</h2>${pastList()}`;
  }
  function taking() {
    const n = answered();
    return `<p class="hint">Pick one answer for each question, then hand it in at the bottom.</p>
      <ol class="tt-qs">${QUESTIONS.map((q, i) => `<li class="tt-q${Number.isInteger(st.picked[q.id]) ? " done" : ""}" id="tt-${q.id}">
        <fieldset><legend><span class="tt-n">${i + 1}.</span> ${esc(q.q)}</legend>
          ${orderOf(q, st.order).map((j, pos) => `<label class="tt-opt"><input type="radio" name="${q.id}" value="${j}"${st.picked[q.id] === j ? " checked" : ""}><span class="tt-l">${LETTERS[pos]}</span><span>${esc(q.o[j])}</span></label>`).join("")}
        </fieldset></li>`).join("")}</ol>
      <p class="tt-progress" role="status"><b>${n}</b> of ${QUESTIONS.length} answered</p>
      ${st.error ? `<p class="acct-note bad" role="alert">${esc(st.error)}</p>` : ""}
      <div class="row-actions"><button class="btn primary" data-tt="submit"${st.busy ? " disabled" : ""}>${st.busy ? "Marking…" : "Hand in my test"}</button>
        <button class="btn" data-tt="later"${st.busy ? " disabled" : ""}>Finish later</button></div>
      <p class="hint">Your answers are kept on this device until you hand it in, so you can check a lesson and come back.</p>`;
  }
  function review() {
    const r = st.result, a = r.answers || {};
    const pct = Math.round(r.score / r.total * 100);
    const wrong = QUESTIONS.filter(q => a[q.id] && a[q.id].a !== a[q.id].c);
    const banner = r.passed
      ? `<div class="tt-banner pass"><b>${st.staffView ? "Passed" : "You passed!"}</b><span>${r.score} out of ${r.total} (${pct}%). The pass mark is 90%.</span></div>`
      : `<div class="tt-banner fail"><b>${st.staffView ? "Not passed yet" : "Not quite yet"}</b><span>${r.score} out of ${r.total} (${pct}%). You need ${PASS_MARK} (90%) to pass.</span></div>`;
    const missed = wrong.length ? `<h2 class="sec">${st.staffView ? "Lessons to go over" : "Lessons to read again"}</h2><ul class="tt-missed">${[...new Set(wrong.map(q => q.page))].map(p => `<li><a href="tech-diving.html#${esc(p)}">${esc(pageLabel(p))}</a></li>`).join("")}</ul>` : "";
    return `${st.staffView ? `<p class="hint">${r.who ? `<b>${esc(r.who)}</b> · ` : ""}Taken ${esc(fmtWhen(r.taken_at))}</p>` : `<p class="hint">Taken ${esc(fmtWhen(r.taken_at))}. Saved to your account.</p>`}
      ${banner}${missed}
      <h2 class="sec">Going through the answers</h2>
      <ol class="tt-qs tt-review">${QUESTIONS.map((q, i) => {
        const g = a[q.id];
        if (!g) return `<li class="tt-q"><p class="tt-qtext"><span class="tt-n">${i + 1}.</span> ${esc(q.q)}</p><p class="hint">This question wasn't in that version of the test.</p></li>`;
        const ok = g.a === g.c;
        return `<li class="tt-q ${ok ? "right" : "wrong"}"><p class="tt-qtext"><span class="tt-n">${i + 1}.</span> ${esc(q.q)} <span class="tt-pill ${ok ? "pass" : "fail"}">${ok ? "Right" : "Wrong"}</span></p>
          <ul class="tt-opts">${orderOf(q, st.reviewOrder).map((j, pos) => `<li class="${j === g.c ? "is-correct" : ""}${j === g.a && !ok ? " is-picked" : ""}"><span class="tt-l">${LETTERS[pos]}</span><span>${esc(q.o[j])}</span>
            ${j === g.c ? `<em>Correct answer</em>` : ""}${j === g.a ? `<em>${st.staffView ? "Their answer" : "Your answer"}</em>` : ""}</li>`).join("")}</ul>
          <p class="tt-why"><b>Why:</b> ${esc(q.why)} <a href="tech-diving.html#${esc(q.page)}">Read: ${esc(pageLabel(q.page))}</a></p></li>`;
      }).join("")}</ol>
      <div class="row-actions">${st.staffView ? `<a class="btn" href="index.html#students">Back to Student accounts</a>` : `<button class="btn primary" data-tt="start">${r.passed ? "Take it again" : "Try again"}</button>`}
        <button class="btn" data-tt="intro">${st.staffView ? "My own test page" : "All my results"}</button></div>`;
  }

  function draw() {
    if (!el) return;
    const c = C();
    if (st.busy && st.mode !== "taking") { el.innerHTML = `<p class="hint">Loading…</p>`; return; }
    if (!c || !c.configured || !c.client) { el.innerHTML = `<p class="hint">The test needs student logins, which aren't set up on this copy of the site.</p>`; return; }
    if (!c.user) { el.innerHTML = `<p>Log in to take the test. Your result is saved to your account.</p><div class="row-actions"><a class="btn primary" href="account.html#then=tech-diving">Log in</a></div>`; return; }
    el.innerHTML = st.mode === "taking" ? taking() : st.mode === "review" && st.result ? review() : intro();
  }

  // ---------- events ----------
  function onClick(e) {
    const b = e.target.closest("[data-tt]");
    if (!b || !el || !el.contains(b)) return;
    const act = b.dataset.tt;
    if (act === "start") { st.mode = "taking"; st.error = ""; if (!st.order) st.order = shuffled(); keep(); draw(); el.scrollIntoView({ behavior: "smooth", block: "start" }); }
    if (act === "later") { st.mode = "intro"; st.error = ""; try { sessionStorage.setItem(SAVE, JSON.stringify({ picked: st.picked, order: st.order })); } catch (x) { /* private mode */ } draw(); }
    if (act === "submit") submit();
    if (act === "open") openResult(b.dataset.id);
    if (act === "intro") {
      st.mode = "intro"; st.result = null; st.staffView = false; st.error = "";
      if (resultParam()) history.replaceState(null, "", location.pathname + location.hash);
      draw(); if (st.past === null) loadPast().then(draw);
    }
  }
  function onChange(e) {
    const t = e.target;
    if (!el || !el.contains(t) || t.type !== "radio") return;
    st.picked[t.name] = Number(t.value); keep();
    const li = t.closest(".tt-q"); if (li) li.classList.add("done");
    const p = el.querySelector(".tt-progress b"); if (p) p.textContent = answered();
  }
  document.addEventListener("click", onClick);
  document.addEventListener("change", onChange);

  window.LDTechTest = {
    QUESTIONS, PASS_MARK,
    mount(node) {
      el = node; draw();
      const c = C(); if (!c || !c.user) return;
      const rid = resultParam();
      if (rid && !(st.result && String(st.result.id) === rid)) { openResult(rid); return; }
      if (st.pastFor !== c.user.id) { st.past = null; loadPast().then(draw); }
    }
  };
})();
