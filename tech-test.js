/* Limitless Diving — Elements of Technical Diving test (tech-diving.html#test).
   A bank of 60 multiple choice questions. Each attempt the server draws 30 (at least one from every tab) in a random order,
   and the answer choices are shuffled too. 90% (27 of 30) passes.
   The answer key is NOT in this file: it lives in tech_test_key() in supabase/schema.sql, which grades the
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
      why: "Switch to the other regulator, shut the bad post and end the dive. Move toward your teammate in case you need their long hose." },
    { id: "q31", page: "dir", q: "Which of these is a core idea behind DIR?",
      o: ["Every diver sets up their gear to suit themselves", "Everyone on the team is set up the same way, so anyone can find a teammate's gas, light or valve in the dark", "Adding a long hose to any rig makes it DIR", "Carry a spare of everything in case it's needed"],
      why: "Standard across the team. A matched rig means anyone can find a teammate's gear by feel." },
    { id: "q32", page: "dir", q: "A diver keeps adding gadgets because they struggle to hold position over the bottom. What would DIR say?",
      o: ["Good idea, more gear means more options", "Get a bigger wing", "Never substitute equipment for skill: work on buoyancy and trim", "Switch to a split fin"],
      why: "Extra gear is often a patch for a missing skill. Fix the skill." },
    { id: "q33", page: "exposure", q: "What should the layer next to your skin under a drysuit be?",
      o: ["A wicking layer, never cotton", "A cotton T-shirt", "A thick high-loft fleece", "Nothing, the drysuit keeps you dry"],
      why: "A wicking layer moves moisture away. Cotton holds water and chills you." },
    { id: "q34", page: "exposure", q: "How should a drysuit dump valve perform compared with the inflator?",
      o: ["About the same rate", "Slower, so you don't vent too much", "It doesn't matter if you use the wing", "It should vent faster than the inflator can fill"],
      why: "If the inflator sticks on, the dump must be able to keep up." },
    { id: "q35", page: "backplate", q: "With your eyes closed, you hold one arm out level and reach across your chest. Where should your thumb land?",
      o: ["On your necklace regulator", "On the opposite chest D-ring", "On your wing inflator", "On the opposite shoulder strap buckle"],
      why: "If you land high or low, move the D-ring." },
    { id: "q36", page: "backplate", q: "What's the most common mistake when fitting a harness?",
      o: ["Making it too tight", "Making it too loose", "Putting the buckle on the right", "Trimming the webbing at the end"],
      why: "Snug and stable, not a corset. Too tight is the usual mistake." },
    { id: "q37", page: "wing", q: "Can you use a doubles wing on a single tank?",
      o: ["Yes, bigger is always safer", "Yes, if you add a weight belt", "No. It's too wide, wraps around the tank, traps gas and makes your lift unpredictable", "Only in salt water"],
      why: "Buy the wing for the tanks you dive." },
    { id: "q38", page: "regulators", q: "How is the long hose routed from the first stage?",
      o: ["Over the right shoulder and straight to your mouth", "Down the right side, under the canister, diagonally across the chest from right to left, behind the neck and into your mouth", "Down the left side and across your waist", "Under the left arm to a chest D-ring"],
      why: "That routing lets you deploy it without thinking and stow it again quickly." },
    { id: "q39", page: "regulators", q: "Where does your SPG go?",
      o: ["Clipped to the left hip D-ring on a 24 in hose", "Clipped to the right chest D-ring", "In the right thigh pocket", "Loose, on a 36 in hose"],
      why: "Short hose, 3/4 in bolt snap, left hip D-ring." },
    { id: "q40", page: "fins", q: "Why avoid plastic ratchet buckles on fin straps?",
      o: ["They're too heavy", "They make the fin too stiff", "They're hard to adjust with dry gloves", "They snag line and break, usually right before the dive"],
      why: "Use simple straps, ideally stainless spring straps." },
    { id: "q41", page: "manifolds", q: "Your teammate signals a leak on your \"right side\". Whose right?",
      o: ["Theirs", "Whichever side faces the surface", "Yours, the diver's own right", "The side nearer the line"],
      why: "Right and left always mean the diver's right and left." },
    { id: "q42", page: "assembly", q: "How tight should you make the tank band nuts in the end?",
      o: ["As tight as you can get them", "Snug, then about one and a half to two more turns", "Finger tight only", "Loose enough to slide"],
      why: "Tanks swell when filled. Overtightening can snap a bolt." },
    { id: "q43", page: "weighting", q: "Your feet keep floating up. What's usually the real fix?",
      o: ["Fix the fit: gas trapped in the boots or a suit too big in the legs", "Add ankle weights", "Use split fins", "Dive heavier"],
      why: "Ankle weights just cover up the problem." },
    { id: "q44", page: "compass", q: "Where does the compass go?",
      o: ["Right wrist", "Clipped to the right chest D-ring", "In the left pocket", "Left wrist, side window facing you"],
      why: "Computer right wrist, compass left wrist." },
    { id: "q45", page: "smb", q: "Where's your small SMB?",
      o: ["Under bungee at the base of the plate", "Right thigh pocket, already clipped to its spool", "Left thigh pocket with the safety spool", "Clipped to the rear D-ring"],
      why: "The large SMB goes on the plate; the small one with its spool in the right pocket." },
    { id: "q46", page: "reels", q: "Where does the primary reel go?",
      o: ["On the rear D-ring of the crotch strap", "On the left chest D-ring", "In the right thigh pocket", "On the left hip D-ring"],
      why: "Clip it on the rear crotch strap D-ring with the double-ender snapped down through the top." },
    { id: "q47", page: "predive", q: "What three things does every pre dive check cover?",
      o: ["Weather, boat and buddy", "Plan, gas and gear", "Depth, time and deco", "Mask, fins and regulator"],
      why: "Every agency's check covers the plan, the gas and the gear." },
    { id: "q48", page: "predive-gue", q: "In what order do the three final checks go?",
      o: ["Bubble check, flow check, S drill", "S drill, bubble check, flow check", "Flow check, bubble check, S drill", "Any order the team likes"],
      why: "Flow first (the tanks must be open), bubbles after every valve is touched, long hose last." },
    { id: "q49", page: "gas", q: "How many cubic feet are in an AL80 at 1,800 psi?",
      o: ["36 ft³", "45 ft³", "60 ft³", "72 ft³"],
      why: "1,800 ÷ 100 = 18, and 18 × 2.5 (the AL80 tank factor) = 45 ft³." },
    { id: "q50", page: "turn", q: "Double AL80s filled to 3,000 psi, team minimum gas 900 psi, rule of thirds. What's your turn pressure?",
      o: ["2,000 psi", "2,100 psi", "2,300 psi", "2,600 psi"],
      why: "Usable = 3,000 − 900 = 2,100. A third is 700, so turn at 3,000 − 700 = 2,300 psi." },
    { id: "q51", page: "balanced", q: "What's the right amount of weight?",
      o: ["Enough to sink easily at the start of the dive", "The most you can carry comfortably", "Whatever your buddy uses", "The least that lets you hold your last stop on nearly empty tanks, and no more than you can swim up without a wing"],
      why: "Weight for the end of the dive, then check you can live with a wing failure at the start." },
    { id: "q52", page: "basicskills", q: "You're flooding your mask and water keeps coming in. What are you probably doing?",
      o: ["Pulling the bottom of the mask away from your face", "Looking slightly up", "Exhaling through your nose", "Pressing the top of the mask to your forehead"],
      why: "Press the top to your forehead, look slightly up and exhale gently through your nose." },
    { id: "q53", page: "awareness", q: "What three areas do you keep track of during a dive?",
      o: ["Depth, time and gas", "Equipment, environment and team", "Boat, buddy and bottom", "Lights, line and logbook"],
      why: "Equipment, environment and team, checked on a rhythm." },
    { id: "q54", page: "inert", q: "What's the deepest equivalent narcotic depth (END) we plan for?",
      o: ["60 ft", "130 ft", "100 ft", "It depends only on the gas, not the depth"],
      why: "Plan an END of 100 ft or less, and shallower for a hard dive." },
    { id: "q55", page: "mixes", q: "What goes on a nitrox cylinder label?",
      o: ["Only the oxygen percentage", "The fill station's name and the price", "The oxygen % (to one decimal), the MOD, your initials and the date you analyzed it", "The tank's hydro date"],
      why: "Analyze it yourself every dive, then label it." },
    { id: "q56", page: "deco", q: "Why is every dive a decompression dive?",
      o: ["Because every computer shows a deco stop", "Because you always take on gas going down and give it off coming up", "Because of the safety stop", "It isn't: only dives past 100 ft are"],
      why: "The only question is whether you need stops on the way up." },
    { id: "q57", page: "decomodels", q: "Your computer floods at your first stop. What now?",
      o: ["Go straight to the surface", "Borrow your teammate's computer", "Guess the stops from memory", "Signal, stay with your teammate's depth and time, finish on your wet notes schedule and add time at the deeper stops"],
      why: "That's why the plan goes in your wet notes." },
    { id: "q58", page: "signals", q: "In zero visibility your teammate squeezes your arm. What does it mean?",
      o: ["Stop", "Go forward", "Back up", "Emergency"],
      why: "Push = forward, pull = back up, squeeze = stop, five or more tugs = emergency." },
    { id: "q59", page: "stress", q: "You realize you're breathing hard and only watching your SPG. What do you do?",
      o: ["Swim faster toward the exit", "Stop, hover, breathe slowly, then look around, find your team and think", "Inflate your wing", "Keep watching the SPG"],
      why: "Stop, breathe, think, act." },
    { id: "q60", page: "contingency", q: "Your wing inflator sticks on. What do you do?",
      o: ["Hold the deflate button and keep diving", "Swim down hard", "Dump gas, pull off the inflator hose, inflate by mouth if needed and end the dive", "Close the isolator"],
      why: "Disconnect the hose to stop the gas, then end the dive." }
  ];
  const PASS = 0.9;
  const SIZE = 30;                       // questions per attempt, drawn by start_tech_test() in schema.sql
  const PASS_MARK = Math.ceil(SIZE * PASS);
  const byQ = {}; QUESTIONS.forEach(q => { byQ[q.id] = q; });
  const LETTERS = "ABCD";
  const SAVE = "ld-tech-test";   // answers in progress, kept if you move between pages

  const C = () => window.LDCloud;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pageLabel = (id) => { const P = (window.LDTechContent && window.LDTechContent.PAGES) || []; const p = P.find(x => x.id === id); return p ? (p.title || p.label) : id; };
  const fmtWhen = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + ", " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); };

  let el = null;
  const st = { mode: "intro", picked: {}, ids: null, order: null, reviewOrder: null, result: null, past: null, pastFor: null, busy: false, error: "", staffView: false };
  try { const s = JSON.parse(sessionStorage.getItem(SAVE) || "null"); if (s && s.picked && Array.isArray(s.ids)) { st.picked = s.picked; st.ids = s.ids; st.order = s.order || null; st.mode = "taking"; } } catch (e) { /* none saved */ }
  const keep = () => { try { if (st.mode === "taking") sessionStorage.setItem(SAVE, JSON.stringify({ picked: st.picked, ids: st.ids, order: st.order })); else sessionStorage.removeItem(SAVE); } catch (e) { /* private mode */ } };
  const drawn = () => (st.ids || []).map(id => byQ[id]).filter(Boolean);
  const answered = () => drawn().filter(q => Number.isInteger(st.picked[q.id])).length;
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
    st.result = r.data; st.reviewOrder = null; st.reviewIds = null; st.staffView = !!(c.user && r.data.user_id !== c.user.id); st.mode = "review"; st.error = ""; draw();
    if (st.staffView) {   // put the student's name on it
      const m = await c.client.rpc("member_directory").then(x => x, () => ({ error: true }));
      const who = !m.error && (m.data || []).find(a => a.id === r.data.user_id);
      if (who) { st.result.who = who.full_name || who.email || ""; draw(); }
    }
  }
  async function submit() {
    const c = C();
    const qs = drawn();
    if (answered() < qs.length) { st.error = `Answer all ${qs.length} questions first. ${qs.length - answered()} to go.`; draw(); return; }
    st.busy = true; st.error = ""; draw();
    let r;
    try { const picked = {}; qs.forEach(q => { picked[q.id] = st.picked[q.id]; });
      r = await c.client.rpc("submit_tech_test", { picked }); } catch (e) { r = { error: e }; }
    st.busy = false;
    if (r.error) {
      st.error = /submit_tech_test|function|schema cache/i.test(r.error.message || "") && !/open for your account|Log in/i.test(r.error.message || "")
        ? "The test can't be marked yet: the latest supabase/schema.sql needs to be run in Supabase. Your answers are kept on this device."
        : "Not saved. " + c.explain(r.error) + " Your answers are kept on this device.";
      draw(); return;
    }
    st.result = r.data; st.staffView = false; st.mode = "review"; st.reviewOrder = st.order; st.reviewIds = st.ids; st.picked = {}; st.ids = null; st.order = null; keep();
    st.past = null; draw(); await loadPast(); draw();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // A new attempt: the server picks 30 of the bank (at least one from every tab) and remembers which, so it marks exactly those.
  async function start() {
    const c = C();
    if (st.ids && st.ids.length) { st.mode = "taking"; st.error = ""; keep(); draw(); el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    st.busy = true; st.error = ""; st.mode = "intro"; draw();
    let r;
    try { r = await c.client.rpc("start_tech_test"); } catch (e) { r = { error: e }; }
    st.busy = false;
    const ids = !r.error && Array.isArray(r.data) ? r.data.filter(id => byQ[id]) : [];
    if (r.error || !ids.length) {
      st.error = r.error && /start_tech_test|function|schema cache/i.test(r.error.message || "") && !/open for your account|Log in/i.test(r.error.message || "")
        ? "The test isn't set up yet: the latest supabase/schema.sql needs to be run in Supabase."
        : "The test couldn't start. " + (r.error ? c.explain(r.error) : "Try again in a moment.");
      draw(); return;
    }
    st.ids = ids; st.picked = {}; st.order = shuffled(); st.mode = "taking"; keep(); draw();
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
      <ul><li>${SIZE} multiple choice questions from every part of Elements of Technical Diving: gear, pre dive checks, gas, buoyancy, skills, planning, gases, deco and safety.</li>
        <li>Each attempt picks ${SIZE} questions from a bank of ${QUESTIONS.length}, so a retake won't be the same test.</li>
        <li>You need <b>90%</b> to pass: ${PASS_MARK} out of ${SIZE}.</li>
        <li>Your result is saved to your account, and your instructor can see it.</li>
        <li>When you finish, we go through every answer with you, with a link back to the lesson.</li>
        <li>Didn't pass? Read the lessons you missed and take it again.</li></ul>
      <div class="row-actions"><button class="btn primary" data-tt="start">${st.ids ? "Carry on with the test" : "Start the test"}</button></div>
      ${st.error && st.error !== "setup" ? `<p class="acct-note bad" role="alert">${esc(st.error)}</p>` : ""}
      <h2 class="sec">Your results</h2>${pastList()}`;
  }
  function taking() {
    const n = answered();
    return `<p class="hint">Pick one answer for each question, then hand it in at the bottom.</p>
      <ol class="tt-qs">${drawn().map((q, i) => `<li class="tt-q${Number.isInteger(st.picked[q.id]) ? " done" : ""}" id="tt-${q.id}">
        <fieldset><legend><span class="tt-n">${i + 1}.</span> ${esc(q.q)}</legend>
          ${orderOf(q, st.order).map((j, pos) => `<label class="tt-opt"><input type="radio" name="${q.id}" value="${j}"${st.picked[q.id] === j ? " checked" : ""}><span class="tt-l">${LETTERS[pos]}</span><span>${esc(q.o[j])}</span></label>`).join("")}
        </fieldset></li>`).join("")}</ol>
      <p class="tt-progress" role="status"><b>${n}</b> of ${drawn().length} answered</p>
      ${st.error ? `<p class="acct-note bad" role="alert">${esc(st.error)}</p>` : ""}
      <div class="row-actions"><button class="btn primary" data-tt="submit"${st.busy ? " disabled" : ""}>${st.busy ? "Marking…" : "Hand in my test"}</button>
        <button class="btn" data-tt="later"${st.busy ? " disabled" : ""}>Finish later</button></div>
      <p class="hint">Your answers are kept on this device until you hand it in, so you can check a lesson and come back.</p>`;
  }
  function review() {
    const r = st.result, a = r.answers || {};
    const pct = Math.round(r.score / r.total * 100);
    const ids = st.reviewIds && st.reviewIds.every(id => a[id]) ? st.reviewIds : Object.keys(a).sort();
    const qs = ids.map(id => byQ[id] || { id, page: "home", q: "(This question has since been taken out of the bank.)", o: [], why: "" });
    const wrong = qs.filter(q => a[q.id].a !== a[q.id].c);
    const banner = r.passed
      ? `<div class="tt-banner pass"><b>${st.staffView ? "Passed" : "You passed!"}</b><span>${r.score} out of ${r.total} (${pct}%). The pass mark is 90%.</span></div>`
      : `<div class="tt-banner fail"><b>${st.staffView ? "Not passed yet" : "Not quite yet"}</b><span>${r.score} out of ${r.total} (${pct}%). You need ${PASS_MARK} (90%) to pass.</span></div>`;
    const missed = wrong.length ? `<h2 class="sec">${st.staffView ? "Lessons to go over" : "Lessons to read again"}</h2><ul class="tt-missed">${[...new Set(wrong.map(q => q.page))].map(p => `<li><a href="tech-diving.html#${esc(p)}">${esc(pageLabel(p))}</a></li>`).join("")}</ul>` : "";
    return `${st.staffView ? `<p class="hint">${r.who ? `<b>${esc(r.who)}</b> · ` : ""}Taken ${esc(fmtWhen(r.taken_at))}</p>` : `<p class="hint">Taken ${esc(fmtWhen(r.taken_at))}. Saved to your account.</p>`}
      ${banner}${missed}
      <h2 class="sec">Going through the answers</h2>
      <ol class="tt-qs tt-review">${qs.map((q, i) => {
        const g = a[q.id];
        const ok = g.a === g.c;
        return `<li class="tt-q ${ok ? "right" : "wrong"}"><p class="tt-qtext"><span class="tt-n">${i + 1}.</span> ${esc(q.q)} <span class="tt-pill ${ok ? "pass" : "fail"}">${ok ? "Right" : "Wrong"}</span></p>
          <ul class="tt-opts">${orderOf(q, st.reviewOrder).map((j, pos) => `<li class="${j === g.c ? "is-correct" : ""}${j === g.a && !ok ? " is-picked" : ""}"><span class="tt-l">${LETTERS[pos]}</span><span>${esc(q.o[j])}</span>
            ${j === g.c ? `<em>Correct answer</em>` : ""}${j === g.a ? `<em>${st.staffView ? "Their answer" : "Your answer"}</em>` : ""}</li>`).join("")}</ul>
          ${q.why ? `<p class="tt-why"><b>Why:</b> ${esc(q.why)} <a href="tech-diving.html#${esc(q.page)}">Read: ${esc(pageLabel(q.page))}</a></p>` : ""}</li>`;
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
    if (act === "start") start();
    if (act === "later") { st.mode = "intro"; st.error = ""; try { sessionStorage.setItem(SAVE, JSON.stringify({ picked: st.picked, ids: st.ids, order: st.order })); } catch (x) { /* private mode */ } draw(); }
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
    QUESTIONS, SIZE, PASS_MARK,
    mount(node) {
      el = node; draw();
      const c = C(); if (!c || !c.user) return;
      const rid = resultParam();
      if (rid && !(st.result && String(st.result.id) === rid)) { openResult(rid); return; }
      if (st.pastFor !== c.user.id) { st.past = null; loadPast().then(draw); }
    }
  };
})();
