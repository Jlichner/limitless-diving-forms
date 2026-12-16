/* Limitless Diving — Elements of tech diving: the lesson text for each tab (tech-diving.html).
   Summarised in our own words from "The Essentials of Diving: Dress for Success" by Dan MacKay (2004),
   with notes where today's gear has moved on. The Pre dive check pages summarise NAUI (ODIGTML), TDI (START) and GUE (EDGE). Edit the words here; tech-diving.js draws the pages.
   Each page: id (used in the address, tech-diving.html#id), label (tab name), parent (for sub menus),
   title, lead, photo [file in photos/, alt text, focus], sections [[heading, html]], check [question, answer]. */
(function () {
  "use strict";

  const ul = (items) => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
  const ol = (items) => `<ol>${items.map(i => `<li>${i}</li>`).join("")}</ol>`;
  const note = (t, title) => `<div class="td-note"><b>${title || "Instructor's note"}</b><p>${t}</p></div>`;
  const today = (t) => `<div class="td-note today"><b>Gear today</b><p>${t}</p></div>`;

  // Jamie's trim infographic (photos/trim-infographic.webp, 1672 × 941). Opens full size when tapped.
  const trimPic = () => `<figure class="td-infographic"><a href="photos/trim-infographic.webp" target="_blank" rel="noopener"><img src="photos/trim-infographic.webp" width="1672" height="941" loading="lazy"
      alt="The trim position: a diver flat on the horizontal trim line with head up and eyes forward, tanks high on the back, back arched, flat from chest to knees, knees bent with lower legs up, fins flat with soles up. Panels: why flat, acceptable angles (plus or minus 15 degrees recreational, plus or minus 5 degrees technical, head to knees), balance, and practice."></a>
      <figcaption>Tap the picture to open it full size.</figcaption></figure>`;

  /* Our own manifold drawing, seen from behind the tanks (the way you wear them).
     o = { r, i, l } marks the right post, isolator or left post closed; big = labelled version; cap = caption html.
     Blue pipes carry gas; grey dashed ones don't. A regulator is live when its post is open (its own tank always feeds its post). */
  function manifoldFig(o) {
    const L = 150, R = 490, Y = 150;
    const gasL = !o.l, gasR = !o.r;              // regulators
    const pipe = (x1, y1, x2, y2, on) => `<line class="mf-pipe${on ? " on" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    const knob = (x, y, w, h, shut) => `<rect class="mf-knob${shut ? " shut" : ""}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`;
    const outlet = (x, live) => `<circle class="mf-din${live ? " on" : ""}" cx="${x}" cy="92" r="15"/>`;
    const lab = (x, y, t, a) => `<text class="mf-lab" x="${x}" y="${y}" text-anchor="${a || "middle"}">${t}</text>`;
    const tank = (x) => `<path class="mf-tank" d="M${x - 80},320 V262 Q${x - 80},222 ${x - 30},214 H${x + 30} Q${x + 80},222 ${x + 80},262 V320"/>`;
    const svg = `<svg viewBox="${o.big ? "0 0 640 330" : "40 60 560 260"}" role="img" aria-label="Isolator manifold seen from behind: left post, isolator, right post${o.r ? ", right post closed" : ""}${o.i ? ", isolator closed" : ""}${o.l ? ", left post closed" : ""}">
      ${tank(L)}${tank(R)}
      ${o.big ? lab(L, 290, "Left tank") + lab(R, 290, "Right tank") : ""}
      <rect class="mf-body" x="${L - 22}" y="100" width="44" height="116" rx="8"/><rect class="mf-body" x="${R - 22}" y="100" width="44" height="116" rx="8"/>
      <rect class="mf-body" x="${L + 22}" y="${Y - 13}" width="${R - L - 44}" height="26" rx="4"/>
      <rect class="mf-body" x="294" y="118" width="52" height="64" rx="8"/>
      ${pipe(L, 214, L, Y, true)}${pipe(R, 214, R, Y, true)}
      ${pipe(L, Y, L, 108, gasL)}${pipe(R, Y, R, 108, gasR)}
      ${pipe(L, Y, 312, Y, true)}${pipe(328, Y, R, Y, true)}${o.i ? "" : pipe(312, Y, 328, Y, true)}
      ${o.i ? `<line class="mf-seat" x1="320" y1="${Y - 11}" x2="320" y2="${Y + 11}"/>` : ""}
      ${knob(L - 82, Y - 16, 46, 32, o.l)}<rect class="mf-body" x="${L - 38}" y="${Y - 6}" width="18" height="12"/>
      ${knob(R + 36, Y - 16, 46, 32, o.r)}<rect class="mf-body" x="${R + 20}" y="${Y - 6}" width="18" height="12"/>
      ${knob(300, 70, 40, 46, o.i)}<rect class="mf-body" x="314" y="112" width="12" height="8"/>
      ${outlet(L, gasL)}${outlet(R, gasR)}
      <circle class="mf-disk" cx="${L + 22}" cy="196" r="7"/><circle class="mf-disk" cx="${R - 22}" cy="196" r="7"/>
      ${o.big ? lab(L, 60, "Left post: necklace") + lab(R, 60, "Right post: long hose")
        + lab(L - 59, 192, "Valve") + lab(R + 59, 192, "Valve") + lab(320, 56, "Isolator")
        + lab(L + 34, 201, "Burst disk", "start") + lab(R - 34, 201, "Burst disk", "end")
        + lab(232, 124, "Barrel O-rings")
        + `<path class="mf-arrow" d="M${L + 8},206 V${Y + 4} H300"/><path class="mf-arrow" d="M${R - 8},206 V${Y + 4} H340"/>`
        : ""}
    </svg>`;
    return `<figure class="td-mf${o.big ? " big" : ""}">${svg}${o.cap ? `<figcaption>${o.cap}</figcaption>` : `<figcaption>Seen from behind, the way you wear it. Blue shows the gas path: each tank's gas goes up past its post valve into the bar, so it can always cross through the isolator.</figcaption>`}</figure>`;
  }

  const PAGES = [
    { id: "home", label: "Home" },

    { id: "dir", label: "DIR", title: "Doing It Right",
      lead: "DIR isn't a brand or a shopping list. It's a way of thinking about the dive, the team and the gear, so that every piece of equipment earns its place.",
      photo: ["david-trim", "Diver in a drysuit and harness holding flat trim in open water", "50% 40%"],
      sections: [
        ["Where it came from", `<p>DIR grew out of the Florida cave diving community in the late 1980s and early 1990s. Pioneers such as Sheck Exley, Bill Main and Parker Turner studied why cave divers were getting hurt, and found that too much gear, set up a different way by every diver, was part of the problem. The stripped-down style they used came to be called <i>Hogarthian</i>, after Bill "Hogarth" Main.</p>
          <p>George Irvine and Jarrod Jablonski took that equipment idea further and turned it into a whole approach to diving. Irvine, running the Woodville Karst Plain Project (WKPP), named it <b>Doing It Right</b>. Jablonski went on to found Global Underwater Explorers (GUE), which built its training around it.</p>`],
        ["The big ideas", ul([
          "<b>Only what you need.</b> Nothing more, nothing less. Extra gear is often a patch for a missing skill.",
          "<b>Never substitute equipment for skill.</b> A diver with good buoyancy doesn't need a helmet in a cave. They need awareness.",
          "<b>Standard across the team.</b> Everyone is set up the same way, so anyone can find a teammate's gas, light or valve in the dark.",
          "<b>Start from the mission.</b> Ask what the dive needs, then build the gear around it (top down), instead of bolting more onto a rec rig (bottom up).",
          "<b>Learn it right the first time.</b> You remember best what you learn first. Start with the right habits and there's nothing to unlearn later."])],
        ["Why everything goes where it goes", `<p>Picture a team on a long, deep wreck in cold water with current. They need doubles, at least two deco gases, primary and backup lights, scooters, drysuits and argon. Now follow one choice through:</p>
          ${ol(["The scooter is driven with the <b>right</b> hand.", "So the primary light is held in the <b>left</b> hand.", "So the bottom timer or computer goes on the <b>right</b> wrist, where the light can shine on it while you drive."])}
          <p>Each placement makes sense once you see the whole system. Think of it like the spokes on a bicycle wheel: take one or two out and the wheel stops being true. Adding a long hose to an otherwise random rig doesn't make it DIR.</p>`],
        ["Not just for cave divers", `<p>You don't have to dive deep or ride a scooter to get something out of this. A clean, consistent rig is easier to dive, easier to fix and safer to share air from, whether you're on a reef or on a stage at 70 feet. When something looks odd, ask two questions: <b>why does this piece belong where it is?</b> and <b>am I using gear to cover for a skill?</b></p>`]],
      check: ["Why does the primary light go in the left hand?", "Because the scooter is driven with the right hand. That in turn puts the bottom timer or computer on the right wrist, where the light can reach it."] },

    { id: "exposure", label: "Exposure", title: "Exposure protection",
      lead: "Your suit has two jobs: keep you warm for the whole dive and let you stay balanced in the water. Cold divers breathe more, think slower and decompress worse.",
      photo: ["reel-drysuit", "Diver in a drysuit with dry gloves running a reel", "50% 35%"],
      sections: [
        ["Why cold matters", ul([
          "Your gas use goes up as you lose heat.",
          "Heart rate and blood pressure rise as your body fights to stay warm.",
          "In very cold water, judging time, concentrating and short-term memory all suffer.",
          "Divers are poor judges of how cold they really are. If you're shivering, you're already in trouble.",
          "Being chilled can also change how well you off-gas on a decompression dive."])],
        ["Drysuit or wetsuit?", `<p>Water pulls heat from your body many times faster than air, so a drysuit, which keeps a layer of gas around you, wins for cold water and long dives. A wetsuit traps a thin layer of water that your body warms up. That's fine in warm water (above about 70°F / 21°C) and it's cheap and easy to fit.</p>
          <p>The catch with neoprene is Boyle's law. The tiny gas bubbles in the foam shrink as you go down: half their size at 33 ft (2 ATA), a third at 66 ft (3 ATA). You lose warmth <i>and</i> buoyancy at depth, so a diver weighted right at the surface can be badly overweighted on the bottom. That's why heavy steel tanks don't belong with a wetsuit.</p>`],
        ["Undergarments", `<p>The undergarment is what actually keeps you warm in a drysuit. A good one is worth more than a fancy shell.</p>
          ${ul(["Wicking layer next to the skin. <b>No cotton.</b>", "An insulating layer that still works when wet, such as Thinsulate.", "A breathable outer shell that moves moisture out to the suit.", "Low loft and a snug cut. High-loft fill traps gas that shifts around and messes with your trim.", "Layer up for colder water: add a fleece base layer, then an insulated vest."])}
          <p><b>Fit check:</b> put it on, have your buddy hold it down at your waist, and reach back to touch the back of your neck. You should reach as far as you can without it.</p>`],
        ["Drysuit: what to look for", ul([
          "Shell material that doesn't change buoyancy with depth (trilaminate, not crushed or thick neoprene).",
          "Front entry zipper that clears your harness waist strap and shoulder straps.",
          "Dump valve that vents faster than the inflator fills, placed so your body position controls it.",
          "Pockets on the outside of both thighs, just above the knee.",
          "Boots you can walk your entry in, with room for your thermal socks."])],
        ["Drysuit fit test", `<p>Wear every layer you'll dive in when you try it on or get measured. Then go through these positions. You should be able to do all of them, with no tight spots and no big bags of extra material:</p>
          ${ol(["Squat down into a ball.", "Stand tall and reach for the sky.", "Cross your arms in front of your chest and stack your elbows.", "Bend at the waist and touch your toes.", "Reach over your head and down your back as far as you can.", "Reach back and touch both tank valves."])}
          ${note("Never dive a drysuit without training. A suit that's never been used properly is a buoyancy problem waiting to happen. We'll set it up with you on the first dive.")}`],
        ["Hoods, gloves and the pee valve", ul([
          "<b>Hood:</b> good quality neoprene, a thinner face seal, a vent for trapped air, and seams that run beside the chin, not under it. Trim the face and neck to fit.",
          "<b>Wet gloves:</b> fine above about 70°F. Short cuffs that tuck over the suit; skip the long Velcro cuffs.",
          "<b>Dry gloves:</b> on a ring system that keeps your inner wrist seals, so a torn glove doesn't flood the suit. A short piece of line under the seal lets gas move into the glove.",
          "<b>Overboard discharge (pee) valve:</b> a real comfort and safety item on long cold dives. Keep the cap closed whenever it isn't in use."])]],
      check: ["Your wetsuit has lost how much of its volume at 66 feet?", "About two thirds. At 3 ATA the bubbles are a third of their surface size, so you've lost warmth and lift."] },

    { id: "backplate", label: "Backplate", title: "Backplate and harness",
      lead: "The backplate is the foundation the whole rig is built on: a stable platform for the tanks, ballast spread across your back, and a harness with D-rings right where your hands expect them.",
      photo: ["trim-wetsuit", "Diver with a single tank on a backplate gliding over a lake bottom", "50% 45%"],
      sections: [
        ["What to look for", ul([
          "Aluminum (lighter, for warm water and travel) or stainless steel (more ballast).",
          "One continuous piece of webbing. <b>No quick releases.</b> Buckles fail, and they fail at the worst time.",
          "Stainless hardware in the right places.",
          "Chest D-rings bent slightly outward, so they're easy to clip to.",
          "A crotch strap with a rear D-ring."])],
        ["How to fit it", `${ol([
          "Wear the exposure suit you'll dive in, with all of its layers. Switching from wet to dry may mean refitting.",
          "Loosen everything, put the plate on and center it on your spine, with the top of the plate just below the big bump at the base of your neck.",
          "Snug the shoulder straps evenly. Bend over at the waist: you should be able to slide a flat hand under each strap.",
          "Set the chest D-rings in the small hollow below your collarbone. Check: close your eyes, hold your arm out level, and reach across. Your thumb should land on the D-ring.",
          "Waistband snug just below your navel, buckle to the right. Slide your line cutter onto the waistband on the left side of the buckle, and your knife onto the right side, in front of where the light canister will sit.",
          "Run the crotch strap snug, but not tight. It holds the waistband down and centered.",
          "Set the rear D-ring on the crotch strap level with the bottom of your tanks.",
          "Don't trim any webbing until the fit is final."])}
          ${note("The most common mistake is making it too tight. Snug and stable, not a corset. Fitting is much easier with a buddy helping.")}`],
        ["Storage pack and the big SMB", `<p>A small pack on the bottom of the plate is a tidy place for your large SMB. On doubles, leave a bottom corner loose so you can reach the tank bolts. Two loops of bungee at the base of the plate work just as well. In a cave you don't need it, so take it off.</p>`]],
      check: ["Where should your thumb land when you reach across with your eyes closed?", "On the opposite chest D-ring. If you miss high or low, move the D-ring."] },

    { id: "wing", label: "Wing", title: "The wing",
      lead: "The wing gives you exactly the lift your tanks need, sitting behind you and out of the way so you can hold flat trim.",
      photo: ["trim-deck", "Diver in doubles holding flat trim over a sunken deck", "50% 50%"],
      sections: [
        ["What to look for", ul([
          "Low profile and sized to the tanks you use.",
          "A single bladder. Two bladders give you two things to manage and a way to fool yourself.",
          "Gas that can move freely in and out.",
          "A rear dump at the bottom left of the wing.",
          "<b>No pull dumps on the inflator hose.</b>",
          "A corrugated hose long enough to come over your left shoulder and put the inflator just below the left chest D-ring.",
          "Tough material and solid construction."])],
        ["One wing for singles and doubles?", `<p>Sadly, no. A single-tank wing is narrow, because a single tank is narrow. Put it on doubles and it can't inflate properly. A doubles wing on a single is too wide; it wraps around the tank, traps gas and makes your lift unpredictable. Buy the wing for the tanks you dive.</p>`],
        ["Setting it up", ul([
          "The wing is sandwiched between the backplate and the tank.",
          "<b>Single tank:</b> fit the single tank adapter, slide the wing over the bolts, then the plate. Lock washers and wing nuts, snugged down.",
          "<b>Doubles:</b> the wing goes straight onto the tank band bolts, with the plate on top.",
          "Hold the inflator under the left chest D-ring with a small loop of bungee, and keep the corrugated hose clipped close with retainers."])],
        ["Why the dump goes bottom left", `<p>With the dump low on the left, a rescuer holding a diver in trouble can vent their wing and control the ascent. Getting the plumbing in the same place on every diver is what makes team rescues work.</p>`]],
      check: ["Why skip pull-dumps on the inflator?", "They add a failure point and can vent gas when you don't want them to. The rear dump and the inflator's oral dump do the job."] },

    { id: "regulators", label: "Regulators", title: "Regulators and the long hose",
      lead: "Two good second stages, five hoses, and a routing you can deploy without thinking. This is the heart of the gas sharing system.",
      photo: ["regulator", "Close up of a regulator first stage", "50% 50%"],
      sections: [
        ["Picking regulators", `${ul([
          "Choose on performance and reliability. Today's good regulators are reliable enough that you don't need two different designs.",
          "<b>Balanced first stages.</b> An unbalanced one breathes harder as the tank empties.",
          "Second stages you can open without tools to clear debris.",
          "<b>DIN</b> everywhere: regulators and tank valves. The captured O-ring is more secure, lower profile and easier to configure. Mixing DIN and yoke on a team breaks the swap-anything rule."])}`],
        ["The five hoses", `<div class="td-table"><table>
          <thead><tr><th>Hose</th><th>Length</th><th>Job</th></tr></thead>
          <tbody>
          <tr><td>Primary (long hose)</td><td>7 ft (6 ft for shorter divers)</td><td>The regulator you breathe and donate</td></tr>
          <tr><td>Backup (necklace)</td><td>22 to 24 in</td><td>Sits under your chin on a bungee necklace</td></tr>
          <tr><td>Wing inflator</td><td>22 in</td><td>Low pressure, over the left shoulder</td></tr>
          <tr><td>SPG</td><td>24 in</td><td>High pressure, clipped to the left hip D-ring</td></tr>
          <tr><td>Drysuit inflator</td><td>to fit</td><td>Snug run to your suit valve</td></tr>
          </tbody></table></div>
          <p>These are starting points. Do a dry fit before buying. The necklace hose should let you turn your head fully to the left without pulling, but not be so long it covers the right chest D-ring.</p>`],
        ["Why you breathe the long hose", ul([
          "When someone is out of gas, you give them the regulator in your mouth. You <i>know</i> it's working and it's turned on.",
          "They get your best regulator, not a forgotten octopus full of sand.",
          "You breathe your necklace backup, which is right under your chin.",
          "Seven feet lets you swim one behind the other in tight spaces, and it's quick to stow again afterward."])],
        ["Routing the long hose", `${ol([
          "From the first stage, down the right side behind the wing (or alongside it).",
          "Under the light canister (or knife) on your right hip.",
          "Diagonally up across your chest from right to left.",
          "Behind your neck, from left to right, and into your mouth."])}
          <p>When you're breathing something else, such as a deco gas, clip the long hose's bolt snap to the right chest D-ring.</p>
          ${note("To donate, you just pass the regulator from your mouth and pop the necklace in. Practice it until it's boring.")}`],
        ["Which port gets what", `<p>Stand behind the tank with the regulator facing away from you, the way you'd wear it. On a single tank both second stages come off the <b>right</b> of the first stage; the SPG, wing inflator and drysuit hose come off the <b>left</b>. You need one high pressure port and four low pressure ports.</p>
          <p>On doubles, the long hose comes off the <b>right post</b>, and the necklace, SPG and wing inflator come off the <b>left post</b>.</p>`],
        ["The SPG", `<p>Your brain is your main gas management tool; the SPG confirms it. Pick something rugged, accurate and easy to read with a luminous face, take off the 36 in hose and the boot it came with, and put it on a 24 in hose. It clips to the left hip D-ring with a 3/4 in bolt snap. Small brass gauges are great for stage bottles.</p>`]],
      check: ["Out-of-gas diver in front of you. What do you hand them?", "The regulator in your mouth, on the long hose. Then you switch to your necklace backup."] },

    { id: "fins", label: "Fins", title: "Fins",
      lead: "The right fin lets you frog kick, back up and turn in place without stirring up the bottom. It's a trim tool as much as an engine.",
      photo: ["trim-wetsuit", "Diver gliding in trim, fins up in a frog kick position", "50% 50%"],
      sections: [
        ["What to look for", ul([
          "A short, broad, moderately stiff blade. The classic is the rubber jet-style fin.",
          "Simple strap attachment, ideally stainless spring straps.",
          "No plastic ratchet buckles. They snag line and break, usually right before the dive.",
          "Rubber fins are slightly negative, which helps your feet stay up in trim."])],
        ["Why not long or split fins?", `<p>Long thin blades and split fins are made for flutter kicking. They're hard or impossible to use for the frog kick, modified frog, helicopter turn and back kick you need in silty water, in wrecks and in caves.</p>`],
        ["How to fit them", ol([
          "Put on the drysuit or wetsuit boots you'll dive in.",
          "Your foot should slide in snugly, with little side-to-side play.",
          "Pull the strap up over the boot's fin retainer, if it has one.",
          "With rubber straps, tape the extra strap back on itself so there's nothing to catch line.",
          "Spring straps don't adjust, so buy the length that fits your boot."])],
        ["One pair for both suits?", `<p>Maybe not. Drysuit boots are much bigger than neoprene booties, so a fin pocket sized for your drysuit can be far too loose with a wetsuit. Many divers end up with two pairs.</p>`]],
      check: ["Name two kicks a split fin makes hard.", "Any two of: frog kick, modified frog kick, back kick, helicopter turn."] },

    { id: "tanks", label: "Tanks", title: "Tanks",
      lead: "Your tanks hold the gas, set a lot of your ballast and decide how you'll balance in the water. On a team, they also hold your buddy's emergency supply.",
      photo: ["wreck-truck", "Diver in doubles exploring a sunken truck", "60% 50%"],
      sections: [
        ["Choosing tanks", `<div class="td-table"><table>
          <thead><tr><th>Diving</th><th>A good starting point</th></tr></thead>
          <tbody>
          <tr><td>Single tank</td><td>Aluminum 80 (or a 12 L, 200 bar steel)</td></tr>
          <tr><td>Salt water in a wetsuit, or shallow cave</td><td>Twin aluminum 80s</td></tr>
          <tr><td>Drysuit and deeper technical dives</td><td>Twin steels, such as LP 104s or HP 100 to 130s</td></tr>
          </tbody></table></div>
          ${note("Your teammate is carrying your emergency gas, so everyone on a team should dive similar tanks. It makes gas planning and logistics simple.")}`],
        ["Rigging", ul([
          "Strip off extra stickers. Keep your name and the visual inspection (VIP) sticker.",
          "Singles get one DIN valve.",
          "Doubles: take off the tank boots, mark your name permanently, and put the VIP stickers low on the inside, where they're protected."])],
        ["In this section", `<p>Use the menu above for <a href="#manifolds">Manifolds</a>, <a href="#bands">Bands</a>, <a href="#weighting">Weighting</a> and step-by-step <a href="#assembly">Assembly</a> of a set of doubles.</p>`]],
      check: ["Why should everyone on the team dive similar tanks?", "Because your teammate's gas is your emergency supply. Matching tanks keeps gas planning simple and predictable."] },

    { id: "manifolds", label: "Manifolds", parent: "tanks", title: "Manifolds and valve failures",
      lead: "The manifold joins two tanks and gives you two separate first stages. Know how it works and what to close, and a leak costs you a dive, not your gas.",
      sections: [
        ["The parts", `${manifoldFig({ big: true })}
          <dl class="td-defs">
            <dt>Manifold system</dt><dd>Everything that delivers your gas: tanks, bands, manifold and regulators.</dd>
            <dt>Manifold</dt><dd>The metal piece itself: right post, left post and the isolator, with its three valves, burst disks and O-rings.</dd>
            <dt>Right post</dt><dd>Where the long hose (primary) regulator attaches, with its valve, burst disk and O-rings.</dd>
            <dt>Left post</dt><dd>The mirror image, where the necklace (backup) regulator attaches.</dd>
            <dt>Isolator</dt><dd>The center valve and the bar that joins the two posts.</dd>
            <dt>Valve</dt><dd>There are three. Each is a knob, a valve stem, its O-rings and a high pressure seat.</dd>
            <dt>Regulator</dt><dd>Everything from the DIN O-ring outward.</dd>
          </dl>
          ${note("Right and left always mean <em>the diver's</em> right and left. The right post is the one you touch reaching back over your right shoulder with your right hand. When your teammate says \"right side\", they mean yours, not theirs.", "Which side is which")}`],
        ["How the gas moves", `<p>Each post has a pipe that runs from its tank straight up into the bar, <b>past</b> the post valve. So closing a post valve only cuts off that post's regulator. Gas still flows from one tank to the other through the isolator. Closing the isolator is what splits your gas into two separate tanks.</p>
          <div class="td-states">
            ${manifoldFig({ cap: "<b>All open.</b> Both regulators breathe from both tanks." })}
            ${manifoldFig({ r: 1, cap: "<b>Right post closed.</b> The long hose is dead, but the necklace still has all your gas." })}
            ${manifoldFig({ i: 1, cap: "<b>Isolator closed.</b> Each regulator only has its own tank." })}
            ${manifoldFig({ r: 1, i: 1, cap: "<b>Right post and isolator closed.</b> A right side leak can only drain the right tank. The left tank is safe." })}
          </div>
          ${ul([
            "The left side works and fails exactly like the right side, just mirrored.",
            "For diving, every valve is turned all the way open (counterclockwise), but <b>never cranked hard</b>. A valve jammed open is very hard to shut underwater, where you have almost no leverage.",
            "<b>The isolator's weak spot:</b> the isolator seat can only seal one side of the bar. If the isolator's own stem O-ring fails, closing it saves the tank on the sealed side, and the other side keeps leaking. Which side is sealed depends on the maker. The only way to know for sure is to take the stem out and look at which side the seat closes, viewed from behind the tanks. Ask us and we'll check yours in the shop."])}`],
        ["What to look for", ul([
          "A simple <b>isolator manifold</b>: two posts and a center isolator valve.",
          "DIN outlets rated to 300 bar.",
          "Burst disks rated correctly for your tanks.",
          "Dual (twin barrel) O-rings on the isolator, so it can move a little under pressure and still seal.",
          "Skip older friction-sealed metal bushing designs. They're fragile and fussy to set up."])],
        ["Why an isolator?", `<p>Some divers use two separate tanks, or a straight bar with no isolator. The diving community has settled on the isolated manifold. Yes, the isolator adds a few possible leak points, but being able to shut it and keep half your gas when a post or regulator fails is worth far more.</p>`],
        ["Most leaks aren't the manifold", `<p>By far the most common problems are at the regulators: a free flow, a first stage O-ring that has unseated, or a loose or damaged hose. Real manifold failures are rarer, and the biggest cause is skipped maintenance. A manifold is full of moving O-rings under very high pressure, so have it serviced on the same schedule as your regulators.</p>
          <p><b>Three rules for any leak:</b></p>
          ${ol([
            "<b>Never work on a regulator or hose while it's pressurized.</b> You'll cut the O-ring and turn a fixable problem into one that isn't.",
            "<b>Take the time to think.</b> A rushed teammate can shut down both of your regulators. Always find out which regulator you're breathing before touching a valve.",
            "<b>Purge before you breathe it.</b> Check any regulator works before you put it in your mouth."])}`],
        ["Where's the leak?", `<p>Underwater you only need to answer two questions: <b>which side</b>, and <b>do the bubbles stop when that post is closed?</b> A teammate tells you the side with a tap on that shoulder or arm and the \"broken\" signal. The bubbles tell you the rest.</p>
          <div class="td-table"><table class="td-leak">
            <thead><tr><th></th><th>Bubbles stop when the post is closed</th><th>Bubbles keep going</th></tr></thead>
            <tbody>
            <tr><th scope="row">Right side</th><td><b>Right regulator.</b> Maybe fixable: an unseated first stage O-ring or loose hose. Not fixable: blown hose, blown O-ring, free flow.</td><td><b>Right side of the manifold.</b> Burst disk, tank neck O-ring, barrel O-ring or the valve. Never fixable underwater. Close the isolator.</td></tr>
            <tr><th scope="row">Left side</th><td><b>Left regulator.</b> Same list as the right.</td><td><b>Left side of the manifold.</b> Same list as the right. Close the isolator.</td></tr>
            </tbody></table></div>
          <p>A regulator problem, once handled, is bubble free. A manifold problem will keep bubbling until the tank on that side is empty. That's why closing the isolator matters: it saves the other half.</p>`],
        ["When it happens: your moves", `<ol class="td-flow">
            <li><b>Signal your team</b> and work out which side the leak is on. Not sure? Start on the right.</li>
            <li><b>Close that post.</b></li>
            <li><b>Purge it or breathe it dry</b>, switch to the other regulator if you need to, and clip off the dead one.</li>
            <li><b>Stop and listen.</b></li>
            <li class="split"><div><b>Bubbles stopped:</b> it's that regulator. Call your teammate in to look, and keep your awareness up.</div><div><b>Still bubbling:</b> they won't stop now. <b>Close the isolator</b> to save the other tank, and call your teammate in.</div></li>
            <li><b>Flow check</b> what you have left, check your gas, and decide with the team. Any manifold failure, or losing a regulator for good, ends the dive.</li>
          </ol>
          <p>Even if you guessed the wrong side, you've now protected half your gas. Your teammate will find the real problem and get you back on the good post. If you've done your valve drills and planned your gas properly, there's enough gas to get out.</p>`],
        ["Your teammate's moves", `${ol([
            "Move in to the diver the way the site allows, <b>ready to donate</b>, and stay aware of everything else.",
            "Watch while they work through it. Pay attention and you'll usually know the problem before they ask.",
            "When called in, <b>trace the hose from their mouth back to the manifold</b> so you know which regulator they're breathing.",
            "Check where the isolator and the other post valve are set.",
            "Then troubleshoot: open the closed post slowly, look for bubbles, fix what can be fixed (depressurize first), and tap their shoulder on that side with the \"broken\" signal if it can't be fixed."])}
          ${note("A diver has a left side leak, closes the right post and the isolator, and ends up breathing the necklace, which is leaking at the DIN wheel. The teammate swims in, sees the leaking left regulator, and shuts the left post. Now the diver has nothing to breathe. Never touch the valve feeding the regulator in their mouth until you've traced it.", "Why you trace the hose first")}`],
        ["Each failure, start to finish", `<div class="td-table td-wide"><table>
            <thead><tr><th>Failure</th><th>You</th><th>Teammate</th><th>You lose</th><th>Dive</th></tr></thead>
            <tbody>
            <tr><td><b>Right regulator, fixable</b><br><span class="hint">unseated O-ring, loose hose</span></td><td>Close right post, breathe the long hose dry, switch to the necklace, clip off the long hose.</td><td>Opens right post slowly. Bubbles? Closes it, purges, reseats or tightens, repressurizes. Shows you a good purge.</td><td>Nothing</td><td>Switch back, flow check, check gas. Can continue.</td></tr>
            <tr><td><b>Right regulator, not fixable</b><br><span class="hint">blown hose or O-ring, free flow</span></td><td>Same as above.</td><td>Opens slowly, confirms it can't be fixed, closes it again, taps your right shoulder, \"broken\".</td><td>Long hose</td><td>Flow check. End the dive.</td></tr>
            <tr><td><b>Right side of manifold</b><br><span class="hint">burst disk, neck or barrel O-ring, valve</span></td><td>Close right post, switch to the necklace. Still bubbling: close the isolator.</td><td>Checks the isolator is fully closed, confirms, taps your right shoulder.</td><td>Long hose and the right tank's gas</td><td>Flow check. End the dive. It bubbles until the right tank is empty.</td></tr>
            <tr><td><b>Left regulator, fixable</b></td><td>Move your light to a temporary hold, close left post, purge the necklace.</td><td>Opens left post slowly, fixes as on the right, shows you a good purge.</td><td>Nothing</td><td>Flow check, check gas. Can continue.</td></tr>
            <tr><td><b>Left regulator, not fixable</b></td><td>Same as above.</td><td>Confirms, closes left post, taps your left shoulder.</td><td>Necklace, SPG, drysuit inflator</td><td>Flow check. End the dive.</td></tr>
            <tr><td><b>Left side of manifold</b></td><td>Close left post. Still bubbling: close the isolator.</td><td>Checks the isolator, confirms, taps your left shoulder.</td><td>Necklace, SPG, drysuit inflator and the left tank's gas</td><td>Flow check. End the dive.</td></tr>
            <tr><td><b>Wrong side guessed</b></td><td>You closed one post and the isolator and it's still bubbling.</td><td>Confirms the leak is on the other side, opens the post you closed, purges that regulator and has you switch to it. Then handles the real failure as above and reopens the isolator if the manifold is fine.</td><td>Depends on the real failure</td><td>Flow check. End the dive.</td></tr>
            <tr><td><b>No idea where it's coming from</b></td><td colspan="4">Start with the right regulator drill and work through it until the problem is found and handled.</td></tr>
            </tbody></table></div>
          ${note("What hangs off each post decides what you lose. On our rig the wing inflator runs from the left post (see <a href=\"#regulators\">Regulators</a>). Some teams, GUE included, run it from the right post, so they lose wing inflation with the right side instead. Know your own rig.", "Check your hoses")}`],
        ["The valve drill (doubles)", `<p>The drill proves every valve is where it should be, that both regulators work, and that you can actually reach and turn every valve. Get your buoyancy and trim solid first. Signal a teammate to watch you; they get ready to donate and give you an OK.</p>
          <div class="td-drill">
            <div><b>Right post</b><span>close · purge · open</span></div>
            <div><b>Isolator</b><span>close · open</span></div>
            <div><b>Left post</b><span>close · purge · open</span></div>
            <div><b>Flow check</b><span>everything you carry</span></div>
          </div>
          ${ol([
            "Purge the necklace so you know you have somewhere to go.",
            "Right hand back: close the right post, signaling the team with your light.",
            "Breathe the long hose until it's empty, then take it out with your right hand and put the necklace in with your left.",
            "Clip the long hose to your right chest D-ring. Pause.",
            "Right hand back: open the right post all the way.",
            "Unclip the long hose, swap it back into your mouth. Pause.",
            "Right hand back: close the isolator while signaling with your light, then open it again. Pause.",
            "Move your light to a temporary hold in your right hand and signal. Left hand back: close the left post.",
            "Purge the necklace until it's empty.",
            "Left hand back: open the left post all the way, and purge the necklace to make sure it works.",
            "Light back to your left hand.",
            "Flow check everything, including stages, deco and drysuit bottles, and signal OK."])}
          <p>Right to left, every time. Go slowly at first: being right matters more than being fast. As a guide, aim for under three minutes at a recreational level, two minutes in early tech and cave training, and a minute or less once you're an experienced tech or cave diver. Practice on land too. A few minutes in the garage with your doubles on a bench is the cheapest training time you'll ever get.</p>`],
        ["The valve drill (single tank)", `<p>With a single tank you only have one gas source, so <b>never close the valve</b>. The drill shows you can find and turn it if it ever gets rolled shut. With a teammate watching and ready to donate: reach back with your right hand, find the valve, move it a little to show you can work it (without closing it), then flow check. There's no time target, but be quick about it. If it ever does get shut, you'll want it open fast.</p>`],
        ["Flow checks and awareness", `<p><b>Flow check</b> (reach back and confirm every valve is fully open):</p>
          ${ul(["Before the dive", "After S-drills and valve drills", "On a tech dive: when you reach the bottom, about every five minutes, and around the middle of the dive", "Any time your valves hit something solid, like a ceiling, a wreck or a teammate", "Any time you just want to be sure"])}
          ${ul([
            "<b>Roll-off:</b> after you donate your long hose, or if your primary suddenly gets hard to breathe, think \"has my post been rolled shut?\"",
            "<b>Isolator:</b> if your SPG isn't dropping as you breathe, your isolator may be closed and you're draining one tank."])}`],
        ["Inside a post valve", `<p>You don't need to rebuild your own manifold, but knowing the parts helps you understand what failed. From the knob down:</p>
          <div class="td-parts">${["Spring retaining nut", "Spring", "Knob (handwheel)", "Washer", "Valve stem nut", "Valve stem nut O-ring", "Thick Teflon bushing", "Valve stem", "Split bushing", "Valve stem O-ring", "Valve seat", "Valve body", "Burst disk, washer and vented cap nut", "Tank neck O-ring", "Dip tube"].map((t, n) => `<span><i>${n + 1}</i>${t}</span>`).join("")}</div>
          <p>The isolator has the same valve parts plus the <b>barrel O-rings</b> and <b>locking nuts</b> where the bar meets each post.</p>
          ${ul([
            "Parts often look interchangeable between makers. Only use the parts the manufacturer specifies. A scuba tank holds an enormous amount of energy.",
            "<b>Burst disks:</b> some have the disk built into the cap nut. Others use a separate copper disk under a vented nut, which is cheaper to replace and lets you change the rating. Either way, <b>always replace a blown disk with one rated for that tank</b>. The wrong rating can injure or kill.",
            "Some valve stems have a shoulder that protects the stem O-ring with a split bushing. Stems without it skip the split bushing."])}
          ${note("We drill valve shutdowns on every tech class, starting on land. Expect to do them until you can do them without thinking, in the dark, in gloves.")}
          <p class="hint">Adapted in our own words from GUE's <i>Valve Manual: Valve Failure Identification and Resolution</i> by Dan MacKay (Global Underwater Explorers, 2011). Diagrams are our own.</p>`]],
      check: ["Your left post is bubbling. You close the left post and it's still bubbling. What now?", "Close the isolator to save the right tank, stay on the long hose, and call your teammate in. It's a left side manifold failure: flow check and end the dive."] },
    { id: "bands", label: "Bands", parent: "tanks", title: "Tank bands",
      lead: "The bands, not the manifold, hold your doubles together. They also give the backplate its mounting bolts.",
      sections: [
        ["What they do", ul([
          "Hold the two tanks rigidly side by side.",
          "Take all the strain off the manifold. The manifold should carry no load at all.",
          "Carry the two bolts the backplate sits on."])],
        ["What to look for", ul([
          "3 inch wide stainless bands, sized to your tank diameter.",
          "Reinforced in the middle where the bolt pulls the band tight, so it won't bend when torqued.",
          "Stainless bolts and nylon locking nuts."])],
        ["Spacing", `<p>Standard backplates expect the two band bolts <b>11 inches apart</b>, center to center. The top band sits right at the shoulder (where the neck of the tank starts to curve). Use your backplate as a template to place the bottom band. See <a href="#assembly">Assembly</a> for the full steps.</p>`]],
      check: ["What holds a set of doubles together: the manifold or the bands?", "The bands. The manifold should carry no strain at all."] },

    { id: "weighting", label: "Weighting", parent: "tanks", title: "Weighting and trim",
      lead: "Weight just enough to hold your last stop with nearly empty tanks, and put it where it helps you stay flat. Where it goes matters as much as how much.",
      sections: [
        ["The four ways to add weight", ol([
          "<b>Simple weight belt.</b> Works, but it sits on your hips and ditching it takes two moves (waistband, then belt). Wear it over the crotch strap in back and under it in front.",
          "<b>Integrated weight belt.</b> Fine if the weight sits evenly at your waistband.",
          "<b>V-weight.</b> A long wedge of lead between the tanks or the tank and wing, held by the backplate bolts. Spreads weight along your body for much better trim.",
          "<b>Trim weights.</b> Small amounts under the plate or on a tank. Rarely needed if the rest of the rig is right."])],
        ["What usually works", ul([
          "<b>Steel doubles:</b> most fit divers need no extra weight at all.",
          "<b>Aluminum single or doubles:</b> usually need some, best as a V-weight.",
          "<b>Single AL80 in a 3 mm suit:</b> a weighted single tank adapter (about 8 to 10 lb) is often all you need.",
          "Use a steel backplate when you need more ballast, an aluminum one when you need less."])],
        ["Ankle weights?", `<p>If your feet keep floating up, it's usually gas trapped in boots or a suit that's too big in the legs. Ankle weights just cover that up. Fix the fit instead. It's a perfect example of using gear to patch a problem.</p>`],
        ["Check yourself", `<p>At the end of a dive, with your tanks near your reserve, empty your wing and hold a stop at 10 to 20 feet. If you can hover without kicking or sinking, you're weighted right.</p>`]],
      check: ["Steel doubles and a drysuit: do you usually need a weight belt?", "Usually not. Most fit divers need no extra weight with steel doubles. Prove it by holding your last stop with nearly empty tanks."] },

    { id: "assembly", label: "Assembly", parent: "tanks", title: "Assembling a set of doubles",
      lead: "Putting doubles together is a careful, step-by-step job. Take your time, keep the tanks parallel, and leak check before you dive.",
      sections: [
        ["You'll need", ul(["Two 1/2 in open or box end wrenches", "A 1/2 in deep socket and ratchet", "Oxygen-compatible lubricant", "A rubber mallet", "A pencil", "A small wooden block", "Your backplate (as a spacing guide)"])],
        ["Manifold and valves", ol([
          "Take the manifold apart: unscrew the left post, then the right, and lay them side by side.",
          "Lay the isolator between them <b>the same way round</b>. One side is reverse threaded; forcing it the wrong way ruins the threads.",
          "Lubricate each post's tank O-ring and lightly lubricate the valve threads.",
          "Lubricate the isolator's barrel O-rings.",
          "Thread each post into its tank by hand, then tap lightly with the rubber mallet to seat it.",
          "Kneel at the valve end and start the isolator into both posts. Back it off and retry until both sides catch evenly.",
          "Thread it in while gently squeezing the tanks together. Keep them parallel so the manifold doesn't bend.",
          "When it's fully in, back it off half a turn so the knob points straight back."])],
        ["Bands", ol([
          "Lubricate each band bolt so the nylon locking nut doesn't gall it, and start the nut finger tight.",
          "Put the wooden block under the tank bottoms and slide the first band up to the shoulder of the tanks.",
          "Hold the bolt head from under the manifold with a wrench and tighten the nut with the socket until the tanks don't shift.",
          "Start the second band from the bottom, loose enough to move.",
          "Slide it up until its bolt is 11 in from the top bolt, center to center. Set the backplate on and mark the position with a pencil.",
          "Tighten the bottom band to your marks, then test fit the backplate again.",
          "Final tighten: snug, then about one and a half to two more turns. The tanks swell when filled; overtightening can snap a bolt."])],
        ["Before you dive", ul([
          "Attach the VIP stickers.",
          "During the first fill, spray soapy water on the tank necks, valve knobs, burst disks and isolator joints. Bubbles mean take it apart and fix it.",
          "Don't lock the isolator nuts down tight. A little play lets it move if it gets knocked, instead of breaking."])],
        ["", note("If this is your first set, do it with us in the shop. It's a great skills night and you'll learn your manifold inside and out.")]],
      check: ["Why back the isolator off half a turn?", "So the knob points straight back and the isolator isn't jammed tight. A little play lets it move if it's bumped instead of cracking."] },

    { id: "gear", label: "Gear", title: "Gear and accessories",
      lead: "The small stuff: everything clipped to your harness or tucked in a pocket. Each item has a home, so you and your team can find it by feel.",
      photo: ["wreck-trolley", "Diver with a light exploring a sunken trolley", "50% 50%"],
      sections: [
        ["Where it all lives", `<div class="td-table"><table>
          <thead><tr><th>Spot</th><th>What goes there</th></tr></thead>
          <tbody>
          <tr><td>Right wrist</td><td><a href="#computers">Computer or bottom timer</a></td></tr>
          <tr><td>Left wrist</td><td><a href="#compass">Compass</a></td></tr>
          <tr><td>Chest D-rings</td><td>Two <a href="#lights">backup lights</a>; long hose clips right when stowed</td></tr>
          <tr><td>Left hip D-ring</td><td>SPG</td></tr>
          <tr><td>Right hip</td><td>Primary light canister, knife on the waistband in front of it</td></tr>
          <tr><td>Waistband, left of the buckle</td><td>Line cutter</td></tr>
          <tr><td>Rear crotch strap D-ring</td><td><a href="#reels">Primary reel</a>, scooter</td></tr>
          <tr><td>Left pocket</td><td>75 ft <a href="#spools">safety spool</a>, backup mask, backup timer</td></tr>
          <tr><td>Right pocket</td><td>Small <a href="#smb">SMB</a> on its spool, <a href="#wetnotes">wet notes</a></td></tr>
          </tbody></table></div>`],
        ["Bolt snaps and double enders", `<p>Buy <b>all stainless steel</b>. Brass and nickel ones usually have a steel spring that rusts and jams, even in fresh water, and you'll often be working them by feel. Pick the right size for the job, not the biggest:</p>
          ${ul(["1/2 in: long hose and backup lights", "3/4 in: SPG", "3/4 in or 1 in: stage bottles", "Double enders: the do-anything clip, from pockets to reels"])}
          <p>Big clips feel easier at first. Small ones get easy once your hands learn them. Never substitute equipment for skill.</p>`],
        ["Tying on a bolt snap", `<p>Tie bolt snaps on with about a foot of cave line, not a metal ring: the line can be cut in an emergency. Wrap the line around the item (twice around a hose), through the bolt snap, snug it up, tie it off and melt the ends with a lighter so they don't fray.</p>`],
        ["Masks and snorkels", `<p>Low volume, one or two lenses, tempered glass, and a comfortable seal: hold it to your face without the strap and sniff gently; it should stay put. When you find one that fits, buy two and carry the backup in a pocket. Swap the rubber strap for a neoprene one, and treat both masks for fog, especially the backup. If you need a prescription, put it in both.</p>
          <p>You don't wear a snorkel on a tech rig. It gets in the way of the long hose and your drills. If a site requires one, carry a folding one in a pocket.</p>`]],
      check: ["Why tie bolt snaps on with line instead of a split ring?", "Line can be cut quickly with your knife or shears if the clip jams or snags. A metal ring can't."] },

    { id: "computers", label: "Computers", parent: "gear", title: "Computers and timing",
      lead: "You need depth and time you can trust, a plan in your head, and a backup if the main device dies.",
      photo: ["dpv-purple-light", "Diver on a scooter with gauges and a light", "50% 40%"],
      sections: [
        ["What your timing device must do", ul([
          "Show depth and run time clearly, so you can work out your average depth and your decompression.",
          "Have a big display that's easy to read in low light.",
          "Keep the screen simple. Only what you need.",
          "A stopwatch you can reset at each stop is handy."])],
        ["Where to wear it", `<p>On your <b>right</b> wrist, so your primary light (in your left hand) can shine on it while you drive a scooter with your right. Carry a backup: a second timer or computer on the left, or in your left pocket.</p>`],
        ["Don't let it think for you", `<p>The original DIR advice was a bottom timer or a computer set to gauge mode. The worry was real: many recreational computers lock you out if you break their rules on the way up, leaving you with no depth or time just when you need it. And a diver who only follows the screen slowly loses the ability to spot a wrong schedule.</p>
          ${today("Most tech divers now dive a trimix-capable computer, and that's fine. The rule still stands: plan the dive, carry the plan in your wet notes, know your stops before you get in, and carry a second device for depth and time. Agree as a team how you'll run deco.")}`],
        ["Backup watch", `<p>If you use a simple watch as a backup, don't press its buttons underwater; many are only water resistant while the buttons stay untouched. Remember a watch gives you time but not depth, so a second timer or computer is the better backup.</p>`]],
      check: ["Why does the computer go on the right wrist?", "So the primary light in your left hand can light it up while your right hand drives the scooter."] },

    { id: "compass", label: "Compass", parent: "gear", title: "Compass",
      lead: "The most ignored piece of gear on the rig. It's there for low visibility and blue water, and it only helps if you practice with it.",
      sections: [
        ["What to look for", ul([
          "Rugged and liquid filled.",
          "A luminous dial with big cardinal points.",
          "A clear lubber line.",
          "A side window, so you can read it while holding it level in front of you.",
          "A needle that doesn't stick when the compass is tilted a bit."])],
        ["Where to wear it", `<p>On your <b>left</b> wrist, with the side window facing you.</p>`],
        ["Use it", `<p>Most divers strap one on and never look at it. Build it into your normal dives: take a heading on descent, swim a reciprocal home, run a simple square. When the vis drops or there's nothing to look at in the blue, it's what gets your team back to the line.</p>
          ${today("Electronic compasses have come a long way, but a good analog compass still needs no batteries and reads in any light. Keep one on the rig even if your computer has a compass built in.")}`]],
      check: ["Your heading out was 70°. What's your heading home?", "250°. Add or subtract 180°."] },

    { id: "lights", label: "Lights", parent: "gear", title: "Lights",
      lead: "Your primary light lets you see and lets you talk: a light signal is how a tech team communicates. Your backups are what get you home if it fails.",
      photo: ["wreck-green", "Diver with a canister light on a wreck in green water", "50% 50%"],
      sections: [
        ["Primary light", `${ul([
          "A compact canister on your waistband, with a light head on a Goodman (hand-mount) handle.",
          "A cord long enough to reach from your right hip to your left hand, without a lot left over.",
          "Enough burn time for the whole dive. Rechargeable."])}
          <p><b>Fitting:</b> run the right side of the waistband through the canister's belt loop, slide the canister to 3 to 4 inches from the backplate and lock it with a second stainless belt buckle. The light head rides in your <b>left</b> hand; the cord passes under the long hose. When it's not in use, clip the head to the right chest D-ring and tuck the extra cord under the waistband.</p>`],
        ["Backup lights", `${ul(["Simple, rugged, no switches: twist to turn on.", "Bright enough to get you out on its own.", "Long enough burn time to finish the exit."])}
          <p>Carry <b>two</b>. Tie a 1/2 in bolt snap on each with cave line and clip one to each chest D-ring, with the body held flat against the harness strap by a rubber band. Never in a pocket or inside a BC. Check them before every dive and change the batteries every season even if you didn't use them.</p>`],
        ["Burn time rule", `<p>Never start a dive with less than <b>twice</b> the burn time you'll need. If you need light for an hour, carry two hours of burn time. That applies to your backups too. Don't trust the box: burn test your lights yourself a couple of times a season, because rechargeable batteries lose time as they age.</p>`],
        ["", today("The original material compares halogen and HID bulbs. Today almost every primary and backup is LED: brighter, longer burning, smaller, and more forgiving. The fit, placement and burn time rules haven't changed.")]],
      check: ["You plan a 50 minute dive. How much primary burn time do you need?", "At least 100 minutes, twice the planned time."] },

    { id: "smb", label: "SMB", parent: "gear", title: "Surface marker buoy (SMB)",
      lead: "An SMB tells the boat where you are and gives you a line to hang on during your stops.",
      photo: ["lift-bags", "Diver sending up two orange marker buoys", "50% 35%"],
      sections: [
        ["Why carry one", ul([
          "Shows surface support exactly where your team is.",
          "Gives you a visual reference to hold depth on deco stops.",
          "A must in busy boat traffic.",
          "Can float a used stage bottle up for recovery.",
          "Extra flotation at the surface in an emergency."])],
        ["What to look for", ul(["Packs small.", "A bright color you can see in your local water.", "An overpressure dump valve.", "An open bottom with a design that won't tip over and spill its gas at the surface, or an inflator valve that <b>doesn't lock</b> onto your hose."])],
        ["Carry two", `<p>Carry a <b>large</b> SMB in the backplate pack or under bungee at the base of the plate, and a <b>small</b> one (about 3 ft) with its spool already attached in your right pocket.</p>
          ${note("If an inflator hose locks onto the SMB and you can't get it off, it can drag you to the surface. Make sure yours can't lock, and practice deploying from your stop depth until it's smooth.")}`]],
      check: ["Where's your small SMB?", "Right thigh pocket, already clipped to its spool."] },

    { id: "wetnotes", label: "Wet Notes", parent: "gear", title: "Wet notes",
      lead: "When hand and light signals aren't enough, write it down. Wet notes also hold your plan and your deco schedule.",
      sections: [
        ["What they're for", ul(["Clear, unambiguous messages to your team.", "Your dive plan, gas plan and deco tables.", "Survey work and sketches, which slates just can't do as well."])],
        ["What to look for", ul(["Spiral-bound waterproof pages you can erase.", "A cover with a place for pencils (and a small survey compass).", "An elastic closure.", "A spot to tie on a bolt snap."])],
        ["Where to keep them", `<p>Clipped with a bolt snap inside your <b>right</b> thigh pocket.</p>
          ${note("Write your plan in before every dive: max depth, run time, turn pressure, gases and stops. If your computer dies, you're still running the dive.")}`]],
      check: ["Name three things to write in your wet notes before a deco dive.", "Any three of: max depth, run time, turn pressure, gases and switch depths, stops and times, bailout plan."] },

    { id: "reels", label: "Reels", parent: "gear", title: "Primary reel",
      lead: "A guideline back to open water when you go into a wreck, a cave or into really low visibility.",
      photo: ["reel-drysuit", "Diver laying line from a reel", "50% 40%"],
      sections: [
        ["What it's for", ul(["In a cave: running a line from open water to the permanent main line.", "In a wreck: laying line for penetration, usually under 400 feet."])],
        ["What to look for", ul(["A simple design that's easy to work with gloves.", "No gap between handle and spool where line can jam.", "An open spool, not hidden behind a cover.", "No spring tension or locking gadgets.", "At least 400 feet of line."])],
        ["Where it goes", `<p>On the rear D-ring of your crotch strap. When you clip the double-ender to the reel, snap it down through the top of the reel's attachment point so it can't unclip itself.</p>
          ${note("A badly designed reel will tangle at the worst moment, or let line pay out behind you without you knowing. Simple wins.")}`]],
      check: ["Your penetration will be about 600 feet. What do you do?", "Plan with your team and instructor: the primary reel is meant for up to about 400 feet. Longer runs need a different plan and training (more line, or a permanent line)."] },

    { id: "spools", label: "Spools", parent: "gear", title: "Spools",
      lead: "Small, simple and tangle free. Spools send up your SMB, mark short jumps and gaps, and get you out when a line is lost.",
      sections: [
        ["What to look for", ul(["A simple spool. No handles, locks or reel-style mechanisms.", "At least 75 feet of line.", "A center hole big enough to work with dry gloves on."])],
        ["Carry at least two", ul([
          "<b>Safety spool:</b> 75 feet, with a double-ender, in your <b>left</b> pocket. Emergency use only: a lost line or lost buddy. You need to know it's there and untangled.",
          "<b>SMB spool:</b> about 100 feet, already on your small SMB, in your <b>right</b> pocket.",
          "<b>A third spool</b> (100 feet) for the large SMB or general use, if the dive calls for it."])],
        ["When is a spool too big?", `<p>Past 100 feet, spools get bulky. If the job needs more line than that, carry a primary reel. Bigger spools (like 150 feet) are best kept for overhead environments.</p>
          ${note("The middle of a silt-out isn't the time to find out your safety spool is in the wrong pocket. Put it in the same place every single dive.")}`]],
      check: ["Which pocket holds your safety spool, and when do you use it?", "The left pocket. Only in an emergency, like a lost line or lost buddy search."] },
    { id: "predive", label: "Pre dive check", title: "Pre dive check",
      lead: "The last line of defense. A short, spoken routine the whole team runs before every dive, so a closed valve, a trapped hose or a fuzzy plan gets caught on the surface and not at depth.",
      photo: ["bubble-ring", "Diver blowing a bubble ring", "50% 50%"],
      sections: [
        ["Why we do it every time", `<p>Most dive accidents start with a small problem that somebody took underwater: a valve left closed, a long hose trapped under a drysuit hose, a teammate who thought the plan was something else. A pre dive check is a fixed script, said out loud, in the same order every time. Because it's the same every dive, it's fast, and anything missing stands out.</p>
          <p>Every agency has its own version. They all cover the same three things: <b>the plan</b> (what are we doing and what are the limits), <b>the gas</b> (how much, what mix, when do we turn) and <b>the gear</b> (is it all there, on, and working).</p>`],
        ["Three versions, side by side", `<div class="td-table"><table>
          <thead><tr><th>Agency</th><th>Memory aid</th><th>Best for</th></tr></thead>
          <tbody>
          <tr><td><a href="#predive-naui">NAUI</a></td><td><b>ODIGTML</b>: On DECO I Go Through My Life</td><td>Planning the dive as a team, from a reef dive to a deep deco dive</td></tr>
          <tr><td><a href="#predive-tdi">TDI</a></td><td><b>START</b>: S drill, Team, Air, Route, Tables</td><td>A quick buddy check right before you get in</td></tr>
          <tr><td><a href="#predive-gue">GUE</a></td><td><b>GUE EDGE</b> plus the pre-dive sequence</td><td>A full team check, head to toe, ending with the long hose</td></tr>
          </tbody></table></div>`],
        ["How we run it", `${ol([
          "Plan the dive with <b>ODIGTML</b> before you gear up, and write it in your <a href=\"#wetnotes\">wet notes</a>.",
          "Open your valves and check the gas as you dress.",
          "At the water, the team leader runs <b>EDGE</b>: goals, team roles, equipment match, exposure, deco, gas, environment.",
          "In the water: breathe both regulators, bubble check, then the long hose (S drill) last.",
          "Anyone can call the dive, any time, for any reason. No questions asked."])}
          ${note("It feels slow the first few times. With practice the whole thing takes two or three minutes, and it's the same whether the dive is 30 feet on a reef or 200 feet on a wreck.")}`]],
      check: ["What three things does every agency's pre dive check cover?", "The plan, the gas and the gear."] },

    { id: "predive-naui", label: "NAUI", parent: "predive", title: "NAUI: On DECO I Go Through My Life",
      lead: "ODIGTML is NAUI's dive planning checklist. It takes a minute or two, works at every level from your first open water dive to trimix, and it's worth saying out loud before every dive.",
      sections: [
        ["The letters", `<div class="td-table"><table>
          <thead><tr><th>Letter</th><th>What the team agrees on</th></tr></thead>
          <tbody>
          <tr><td class="td-letter">O<small>Oxygen</small></td><td>Where is everyone's CNS oxygen clock? On a simple no-deco dive it rarely matters. On nitrox, deco and rebreather dives it's critical. Check the oxygen exposure table.</td></tr>
          <tr><td class="td-letter">D<small>Decompression</small></td><td>Which gas, the maximum operating depth for each gas, and what deco you expect at the planned depth. On recreational dives, talk about your computers and make sure everyone knows how theirs works.</td></tr>
          <tr><td class="td-letter">I<small>Inert gas narcosis</small></td><td>How narced will the team be at the planned depth? Set the max depth for the diver most likely to be affected, and make sure newer divers know what narcosis feels like and what to do about it.</td></tr>
          <tr><td class="td-letter">G<small>Gas management</small></td><td>Know each diver's RMV (surface breathing rate). Plan the whole team on the <b>highest</b> RMV. Agree on one turn rule: thirds for tech dives, or half plus 200 psi for recreational no-deco dives. Anyone can turn the dive, and nobody argues.</td></tr>
          <tr><td class="td-letter">T<small>Thermal</small></td><td>What exposure protection do you need for the whole run time, at the coldest water you'll see? Long deco hangs get cold. See <a href="#exposure">Exposure</a>.</td></tr>
          <tr><td class="td-letter">M<small>Mission</small></td><td>What are we doing? Fish watching at 30 feet or mapping a cave, everyone shares the same goal. Different goals split teams up.</td></tr>
          <tr><td class="td-letter">L<small>Logistics</small></td><td>Entry and exit points, stage bottles, boat or shore support, the nearest chamber. Sort it out before the day.</td></tr>
          </tbody></table></div>`],
        ["Working out gas with RMV", `<p>Your RMV is how much gas you breathe in a minute at the surface. Multiply it by the pressure (in ATA) at your depth to get what you'll breathe down there. Plan the team as if everyone breathes as fast as the hungriest diver. The <a href="nitrox.html">Nitrox</a> and <a href="diving-physics.html">Diving physics</a> pages show how depth changes pressure.</p>`],
        ["Knowing when to say no", `<p>After all that planning it's tempting to push on when something feels off. Don't. Every diver on the team should know they can end the dive at any time, for any reason, and nobody will question it. No wreck, cave or reef is worth getting hurt over.</p>`],
        ["", `<p class="hint">Mnemonic from Terrence Tysall, NAUI Director of Training, as described in NAUI's article "On DECO I Go Through My Life". Summarised in our own words.</p>`]],
      check: ["Your team's RMVs are 0.5, 0.6 and 0.8 cubic feet a minute. Which one do you plan the gas on?", "0.8. Plan the whole team on the highest RMV."] },

    { id: "predive-tdi", label: "TDI", parent: "predive", title: "TDI: START",
      lead: "START is TDI's quick team check, run right before you get in the water. Five letters, one minute, nothing missed.",
      sections: [
        ["The letters", `<div class="td-table"><table>
          <thead><tr><th>Letter</th><th>What you check</th></tr></thead>
          <tbody>
          <tr><td class="td-letter">S<small>S drill</small></td><td>Out of air drill and bubble check. Each diver deploys the long hose so the team sees it comes free, then the team checks each other for leaks.</td></tr>
          <tr><td class="td-letter">T<small>Team</small></td><td>Equipment checks. Every diver checks their own gear and their teammates' gear: valves, regulators, inflators, lights, cutting tools.</td></tr>
          <tr><td class="td-letter">A<small>Air</small></td><td>Gas matching. Say your starting pressure and your mix, and agree on turn pressures and minimum gas so everyone's plan works for the whole team.</td></tr>
          <tr><td class="td-letter">R<small>Route</small></td><td>Entry and exit, and the plan underwater: where you go, in what order, and how you get back.</td></tr>
          <tr><td class="td-letter">T<small>Tables</small></td><td>Depth and time: max depth, bottom time, and any deco stops.</td></tr>
          </tbody></table></div>`],
        ["Make it stick", `<p>START is short on purpose so nobody skips it. Say it out loud as a team, with every diver answering for themselves. If any letter gets a "hmm, not sure," stop and sort it out before you get wet.</p>
          ${note("START is the quick version. For a deco or overhead dive, plan with ODIGTML first, then run START (or EDGE) at the water.")}`]],
      check: ["What does the A in START stand for, and what do you actually check?", "Air: gas matching. Each diver states starting pressure and mix, and the team agrees on turn pressure and minimum gas."] },

    { id: "predive-gue", label: "GUE", parent: "predive", title: "GUE: EDGE and the pre-dive sequence",
      lead: "GUE runs the same sequence before every dive, led by the team leader with everyone answering. It finishes with three checks in a fixed order: flow, bubbles, long hose.",
      sections: [
        ["Before you start", `<p>Gear assembled, tanks filled and analyzed, and the analysis sticker filled in.</p>`],
        ["The pre-dive sequence", `${ol([
          "Open the tank valve(s) all the way. On doubles, remember one outside valve turns the opposite way, and the isolator must be open. Check your SPG against the pressure you expect and the analysis sticker. If they don't match, find out why.",
          "Drysuit: zipper fully closed, pocket contents in place.",
          "Put on your rig and tighten the harness.",
          "Put on the rest: necklace regulator, drysuit inflator hose. Tuck the primary light cord under the harness and clip the light head to the right chest D-ring.",
          "Route the long hose across your chest and around your neck. Clip the second stage to the right chest D-ring and tuck away the extra hose.",
          "Run <b>EDGE</b> with the team (on land, or at the surface if conditions allow).",
          "Get in the water.",
          "Bubble check. If waves or current make it unsafe at the surface, do it at a shallow depth on the way down.",
          "Modified S drill: show the long hose is free. Always last.",
          "Start the dive."])}`],
        ["GUE EDGE", `<div class="td-table"><table>
          <thead><tr><th>Letter</th><th>What's said</th></tr></thead>
          <tbody>
          <tr><td class="td-letter">G<small>Goals</small></td><td>The team leader repeats the goal in one line: "fun dive on the wreck" or "training dive 1, buoyancy and trim". A reminder, not a planning session.</td></tr>
          <tr><td class="td-letter">U<small>Unified team</small></td><td>Who does what: team leader and navigation, deco leader, who shoots the SMB.</td></tr>
          <tr><td class="td-letter">E<small>Equipment match</small></td><td>Flow check, then a head to toe check of every diver's gear (below). Each diver states their gas and starting pressure.</td></tr>
          <tr><td class="td-letter">E<small>Exposure</small></td><td>Planned depth and bottom time: "100 feet for 20 minutes." The team confirms.</td></tr>
          <tr><td class="td-letter">D<small>Decompression</small></td><td>The ascent profile: "minimum deco ascent, first stop at 50 feet."</td></tr>
          <tr><td class="td-letter">G<small>Gas</small></td><td>Gas strategy (all usable, halves or thirds), minimum gas and turn pressures: "all usable, minimum gas 700 psi."</td></tr>
          <tr><td class="td-letter">E<small>Environment</small></td><td>Anything that could cause trouble: boats, entanglement, visibility, current, marine life, temperature changes.</td></tr>
          </tbody></table></div>`],
        ["The equipment match, head to toe", `<p>Because every diver's rig is set up the same way, your teammates look like a mirror image of you, and anything missing or out of place jumps out. Touch every item as you call it. Work down your body one row at a time, right to left.</p>
          ${ol([
            "<b>Flow check first.</b> Every valve fully open, including stages and drysuit bottle. Turn each one a little to prove it isn't stuck and that you can reach it.",
            "<b>Mask, hood, gloves.</b> Strap secure, mask seals clear of the hood.",
            "<b>Primary regulator.</b> Unclip, purge, breathe it, clip it back to the right D-ring.",
            "<b>Backup regulator.</b> Purge and breathe it.",
            "<b>Chest row, right to left.</b> Computer on the right wrist. Right chest D-ring: backup light, primary light (switch it on and off), primary regulator clipped. Drysuit inflator (test it). Left chest D-ring: wing inflate and deflate, rear dump, press both elbows into the wing to check it holds air; backup light. Drysuit dump fully open. Compass on the left wrist.",
            "<b>Waist row.</b> Light canister locked on the waistband and its switch reachable. Weights. Belt buckle closed. Crotch strap threaded, D-rings reachable. Cutting tools. SPG on the left hip D-ring: say your gas, \"I have 3000 psi of 32%.\" Unclip it and clip it back.",
            "<b>Pockets.</b> Say what's in each pocket. The whole team should know.",
            "<b>Fins</b> on, or at hand if you're on land.",
            "<b>Mission gear:</b> reels, stages, cameras."])}
          ${note("Our team keeps the safety spool and backup mask in the left pocket and the SMB and wet notes in the right (see <a href=\"#gear\">Gear</a>). GUE's own guide puts safety items on the right. Either works. What matters is that the whole team does it the same way.")}`],
        ["The three checks, in order", `<div class="td-table"><table>
          <thead><tr><th>Check</th><th>Why it's in this spot</th></tr></thead>
          <tbody>
          <tr><td><b>1. Flow check</b></td><td>First. No point looking for bubbles or testing gear if the tank is closed. Done after assembly, again before putting the rig on, and again at the start of EDGE. A boat hand can close a valve without you knowing.</td></tr>
          <tr><td><b>2. Bubble check</b></td><td>After every valve has been touched. Face your teammate with arms open, then turn to show your left side. At the surface, roll onto your back to sink the valves. In 20 to 30 feet, lean forward and drop your head. Look at valves, first and second stages, hose ends, inflators and SPGs. 20 to 30 seconds a diver.</td></tr>
          <tr><td><b>3. Modified S drill</b></td><td>Last, because almost anything you do before it (like plugging in a drysuit hose) can trap the long hose. Unclip the long hose, hold it out with both hands, show your right shoulder so the team sees it runs free, then stow it. If you start on a deco bottle, clip the primary back to the right D-ring.</td></tr>
          </tbody></table></div>
          ${note("Found a leak? Fix it. Never take a problem underwater that you could have solved on the surface. It won't fix itself down there.", "Golden rule")}`],
        ["", `<p class="hint">Summarised in our own words from <i>GUE Pre-Dive Sequence</i>, Global Underwater Explorers (gue.com).</p>`]],
      check: ["Why is the S drill (long hose check) always the last check?", "Anything you do before it, like connecting a drysuit hose, can trap the long hose. Checking it last proves it's free when you start the dive."] },

    { id: "gas", label: "Gas management", title: "Gas management",
      lead: "Know how much gas you have, how fast you use it and how much your team needs to get home. Then plan the dive so you never touch that last part.",
      photo: ["bubble-ring", "Diver blowing a bubble ring, seen from below against the light", "50% 45%"],
      sections: [
        ["Four words to know", `<div class="td-table"><table>
          <thead><tr><th>Term</th><th>What it means</th></tr></thead>
          <tbody>
          <tr><td><b>SCR</b><br>Surface consumption rate</td><td>How many cubic feet of gas you breathe in one minute at the surface (1 ATA). Other agencies call it SAC or RMV.</td></tr>
          <tr><td><b>MG</b><br>Minimum gas</td><td>The gas two divers need to get from the bottom to the surface (or the next gas source) while sharing one supply. It is never planned to be used.</td></tr>
          <tr><td><b>UG</b><br>Usable gas</td><td>What's left for the working part of the dive. <b>Usable gas = fill pressure − minimum gas.</b></td></tr>
          <tr><td><b>TP</b><br>Turn pressure</td><td>The SPG reading at which you turn the dive. It changes with the site and the plan.</td></tr>
          </tbody></table></div>`],
        ["PSI is not gas, cubic feet are", `<p>A pressure gauge tells you how full a tank is, not how much gas is in it. 1,000 psi in an AL40 is about 10 cubic feet; 1,000 psi in a set of LP 104 doubles is about 80. To plan with a teammate who dives different tanks, you have to talk in cubic feet. The <b>tank factor (TF)</b> makes that easy: it's the cubic feet in the tank for every 100 psi.</p>
          <div class="td-table"><table>
          <thead><tr><th>Tank</th><th>TF single</th><th>TF doubles</th></tr></thead>
          <tbody>
          <tr><td>AL 40</td><td>1</td><td>2</td></tr>
          <tr><td>AL 80</td><td>2.5</td><td>5</td></tr>
          <tr><td>LP 85 / HP 100</td><td>3</td><td>6</td></tr>
          <tr><td>LP 95 / HP 120 / HP 130</td><td>3.5</td><td>7</td></tr>
          <tr><td>LP 104</td><td>4</td><td>8</td></tr>
          </tbody></table></div>
          <p>These are rounded on purpose, so the math works in your head. To make your own: <b>TF = tank volume ÷ rated pressure × 100</b>. An AL80 is 80 ÷ 3000 × 100 ≈ 2.5.</p>`],
        ["The two conversions", `${ul([
          "<b>psi → cubic feet:</b> pressure ÷ 100 × TF. An AL80 at 2,500 psi: 25 × 2.5 = 62.5 ft³.",
          "<b>cubic feet → psi:</b> volume ÷ TF × 100. 60 ft³ in an AL80: 60 ÷ 2.5 × 100 = 2,400 psi."])}
          ${note("Every number on these pages starts here. If you can do these two conversions quickly in your head, the rest of gas planning is just multiplication.")}`],
        ["In this section", `<p>Work through <a href="#gasuse">Gas use (SCR)</a>, then <a href="#mingas">Minimum gas</a>, then <a href="#turn">Turn pressure</a>, which has a calculator to check your own plans.</p>`]],
      check: ["How many cubic feet are in an AL80 at 1,800 psi?", "45 ft³. 1,800 ÷ 100 = 18, and 18 × 2.5 = 45."] },

    { id: "gasuse", label: "Gas use (SCR)", parent: "gas", title: "Gas use: your SCR",
      lead: "Your surface consumption rate turns 'I think I have enough' into a number. Measure yours, then use it to plan, and to check yourself during the dive.",
      sections: [
        ["Work out your SCR", `<p><b>SCR = gas used (ft³) ÷ (minutes × average ATA)</b></p>
          ${ol([
            "Turn the psi you used into cubic feet. You used 2,500 psi from an AL80: 25 × 2.5 ≈ 62 ft³.",
            "Divide by the time and the average pressure. 30 minutes at an average depth of 60 feet (3 ATA): 62 ÷ (30 × 3) ≈ <b>0.68 ft³/min</b>."])}
          <p>Use the average depth from your computer, not the max. Measure it on a few normal, relaxed dives and keep a note of it in your wet notes.</p>`],
        ["The planning number: 0.75", `<p>GUE plans with an SCR of <b>0.75 ft³/min</b> for a trained diver with solid skills. It's a good round number to plan with until you know your own. If yours is higher, use yours. Cold water, current, a heavy swim, task loading and stress all push it up.</p>
          ${note("When something goes wrong your breathing rate can double or triple. That's why minimum gas is planned for two stressed divers, not two relaxed ones. TDI asks for at least 1 ft³/min when planning rebreather bailout gas for the same reason.")}`],
        ["How long will my gas last?", `${ol([
            "Turn your usable gas into cubic feet. AL80 with 2,200 psi usable: 22 × 2.5 = 55 ft³.",
            "Divide by SCR × ATA at depth. At an average of 80 feet (3.5 ATA): 55 ÷ (0.75 × 3.5) ≈ <b>20 minutes</b>."])}`],
        ["Track it as you dive", `<p>Check your gas every few minutes (1 to 5) and compare it with what you expected. You'll spot a leak, a free flow or a teammate breathing hard early, and you'll know before the turn pressure arrives whether the plan still works.</p>
          <div class="td-table"><table>
          <thead><tr><th>Depth</th><th>ATA</th><th>ft³/min</th><th>psi/min LP 104</th><th>psi/min doubles LP 104</th></tr></thead>
          <tbody>
          <tr><td>Surface</td><td>1</td><td>0.75</td><td>about 20</td><td>about 10</td></tr>
          <tr><td>30 ft</td><td>2</td><td>1.5</td><td>about 40</td><td>about 20</td></tr>
          <tr><td>70 ft</td><td>3</td><td>2.25</td><td>about 60</td><td>about 30</td></tr>
          <tr><td>100 ft</td><td>4</td><td>3</td><td>about 80</td><td>about 40</td></tr>
          </tbody></table></div>
          <p class="hint">Rounded up from the 0.75 ft³/min planning SCR. ATA here is rounded to the nearest whole number (about 33 feet each).</p>`]],
      check: ["You used 1,500 psi from an AL80 in 25 minutes at an average of 66 feet. What's your SCR?", "0.5 ft³/min. 1,500 psi = 37.5 ft³. 66 feet is 3 ATA, so 37.5 ÷ (25 × 3) = 0.5."] },

    { id: "mingas", label: "Minimum gas", parent: "gas", title: "Minimum gas",
      lead: "Minimum gas is your team's lifeline: enough for two divers to share one supply all the way up. Reach it and the dive is over. No discussion.",
      photo: ["dpv-line", "Diver in doubles swimming over a weedy bottom along a line", "50% 50%"],
      sections: [
        ["What it covers", `${ul([
            "The worst case: one diver is out of gas at the deepest, furthest point, and the team shares one supply to the surface or the first available gas.",
            "Both divers are breathing hard because they're stressed.",
            "Once anyone on the team reaches minimum gas, the only option is to call the dive and go up."])}
          <p>Minimum gas is an estimate, not a guarantee. Add more for less training or experience, a harder profile, unfamiliar gear, cold, current or poor visibility. And <b>never less than 500 psi</b>, because SPGs aren't perfectly accurate.</p>`],
        ["The CAT formula", `<p><b>Minimum gas = C × A × T</b></p>
          <div class="td-table"><table>
          <thead><tr><th></th><th>What</th><th>How</th></tr></thead>
          <tbody>
          <tr><td><b>C</b></td><td>Consumption</td><td>Two divers sharing: SCR × 2. With 0.75, that's <b>1.5 ft³/min</b>.</td></tr>
          <tr><td><b>A</b></td><td>Average pressure</td><td>(ATA at max depth + 1 ATA at the surface) ÷ 2.</td></tr>
          <tr><td><b>T</b></td><td>Time</td><td>Ascent at no slower than 10 ft/min on average, <b>plus at least 1 minute</b> to sort out the problem at the bottom.</td></tr>
          </tbody></table></div>`],
        ["Worked example: 100 feet", `${ol([
            "C = 0.75 × 2 = 1.5 ft³/min",
            "A = (4 ATA + 1 ATA) ÷ 2 = 2.5 ATA",
            "T = 100 ÷ 10 + 1 = 11 minutes",
            "MG = 1.5 × 2.5 × 11 ≈ <b>41 ft³</b>",
            "In an AL80: 41 ÷ 2.5 × 100 = 1,640 psi, rounded up to <b>1,700 psi</b>"])}
          ${note("A 1,700 psi reserve in a single AL80 surprises most students. It's the honest cost of getting two people up from 100 feet on one tank. It's also why tech divers move to bigger tanks and doubles.")}`],
        ["Quick table", `<div class="td-table"><table>
          <thead><tr><th>Max depth</th><th>C × A × T</th><th>MG volume</th><th>AL80 (rounded up)</th></tr></thead>
          <tbody>
          <tr><td>30 ft</td><td>1.5 × 1.5 × 4</td><td>9 ft³</td><td>360 → <b>500 psi</b> (the floor)</td></tr>
          <tr><td>60 ft</td><td>1.5 × 2 × 7</td><td>21 ft³</td><td>840 → <b>900 psi</b></td></tr>
          <tr><td>100 ft</td><td>1.5 × 2.5 × 11</td><td>41 ft³</td><td>1,640 → <b>1,700 psi</b></td></tr>
          </tbody></table></div>
          <p>Always round up to the next 100 psi, and never go below 500 psi.</p>`]],
      check: ["What's the minimum gas for 60 feet in an AL80?", "900 psi. C 1.5 × A 2 × T 7 = 21 ft³. 21 ÷ 2.5 × 100 = 840, rounded up to 900."] },

    { id: "turn", label: "Turn pressure", parent: "gas", title: "Turn pressure and gas rules",
      lead: "Minimum gas protects the ascent. Your gas rule decides how much of the rest you can spend before you turn around.",
      photo: ["wreck-plane", "Divers above a sunken airplane in blue water", "50% 45%"],
      tool: "gascalc",
      sections: [
        ["Pick the rule that fits the dive", `<div class="td-table"><table>
          <thead><tr><th>The dive</th><th>Rule</th><th>Usable gas you can spend</th></tr></thead>
          <tbody>
          <tr><td>You can go straight up any time, and it's easy</td><td><b>All usable</b></td><td>All of it</td></tr>
          <tr><td>You can go straight up, but you'd rather not (back to the shot line, the boat, the exit)</td><td><b>Halves</b></td><td>Half</td></tr>
          <tr><td>You can't go straight up (you must swim back first)</td><td><b>Thirds</b></td><td>One third</td></tr>
          </tbody></table></div>`],
        ["All usable", `${ol([
            "Work out minimum gas for the dive.",
            "Each diver works out their own usable gas.",
            "The first diver to reach minimum gas ends the dive, and the team starts up right away."])}`],
        ["Rule of halves", `${ol([
            "Work out minimum gas.",
            "Each diver works out their own usable gas and divides it by two.",
            "Turn pressure = fill pressure − half the usable gas.",
            "The first diver to reach their turn pressure turns the dive. Anyone who reaches minimum gas: the team goes up."])}`],
        ["Rule of thirds", `${ol([
            "Work out minimum gas.",
            "Each diver works out their own usable gas and divides it by three.",
            "Turn pressure = fill pressure − one third of the usable gas.",
            "The first diver to reach their turn pressure turns the dive."])}
          ${note("This is the open water version: one third out, the rest held back, with minimum gas still on top. The traditional cave rule of thirds (a third in, a third out, a third for emergencies) is a different tool and needs cave training. Don't take this one into an overhead.")}`],
        ["Worked example", `<p>AL80 filled to 3,000 psi, 100 feet, minimum gas 1,700 psi, so usable gas is 1,300 psi.</p>
          ${ul([
            "<b>All usable:</b> turn (and go up) at 1,700 psi.",
            "<b>Halves:</b> 1,300 ÷ 2 = 650. Turn at 3,000 − 650 = 2,350, rounded up to <b>2,400 psi</b>.",
            "<b>Thirds:</b> 1,300 ÷ 3 ≈ 433. Turn at 3,000 − 433 ≈ <b>2,600 psi</b> (always round up, so you turn sooner, not later)."])}`],
        ["Different tanks on the team", `<p>Minimum gas is a <b>team volume</b> in cubic feet, because it's the gas the team shares. Each diver turns it into psi for their own tanks, then works out their own turn pressure.</p>
          <div class="td-table"><table>
          <thead><tr><th>Team MG 41 ft³ in</th><th>Math</th><th>That diver's MG</th></tr></thead>
          <tbody>
          <tr><td>Single AL80</td><td>41 ÷ 2.5 × 100</td><td><b>1,700 psi</b></td></tr>
          <tr><td>Double AL80s</td><td>41 ÷ 5 × 100</td><td><b>900 psi</b></td></tr>
          <tr><td>Double HP 100s</td><td>41 ÷ 6 × 100</td><td><b>700 psi</b></td></tr>
          </tbody></table></div>
          ${note("Mixed tanks make a team harder to plan, which is why we ask teams to dive similar tanks. When you can't, say each diver's MG and turn pressure out loud in the pre-dive check.")}`]],
      check: ["Double AL80s filled to 3,000 psi, 100 feet, team MG 41 ft³, rule of thirds. What's your turn pressure?", "MG = 41 ÷ 5 × 100 = 820, rounded up to 900 psi. Usable = 2,100. A third is 700, so turn at 2,300 psi."] },

    { id: "buoyancy", label: "Buoyancy", title: "Buoyancy",
      lead: "Buoyancy is the base everything else stands on. A diver who can hold still, flat and on depth has their hands and head free for the problem in front of them.",
      photo: ["trim-wetsuit", "Diver holding flat trim and neutral buoyancy in open water", "50% 45%"],
      sections: [
        ["Crawl, walk, run", `<p>Buoyancy, trim, balance and propulsion are the foundation of every skill you'll learn. Build them first, then practice new skills <b>without letting the foundation slip</b>. Under stress the shakiest technique is always the first to fail, so if your buoyancy falls apart every time you deploy an SMB, the SMB isn't the problem yet.</p>`],
        ["What buoyancy control actually is", `<p>Managing two things: <b>how much weight and lift you carry</b>, and <b>gas squeezing and expanding</b> as you change depth.</p>
          ${ul([
            "Add or vent gas in the wing (and the suit) as you go down and up, little and often, before you start sinking or rising.",
            "Use your breathing for the small adjustments: a slightly bigger or smaller breath, not a kick or a hand sweep.",
            "A drysuit is not your BC. Put in only enough gas to stop the squeeze; do your buoyancy with the wing."])}`],
        ["Why it matters", ul([
          "Less effort, so lower gas use.",
          "You can fix a problem without starting a second one (an uncontrolled ascent while sorting a free flow).",
          "Holding deco stops accurately.",
          "Nothing gets kicked, silted or broken.",
          "It's more fun when the diving takes no effort."])],
        ["How you get good at it", `<div class="td-table"><table>
          <thead><tr><th>Technique</th><th>Equipment</th><th>Training</th></tr></thead>
          <tbody><tr>
          <td>${ul(["Precise wing and suit gas", "Breathing control", "See changes coming", "Horizontal trim", "Balance and stability", "Break skills into steps and settle between them"])}</td>
          <td>${ul(["Streamlined and fits well", "You know it and use it properly", "Weighted correctly (see <a href=\"#balanced\">Balanced rig</a>)"])}</td>
          <td>${ol(["Still, with a reference, no task", "Still, with a reference, with a task", "Still, no reference, no task", "Still, no reference, with a task"])}</td>
          </tr></tbody></table></div>`],
        ["What we look for", `<div class="td-table"><table>
          <thead><tr><th>Level</th><th>Depth</th><th>Trim</th></tr></thead>
          <tbody>
          <tr><td>Recreational</td><td>Within 5 ft of target</td><td>Within 15° of horizontal</td></tr>
          <tr><td>Technical</td><td>Within 3 ft of target</td><td>Within 5° of horizontal</td></tr>
          </tbody></table></div>
          ${note("Every skill is done in this hover. If you need a hand or a fin to stay on depth, that's the thing we practice next.")}`],
        ["In this section", `<p><a href="#balanced">Balanced rig</a> (how much weight, and where), <a href="#trim">Trim and balance</a> and <a href="#kicks">Propulsion</a>.</p>`]],
      check: ["You're sinking slowly on a stop. Wing or a bigger breath?", "If it's a small change, breathe a little bigger. If you keep sinking, add a short puff to the wing. Never fin to hold depth."] },

    { id: "balanced", label: "Balanced rig", parent: "buoyancy", title: "A balanced rig",
      lead: "The right amount of weight is the least that lets you hold your last stop on nearly empty tanks, and no more than you can swim up without a wing.",
      sections: [
        ["The two limits", `${ul([
            "<b>Wing failure, start of the dive:</b> deep, tanks full, wing dead. You must be able to swim up (or ditch weight and swim up) without fighting.",
            "<b>End of the dive:</b> shallow, tanks nearly empty, suit at its most buoyant. You must still be able to hold a 10 ft stop."])}
          <p>Weight for the second one, then check you can live with the first.</p>`],
        ["What pushes up, what pulls down", `<div class="td-table"><table>
          <thead><tr><th>Positive (floats)</th><th>Negative (sinks)</th></tr></thead>
          <tbody><tr>
          <td>${ul(["Exposure suit*", "Wing", "Aluminum tanks near empty*"])}</td>
          <td>${ul(["Weights you can drop and weights you can't", "Backplate and hardware", "Lights and accessories", "The gas in your tanks*", "Steel tanks*"])}</td>
          </tr></tbody></table></div>
          <p class="hint">* Changes during the dive: suits squeeze with depth, and tanks get lighter as you breathe them.</p>`],
        ["Example: aluminum vs steel in a wetsuit", `<div class="td-table"><table>
          <thead><tr><th>lb</th><th>AL, 100 ft full</th><th>AL, 10 ft empty</th><th>Steel, 100 ft full</th><th>Steel, 10 ft empty</th></tr></thead>
          <tbody>
          <tr><td>Regulators</td><td>−3</td><td>−3</td><td>−3</td><td>−3</td></tr>
          <tr><td>Tank</td><td>−4</td><td>+2</td><td>−10</td><td>−2</td></tr>
          <tr><td>Backplate</td><td>−6</td><td>−6</td><td>−6</td><td>−6</td></tr>
          <tr><td>Light</td><td>−3</td><td>−3</td><td>−3</td><td>−3</td></tr>
          <tr><td>Wetsuit</td><td>+6</td><td>+22</td><td>+6</td><td>+22</td></tr>
          <tr><td><b>Weight belt</b></td><td>−12</td><td>−12</td><td>−8</td><td>−8</td></tr>
          <tr><td><b>Wing needed</b></td><td>+22</td><td>0</td><td>+24</td><td>0</td></tr>
          </tbody></table></div>
          <p>If the wing fails at 100 ft, dropping the belt still leaves this diver 10 to 16 lb heavy, because the wetsuit has lost most of its lift. That's a hard swim, and it's why tech divers carry redundant buoyancy (a drysuit or a second bladder).</p>`],
        ["Test it", ol([
          "At the end of a dive, in your normal suit, with tanks nearly empty, hold a 10 ft stop with an empty wing.",
          "Hand weight to your buddy a pound or two at a time until you can just hold the stop.",
          "Look at what's left: how much of it can you drop, and how much is fixed (plate, tanks, V-weight)?",
          "Adjust and test again. Re-test whenever your suit, undergarments, tanks or water change."])],
        ["", `<p>For <i>where</i> to put the weight (belt, V-weight, trim weights), see <a href="#weighting">Weighting</a> in the Tanks section.</p>`]],
      check: ["Your new drysuit undergarment is much thicker. What do you do before the next deep dive?", "Re-do the weight check at 10 ft with nearly empty tanks, then make sure you can still swim up from depth if the wing fails."] },

    { id: "trim", label: "Trim and balance", parent: "buoyancy", title: "Trim and balance",
      lead: "Flat in the water, still, and not rolling to one side. Trim is a body position you hold, not something you buy.",
      photo: ["trim-deck", "Diver in horizontal trim", "50% 45%"],
      sections: [
        ["Why flat", ul([
          "Least drag through the water.",
          "Your kicks push you forward instead of up or down, so less work and less gas.",
          "Easier buoyancy: a head-up diver kicks themselves upward without noticing.",
          "Fins stay off the bottom, so no silt and no damage."])],
        ["The trim position", `${trimPic()}${ul([
            "Head up, looking forward.",
            "Back arched.",
            "Body flat from chest to knees.",
            "Knees bent, lower legs up.",
            "Fins flat, soles facing up, which keeps you stable."])}
          <p>Gear placement can help, but it should be the last thing you change, not the first. Learn the body position, then fine-tune with weight.</p>`],
        ["Balance", `<p>Balance is staying level side to side and not tipping head or feet down. It's thrown off by gear that doesn't fit and by small, unconscious movements. To fix it:</p>
          ${ul([
            "Adjust your body position.",
            "Stop the extra movements: hands still, no sculling.",
            "Move the gas in the wing so the low side gets more lift (roll slightly so the bubble moves)."])}`],
        ["Practice", `<p>Hover still for a minute, then add a task: check your SPG, read your computer, take out your wet notes. Break every skill into steps and settle back into trim between them. Ask your buddy to watch your fins and knees; they'll see what you can't.</p>`]],
      check: ["Your feet keep sinking. Name two things to try before moving weight.", "Any two of: arch your back more, bend your knees and bring your fins up, stop sculling with your hands, look forward instead of down."] },

    { id: "kicks", label: "Propulsion", parent: "buoyancy", title: "Propulsion",
      lead: "Different kicks for different jobs: power to cover distance, precision to work close to the bottom, and positioning to back up and turn on the spot.",
      photo: ["dpv-line", "Diver frog kicking along a line over the bottom", "50% 50%"],
      sections: [
        ["", `<div class="td-cavebg" role="img" aria-label="Background: a technical diver frog kicking through a blue cave with a light in hand"><h2 class="sec">Three jobs, six kicks</h2><div class="td-table"><table>
          <thead><tr><th>Job</th><th>Kick</th><th>Use it for</th></tr></thead>
          <tbody>
          <tr><td rowspan="2"><b>Power</b></td><td>Flutter kick</td><td>Swimming against current, open water, distance.</td></tr>
          <tr><td>Frog kick</td><td>The everyday tech kick. Pushes water back, not down, so it's kind to the bottom.</td></tr>
          <tr><td rowspan="2"><b>Precision</b></td><td>Modified flutter</td><td>Small, slow kicks from the knee and ankle in tight or silty spots.</td></tr>
          <tr><td>Modified frog</td><td>Short frog kicks from the ankles only, close to a silty bottom or inside a wreck.</td></tr>
          <tr><td rowspan="2"><b>Positioning</b></td><td>Back kick</td><td>Backing away from the bottom, a line or a teammate without turning.</td></tr>
          <tr><td>Helicopter turn</td><td>Turning on the spot without moving forward.</td></tr>
          </tbody></table></div></div>`],
        ["Kicks that keep you on depth", `<p>Every kick only works if you're already neutral and flat. If you're heavy, your fins push down to hold you up and the silt comes up. Get <a href="#buoyancy">buoyancy</a> and <a href="#trim">trim</a> right first, then kick.</p>
          ${note("For tech training we look for at least three kicks you can use in silt, and a working back kick. Fins matter here too: see <a href=\"#fins\">Fins</a> for why split fins make these kicks hard.")}`]],
      check: ["You're over a silty bottom and need to back up 3 feet. Which kick?", "The back kick. Then a helicopter turn if you need to face another way."] },

    { id: "skills", label: "Skills & drills", title: "Skills and drills",
      lead: "Tech training builds on the skills you already have. If a mask flood or a lost regulator still makes your heart rate jump, that's where the work starts.",
      photo: ["regulator", "Close-up of a diver's regulator underwater", "50% 50%"],
      sections: [
        ["What every tech diver should have", `${ul([
            "<b>Total control:</b> you move exactly where you mean to, stop and hover at will.",
            "<b>Know your gear blind:</b> eyes closed, you can find your backup regulator, inflator, backup lights, cutter and spools.",
            "<b>Comfort:</b> nothing about the mask, the regulator or the water makes you anxious.",
            "<b>Arms still:</b> fins do the work. Hands that paddle usually mean you're a little heavy."])}
          <p>Logged dives and certification cards don't prove any of this. The way you behave in the water does.</p>`],
        ["Rate yourself", `<p>Be honest. Mark each one <b>excellent</b>, <b>good enough</b> or <b>needs work</b>, and bring the list to class.</p>
          <div class="td-table"><table>
          <thead><tr><th>Comfort and mask</th><th>Regulator and gear</th><th>Buoyancy and finning</th></tr></thead>
          <tbody><tr>
          <td>${ul(["Overall comfort underwater", "Mask clearing", "Mask removal and replacement", "Swimming without a mask"])}</td>
          <td>${ul(["Regulator recovery", "Regulator clearing", "Long hose deployment", "Assembling and checking your rig", "Finding critical items by feel", "A streamlined rig"])}</td>
          <td>${ul(["Proper weighting", "Hovering still", "Trim and balance", "Arms still while finning", "Frog, modified frog and back kick", "Planning with a computer and with tables"])}</td>
          </tr></tbody></table></div>`],
        ["In this section", `<p><a href="#basicskills">The basic five</a> (mask and regulator skills) and <a href="#drills">Team drills</a> (S-drill, gas sharing, valve drill, SMB, gas checks).</p>`]],
      check: ["Your hands keep sculling while you swim. What's the most likely cause?", "You're slightly heavy. Add a little gas to the wing, get flat, and let the fins do the work."] },

    { id: "basicskills", label: "The basic five", parent: "skills", title: "The basic five",
      lead: "Five skills you learned in open water, done again until they're boring: in trim, on depth, with nothing else moving.",
      sections: [
        ["The five", `<div class="td-table"><table>
          <thead><tr><th>Skill</th><th>How we want it done</th></tr></thead>
          <tbody>
          <tr><td><b>1. Regulator removal and replacement</b></td><td>Take it out, exhale a slow stream of bubbles the whole time it's out, put it back and clear it.</td></tr>
          <tr><td><b>2. Regulator exchange</b></td><td>Switch from the long hose to the necklace backup and back again, smoothly, without losing depth.</td></tr>
          <tr><td><b>3. Long hose deployment</b></td><td>Donate the long hose to an out-of-gas teammate, switch to your necklace backup, and get the hose untangled and clear of the canister.</td></tr>
          <tr><td><b>4. Mask flood and clear</b></td><td>Press the top of the mask to your forehead, look slightly up and exhale gently through your nose. A slow push beats a blast.</td></tr>
          <tr><td><b>5. Mask removal and replacement</b></td><td>Off, breathe calmly without it, then back on. Check it's the right way up and no hair or hood is under the skirt before you clear it.</td></tr>
          </tbody></table></div>
          ${note("Use as little gas as you can to clear a mask or a regulator. It's good gas management, and on a rebreather it really counts.")}`],
        ["Getting a lost regulator back", `${ul([
            "<b>Sweep:</b> lean slightly right, sweep your right arm from your hip back and forward to hook the hose.",
            "<b>Reach:</b> reach behind your head with your right hand and follow the hose from the first stage."])}
          <p>Clear it by exhaling into it, or press the purge with your tongue blocking the mouthpiece. Keep a small stream of bubbles going while it's out of your mouth; never hold your breath.</p>`],
        ["Swim without a mask", `<p>You should be able to swim calmly a short distance with no mask, eyes open or closed, breathing only through your mouth. Then put on your backup mask from your left pocket and carry on. There's no room in tech diving for the mask to be a worry.</p>`],
        ["The standard", `<p>Every skill is done in a hover, flat, without sculling, and without drifting more than a few feet off depth. Break each skill into steps and settle back into trim between them. If buoyancy falls apart during a skill, slow down and practice it in smaller pieces.</p>`]],
      check: ["You're flooding your mask and water keeps coming in. What are you probably doing?", "Pulling the bottom of the mask away from your face. Press the top to your forehead, look slightly up and exhale gently through your nose."] },

    { id: "drills", label: "Team drills", parent: "skills", title: "Team drills",
      lead: "Drills that turn basic skills into reactions you don't have to think about, so they still work when you're stressed, cold or narced.",
      sections: [
        ["S-drill (safety drill)", `<p>The whole team does it in the water, at the start of every dive, before going deep.</p>
          ${ol([
            "<b>Gear match:</b> look over each teammate. Everything in place and working, hoses routed, nothing dangling.",
            "<b>Bubble check:</b> one diver hovers while the other looks for leaks at the valves, first stages, hoses, inflator, wing and drysuit.",
            "<b>Gas share:</b> one diver signals out of gas, the other donates the long hose, and the pair swims a short distance sharing. It checks the hose is free and both divers are comfortable."])}
          <p>Any problem gets fixed before the dive goes on. See <a href="#predive">Pre dive check</a> for the full routine on land.</p>`],
        ["Gas-sharing ascent", `<p>Practice the real thing: share gas at the bottom, then make a controlled ascent together, holding stops, staying close and in contact. Agree before the dive who leads and who controls the ascent.</p>`],
        ["Valve drill", `<p>On doubles, reach back and work each valve in turn: right post, isolator, left post. Switch regulators as you go. It proves you can reach the valves and fix a leak or free flow quickly. See <a href="#manifolds">Manifolds and valve failures</a> for the full drill.</p>`],
        ["SMB from a spool", `<p>Send up a marker from your stop depth without going up with it: clip off, inflate, let it go, and keep the spool line tight. Practice until you can hold your stop within a foot or two the whole time. See <a href="#smb">SMB</a>.</p>`],
        ["Gas checks", `<p>Check your gas on a schedule, not only when you remember: at the start of the bottom time, every few minutes, before every turn, and at every stop. Tell your team. See <a href="#gasuse">Gas use</a> for what the number should be.</p>`],
        ["Practice drills", ul([
          "Lights out: find each other and the line by touch.",
          "Team separation: what you do if you lose sight of your team (see <a href=\"#contingency\">Contingencies</a>).",
          "Lost mask, lost regulator, and a free flow, in any order your instructor picks.",
          "Deco gas switch: confirm the MOD and the bottle with your teammate before every switch."])]],
      check: ["During the bubble check you spot small bubbles at your teammate's right first stage. What now?", "Stop and fix it before the dive goes on. Tell them, check whether it's a loose fitting or an o-ring, and call the dive if it can't be fixed."] },

    { id: "planning", label: "Dive planning", title: "Dive planning",
      lead: "Plan the dive, dive the plan. Tech dives are won or lost on land, long before anyone gets wet.",
      photo: ["scooters-dock", "Three scooters standing on a dock by a lake at sunset", "50% 60%"],
      sections: [
        ["How a tech dive comes together", ol([
          "The team agrees the <b>goal</b>: what you want to see or do.",
          "Each diver writes their own plan: gases, gas volumes, deco schedule.",
          "The team compares plans and settles on one: the most conservative wins.",
          "<b>Briefing</b> just before the dive: goal, plan, roles, signals, and what you'll do if things go wrong.",
          "<b>Checks</b> on land and an S-drill in the water (see <a href=\"#predive\">Pre dive check</a> and <a href=\"#drills\">Team drills</a>)."])],
        ["Four rules for every dive", ol([
          "<b>The plan beats the goal.</b> Depth and time limits are fixed. If you run out of time, the goal waits for another dive.",
          "<b>Nothing beats safety.</b>",
          "<b>If it seems wrong, it is wrong.</b> Start the planned response straight away, no debating.",
          "<b>Anyone can call the dive</b>, any time, for any reason, with no questions asked underwater."])],
        ["Things that change the plan", ul([
          "Your training and experience, and your teammates'.",
          "Fitness, fatigue, hydration and how you feel on the day.",
          "The environment: current, temperature, visibility, sea state, overhead.",
          "Logistics: boat or shore, support, gas fills, how far to help.",
          "Rules from the boat, the site, the land owner or the law."])],
        ["In this section", `<p><a href="#team">The team</a>, <a href="#writtenplan">The written plan</a> and <a href="#awareness">Awareness in the water</a>.</p>`]],
      check: ["You reach the planned max time just as you spot the wreck's bell. What do you do?", "Turn the dive. The plan beats the goal; the bell will still be there next time."] },

    { id: "team", label: "The team", parent: "planning", title: "The team",
      lead: "A tech dive is a team effort. Everyone in it, in the water and on the surface, has a job.",
      sections: [
        ["Buddy team", `<p>Your buddy or team has the same training, similar ability, the same goal, the same gear configuration, matched gases and the same plan. You start the dive together and you end it together. Each of you can and must call the dive if something's wrong.</p>
          ${note("A teammate with a deco obligation, a different gas or a different plan can't help you the way you expect. That's why we match everything.")}`],
        ["Who does what on a bigger dive", `<div class="td-table"><table>
          <thead><tr><th>Role</th><th>Job</th></tr></thead>
          <tbody>
          <tr><td><b>Dive team</b></td><td>The divers going deepest or furthest. Dive in matched pairs or a three.</td></tr>
          <tr><td><b>In-water support</b></td><td>Fully trained tech divers with <b>no deco of their own</b>, so they can go anywhere. They check on the team at the first stop, bring extra gas and gear, and are the first responders.</td></tr>
          <tr><td><b>Surface support</b></td><td>Watches bubbles or markers, keeps the run times, handles gear and spare parts, and keeps oxygen and first aid ready.</td></tr>
          <tr><td><b>Dive supervisor</b></td><td>Holds the written plans and the emergency plan, communications, and makes sure every team's plan fits together.</td></tr>
          <tr><td><b>Boat captain</b></td><td>Has the final say over the boat and everyone on it.</td></tr>
          </tbody></table></div>`],
        ["The most common problem", `<p>On big dives, the most common thing support divers are asked for is <b>more gas</b>. Plan where spare cylinders are, who brings them, and how you'll ask for them (see <a href="#signals">Signals</a>).</p>`],
        ["Leave a plan on the surface", `<p>Before every tech dive, leave a written copy of each team's plan with someone on the surface: names, gases, max depth, planned run time, and the emergency plan with the nearest chamber and emergency numbers.</p>`]],
      check: ["Why should in-water support divers have no deco obligation?", "So they can go wherever they're needed, at any depth, and come back up without having to stop for their own deco."] },

    { id: "writtenplan", label: "The written plan", parent: "planning", title: "The written plan",
      lead: "Every number you'll need underwater, worked out on land and written in your wet notes.",
      sections: [
        ["What goes in the plan", `<div class="td-table"><table>
          <thead><tr><th>Item</th><th>What to decide</th></tr></thead>
          <tbody>
          <tr><td>Max depth</td><td>The deepest point of the dive.</td></tr>
          <tr><td>Bottom time</td><td>From leaving the surface until you start up.</td></tr>
          <tr><td>Bottom gas</td><td>PO₂ no higher than 1.4 on the bottom, and narcosis (END) no deeper than 100 ft. See <a href="#gases">Breathing gases</a>.</td></tr>
          <tr><td>Deco gases</td><td>Which mixes, and the depth you'll switch to each (no higher than PO₂ 1.6).</td></tr>
          <tr><td>Deco schedule</td><td>Every stop depth and time, from software or tables.</td></tr>
          <tr><td>Gas volumes</td><td>Minimum gas and turn pressure for every cylinder (see <a href="#gas">Gas management</a>).</td></tr>
          <tr><td>Oxygen exposure</td><td>CNS % for the dive and the day.</td></tr>
          <tr><td>Environment</td><td>Current, temperature, visibility, sea state.</td></tr>
          <tr><td>Support</td><td>Who's on the surface and in the water, and where the oxygen and first aid are.</td></tr>
          <tr><td>What if?</td><td>Your planned response to each likely problem (see <a href="#contingency">Contingencies</a>).</td></tr>
          </tbody></table></div>`],
        ["Carry the backup schedules", `<p>Write at least three schedules in your wet notes:</p>
          ${ol(["<b>The plan:</b> your planned depth and time.", "<b>Deeper and longer:</b> the next deeper depth and the next longer time, in case you go past the plan.", "<b>Lost deco gas:</b> the schedule if you have to decompress on your bottom gas."])}
          ${note("Copy the schedules onto your slate or wet notes yourself. Printed tables are tiny and easy to misread when you're cold and busy.")}`],
        ["Run time, not stop time", `<p>Tables show your stops one of two ways:</p>
          ${ul(["<b>Stop time:</b> how long to stay at each stop.", "<b>Run time:</b> the total dive time when you finish each stop."])}
          <p>Your computer and timer count total dive time, so plan and dive in <b>run time</b>. Then you just leave each stop when your timer shows the planned run time.</p>`]],
      check: ["Name the three schedules you should carry.", "The planned dive, the next deeper and longer schedule, and a schedule for decompressing on bottom gas if you lose your deco gas."] },

    { id: "awareness", label: "Awareness", parent: "planning", title: "Awareness in the water",
      lead: "Know what your gear, the water and your team are doing, every minute of the dive.",
      sections: [
        ["Three things to watch", `<div class="td-table"><table>
          <thead><tr><th>Equipment</th><th>Environment</th><th>Team</th></tr></thead>
          <tbody><tr>
          <td>${ul(["Gas, against the plan", "Depth and run time", "Leaks, free flows, buoyancy changes"])}</td>
          <td>${ul(["Current and its direction", "Visibility and silt", "Where the line, the exit or the boat is"])}</td>
          <td>${ul(["Where everyone is", "Their breathing rate and calm", "Light signals and responses"])}</td>
          </tr></tbody></table></div>
          <p>A solid base of skills is what frees up your attention. If buoyancy takes all your focus, there's nothing left to notice that your teammate has drifted away.</p>`],
        ["What the water can do", ul([
          "<b>Current:</b> strong, changing direction, different on the bottom than at the surface, or pulling down.",
          "<b>Visibility:</b> light and silt change quickly. Plan for a silt-out.",
          "<b>Thermoclines:</b> sudden cold layers change gas use, buoyancy and how you feel.",
          "<b>Overheads:</b> wrecks, caves and ice need training and a line to the exit."])],
        ["Keep it simple", `<p>Check gas, depth and team on a rhythm, the way a pilot scans instruments. Say less with lights and hands, but say it often. A short, clear OK every few minutes keeps the whole team aware.</p>`]],
      check: ["Name the three areas you keep track of during a dive.", "Equipment, environment and team."] },

    { id: "gases", label: "Breathing gases", title: "Breathing gases",
      lead: "What a gas does to you depends on its pressure, not its percentage. Understand partial pressure and the rest of gas choice makes sense.",
      photo: ["dpv-purple-light", "Diver on a scooter with a purple light in dark water", "50% 50%"],
      sections: [
        ["Pressure and partial pressure", `<p>Every 33 ft of seawater adds one atmosphere. Each gas in a mix pushes with its share of that pressure, its <b>partial pressure</b>:</p>
          <p><b>Partial pressure = fraction of the gas × absolute pressure (ATA)</b></p>
          <div class="td-table"><table>
          <thead><tr><th>Depth</th><th>ATA</th><th>PO₂ in air (21%)</th><th>PN₂ in air (79%)</th><th>PO₂ in EAN32</th></tr></thead>
          <tbody>
          <tr><td>Surface</td><td>1</td><td>0.21</td><td>0.79</td><td>0.32</td></tr>
          <tr><td>33 ft</td><td>2</td><td>0.42</td><td>1.58</td><td>0.64</td></tr>
          <tr><td>66 ft</td><td>3</td><td>0.63</td><td>2.37</td><td>0.96</td></tr>
          <tr><td>99 ft</td><td>4</td><td>0.84</td><td>3.16</td><td>1.28</td></tr>
          <tr><td>132 ft</td><td>5</td><td>1.05</td><td>3.95</td><td>1.60</td></tr>
          <tr><td>198 ft</td><td>7</td><td>1.47</td><td>5.53</td><td>2.24</td></tr>
          </tbody></table></div>
          <p>The percentages never change. The pressures do, and that's what your body feels.</p>`],
        ["What each gas does", `<div class="td-table"><table>
          <thead><tr><th>Gas</th><th>Good</th><th>Watch out</th></tr></thead>
          <tbody>
          <tr><td><b>Oxygen</b></td><td>Keeps you alive; more of it means less inert gas to off-gas.</td><td>Too little: blackout. Too much: seizures. See <a href="#oxygen">Oxygen</a>.</td></tr>
          <tr><td><b>Nitrogen</b></td><td>Dilutes oxygen so air is safe to breathe.</td><td>Narcotic and dense at depth; the main gas you decompress from.</td></tr>
          <tr><td><b>Helium</b></td><td>Barely narcotic and very light, so it's easy to breathe deep.</td><td>Steals body heat, never use it in a drysuit; changes deco.</td></tr>
          <tr><td><b>Carbon dioxide</b></td><td>Tells your body to breathe.</td><td>Builds up with hard work and dense gas; makes narcosis and oxygen toxicity worse.</td></tr>
          </tbody></table></div>`],
        ["In this section", `<p><a href="#oxygen">Oxygen</a>, <a href="#inert">Narcosis, density and CO₂</a> and <a href="#mixes">Mixes and labeling</a>. Practice the MOD and EAD math on the <a href="nitrox.html#learn">Nitrox learning page</a>.</p>`]],
      check: ["What's the PO₂ of EAN32 at 99 ft?", "1.28. 0.32 × 4 ATA."] },

    { id: "oxygen", label: "Oxygen", parent: "gases", title: "Oxygen: too little and too much",
      lead: "Oxygen has a safe band. Below it you black out; above it you can have a seizure with no warning.",
      sections: [
        ["The safe band", `<div class="td-table"><table>
          <thead><tr><th>PO₂</th><th>What it means</th></tr></thead>
          <tbody>
          <tr><td>Below 0.16</td><td><b>Hypoxia:</b> drowsy, euphoric, weak, blue lips. Below about 0.10, unconsciousness.</td></tr>
          <tr><td>0.21</td><td>Air at the surface.</td></tr>
          <tr><td>Up to 1.4</td><td><b>Working limit</b> for the bottom of the dive, while you're swimming and working.</td></tr>
          <tr><td>Up to 1.6</td><td><b>Deco limit</b>, only while resting at a stop.</td></tr>
          </tbody></table></div>
          ${note("A gas with less than 16 to 18% oxygen (hypoxic trimix) is not safe to breathe at the surface or in the shallows. Divers who use it switch to a travel gas on the way down and up.")}`],
        ["CNS oxygen toxicity", `<p>High PO₂ over a short time can cause a <b>seizure</b>. Underwater, a seizure usually means losing the regulator and drowning. Warning signs may come first, or not at all. Remember <b>VENTID</b>:</p>
          ${ul(["<b>V</b>ision: tunnel vision, spots", "<b>E</b>ars: ringing or other sounds", "<b>N</b>ausea", "<b>T</b>witching or tingling, often around the lips and face", "<b>I</b>rritability, a change in mood", "<b>D</b>izziness"])}
          <p>Cold, hard work, CO₂ buildup and being underwater all make it more likely. The leading cause is simply breathing the wrong gas at the wrong depth.</p>
          <p><b>At the first sign:</b> signal your team and lower your PO₂ straight away. Go up if you can, or switch to the gas with the least oxygen.</p>`],
        ["The CNS clock", `<p>Every minute at a raised PO₂ uses up part of your daily allowance. Add the minutes ÷ limit for each part of the dive.</p>
          <div class="td-table"><table>
          <thead><tr><th>PO₂</th><th>0.6</th><th>0.8</th><th>1.0</th><th>1.2</th><th>1.4</th><th>1.6</th></tr></thead>
          <tbody><tr><td>Single dive limit (min)</td><td>720</td><td>450</td><td>300</td><td>210</td><td>150</td><td>45</td></tr></tbody></table></div>
          <p>Example: 40 minutes at PO₂ 1.4 = 40 ÷ 150 ≈ <b>27%</b>. Your CNS load roughly halves every 90 minutes on the surface. If you hit a single-dive limit, take at least 2 hours on air before diving again.</p>`],
        ["Whole-body (pulmonary) toxicity", `<p>Long exposures above about PO₂ 0.5, like long deco on oxygen or several days of nitrox, can irritate the lungs: a dry cough, chest tightness, short of breath. It's tracked in <b>OTUs</b> by your software or computer. It matters most on multi-day trips.</p>`]],
      check: ["During a stop on oxygen at 20 ft, your lips start twitching. What do you do?", "Signal your team and switch to the gas with the least oxygen right away (your bottom gas). Stay calm, stay on the line, and let your teammate watch you."] },

    { id: "inert", label: "Narcosis, density and CO₂", parent: "gases", title: "Narcosis, density and CO₂",
      lead: "Three ways deep gas fights you: it dulls your brain, it gets harder to breathe, and it lets CO₂ build up. Helium helps with all three.",
      sections: [
        ["Narcosis", `<p>At depth, nitrogen (and oxygen) acts like a drink: slower thinking, poorer judgment, poor short-term memory, less awareness and more stress. You may feel it from about 60 ft on air; most divers notice it by 100 ft. Cold, dark, stress, work and CO₂ make it worse. You don't build up a real tolerance; you only get used to hiding it.</p>
          ${ul(["Plan an <b>END</b> (equivalent narcotic depth) of <b>100 ft or less</b>, and shallower for a hard dive.", "If you feel it, ascend a few feet. It eases almost at once.", "Treat oxygen as narcotic too: count both when you work out END."])}`],
        ["Gas density", `<p>Gas gets denser with depth: at 99 ft, air is four times as dense as at the surface. Dense gas is harder to move through the regulator and your airways, so at depth you can't breathe as fast as you might need to. Hard work at depth can leave you short of breath, and that's how CO₂ builds up.</p>`],
        ["CO₂ buildup (hypercapnia)", `<p><b>Causes:</b> hard work, skip breathing, dense gas, a stiff regulator, a tight drysuit neck seal.</p>
          <p><b>Signs:</b> fast breathing and air hunger, headache, anxiety, narrowed attention, fixed ideas, panic, unconsciousness.</p>
          ${ol(["<b>Stop.</b> All work, all kicking.", "Hold onto something if you can, and signal your team.", "Slow, deep breaths: long exhales.", "Ascend a little or end the dive."])}`],
        ["Why helium", `${ul(["About a quarter as narcotic as nitrogen.", "Much lighter, so deep gas is easier to breathe and CO₂ builds up less.", "Goes in and out of tissues faster than nitrogen."])}
          <p><b>The trade-offs:</b> it carries heat away fast (you'll get colder, and it's never used for drysuit inflation; use argon or air), and it changes your deco. Plan it with software built for trimix.</p>`]],
      check: ["You're short of breath at 110 ft after swimming hard into a current. What do you do?", "Stop all work, hold onto something, signal your team, and take slow deep breaths with long exhales. Ascend a little or end the dive if it doesn't settle."] },

    { id: "mixes", label: "Mixes and labeling", parent: "gases", title: "Mixes and labeling",
      lead: "Know what's in every cylinder, prove it with an analyzer, and label it so nobody can breathe the wrong gas at the wrong depth.",
      sections: [
        ["Naming mixes", `<div class="td-table"><table>
          <thead><tr><th>Mix</th><th>Written</th><th>What's in it</th><th>Used for</th></tr></thead>
          <tbody>
          <tr><td>Air</td><td>21%</td><td>21% O₂, 79% N₂</td><td>Shallow dives, drysuit gas</td></tr>
          <tr><td>Nitrox</td><td>EAN32</td><td>32% O₂, rest N₂</td><td>Longer no-stop time to about 100 ft</td></tr>
          <tr><td>Rich nitrox and oxygen</td><td>EAN50, 100%</td><td>50% or 100% O₂</td><td>Deco gas</td></tr>
          <tr><td>Helitrox</td><td>Tx 25/25</td><td>25% O₂, 25% He, rest N₂</td><td>Less narcosis to about 150 ft</td></tr>
          <tr><td>Trimix</td><td>Tx 21/35, 18/45</td><td>O₂ first, then helium</td><td>Deeper dives with a clear head</td></tr>
          <tr><td>Hypoxic trimix</td><td>Tx 15/55</td><td>Less than 18% O₂</td><td>Very deep; needs a travel gas</td></tr>
          </tbody></table></div>`],
        ["The three depths of a mix", `${ul([
            "<b>MOD</b> (max operating depth): where PO₂ reaches your limit. Never go deeper.",
            "<b>END</b> (equivalent narcotic depth): how narced the mix makes you, compared to air.",
            "<b>Minimum depth</b>, for hypoxic mixes: where PO₂ is high enough to breathe it safely."])}
          <p>Work these out for every cylinder and write them in your plan. Practice on the <a href="nitrox.html#learn">Nitrox learning page</a>.</p>`],
        ["Analyze every cylinder, every dive", `${ol([
            "Analyze it yourself, before every dive, even if the shop did. An oxygen analyzer for nitrox; a helium analyzer as well for trimix.",
            "Label it: <b>oxygen % (and helium %)</b>, <b>MOD</b>, <b>your initials</b> and the <b>date</b>.",
            "Deco cylinders: the MOD goes on in big numbers you can read underwater, on both sides of the cylinder."])}
          ${note("Before every gas switch, show your teammate the cylinder and the MOD, check your depth, and both confirm. Breathing a deco gas too deep is one of the fastest ways to die in tech diving.")}`],
        ["Oxygen and your gear", `<p>Pure oxygen can make things burn that normally wouldn't. Cylinders filled by adding pure oxygen must be cleaned and labeled for oxygen service. Regulators for mixes over 40% oxygen should be cleaned and set up for oxygen by a trained technician. Only a certified blender should mix gas.</p>`]],
      check: ["What goes on a nitrox cylinder label?", "The oxygen % (to one decimal), the MOD, your initials and the date you analyzed it."] },

    { id: "deco", label: "Decompression", title: "Decompression",
      lead: "Every dive is a decompression dive. The only question is whether you can come straight up slowly, or have to stop on the way.",
      photo: ["lift-bags", "Diver sending up two orange marker buoys", "50% 35%"],
      sections: [
        ["On-gassing and off-gassing", `${ul([
            "<b>Going down</b>, the inert gas you breathe (nitrogen, helium) is at a higher pressure than in your body, so it soaks into your tissues: <b>on-gassing</b>.",
            "<b>Coming up</b>, the pressure drops, so the gas comes back out to your lungs and you breathe it off: <b>off-gassing</b>.",
            "Deeper and longer means more gas in. Faster ascents mean more risk that the gas forms bubbles in your tissues instead."])}
          <p>Your body can handle some extra gas on the way up. Decompression is about keeping it within that margin: ascend slowly and, when the dive needs it, stop at set depths to let gas out.</p>`],
        ["Fast and slow tissues", `<p>Deco models split the body into theoretical "compartments" that take up and release gas at different speeds. Fast ones (like blood) fill and empty in minutes; slow ones (like joints and fat) take hours. Short deep dives load the fast tissues; long dives load the slow ones. Your computer or software tracks them all.</p>`],
        ["Not an exact science", `<p>No table or computer can guarantee you won't get bent. They work for most people, most of the time. Be conservative: slow ascents, extra time at the shallow stops, and stay warm, rested and hydrated.</p>`],
        ["In this section", `<p><a href="#ascents">Ascents and stops</a>, <a href="#decomodels">Deco models</a> and <a href="#dci">DCI and first aid</a>.</p>`]],
      check: ["Why is every dive a decompression dive?", "Because you always on-gas on the way down and off-gas on the way up. The only question is whether you need stops during the ascent."] },

    { id: "ascents", label: "Ascents and stops", parent: "deco", title: "Ascents and stops",
      lead: "Ascend slowly, hold every stop on depth, and rest while you do it.",
      sections: [
        ["Ascent rate", `${ul([
            "No faster than <b>30 ft a minute</b> from the bottom to your first stop and between stops.",
            "<b>10 ft a minute or slower</b> from the last stop to the surface. Slower is better.",
            "On a no-stop dive, still make a <b>safety stop</b>: about 3 minutes around 15 to 20 ft."])}`],
        ["Holding stops", `${ul([
            "Stay on depth: every foot matters. Use the shot line, an anchor line or your SMB as a reference.",
            "Keep your trim and rest. Light movement is fine; hard work slows off-gassing.",
            "Leave each stop by <b>run time</b>, from your wet notes (see <a href=\"#writtenplan\">The written plan</a>).",
            "Add time at the shallow stops if the dive was cold or hard. Cold slows off-gassing; work on the bottom adds gas in."])}`],
        ["Deco gases", `${ul([
            "A rich nitrox (like EAN50) or pure oxygen speeds up off-gassing at the shallow stops.",
            "Switch only at or shallower than the gas's MOD, with your teammate confirming (see <a href=\"#mixes\">Mixes and labeling</a>).",
            "Watch your CNS clock: deco on oxygen adds up fast (see <a href=\"#oxygen\">Oxygen</a>).",
            "Lost your deco gas? Use your backup schedule for bottom gas, or share a teammate's."])}`],
        ["After the dive", `${ul([
            "Wait at least <b>12 to 18 hours</b> after no-stop diving, and <b>24 to 36 hours</b> after several deco dives, before flying or driving over mountains (above about 8,000 ft).",
            "Avoid hot tubs, hard exercise and heavy lifting right after a deco dive.",
            "Drink water and stay warm."])}`]],
      check: ["How fast do you ascend from your last stop to the surface?", "10 ft a minute or slower. Slower is better."] },

    { id: "decomodels", label: "Deco models", parent: "deco", title: "Deco models and planning tools",
      lead: "You don't need to do the math, but you should know roughly what your software or computer is doing and why its stops look the way they do.",
      sections: [
        ["Dissolved gas models", `<p>The classic approach, going back to the early 1900s, tracks gas dissolved in each tissue compartment and sets a limit, called an <b>M-value</b>, for how much extra each can hold on the way up. Most computers use a version of this with <b>gradient factors</b>, which let you choose how close to that limit you're willing to go: lower numbers mean more conservative.</p>`],
        ["Bubble models and deeper stops", `<p>Newer models also try to control the tiny bubbles that form on every dive. They add short stops deeper in the ascent to keep bubbles small, then often less time shallow. Research since then suggests very deep stops can add gas to the slow tissues, so modern planning tends to use moderate first stops rather than very deep ones.</p>
          ${note("Pick one model and one set of settings with your team, and use it the same way every dive. Mixing models in one team makes the deco plan harder to share.")}`],
        ["Helium and switching gases", `<p>Helium moves in and out of tissues faster than nitrogen. Switching from a helium-rich gas to a nitrogen-rich one deep on the ascent can briefly increase the gas load in some tissues (called <b>isobaric counterdiffusion</b>). The practical rule: on trimix dives, avoid switching to air deep, and let your planning software choose the deco gases and switch depths.</p>`],
        ["Tables, software and computers", `${ul([
            "<b>Software</b> on land: the full plan, backup schedules and gas volumes.",
            "<b>Wet notes</b>: the schedules copied out so you can dive without a screen.",
            "<b>Computer</b> in the water: real time, with a second computer or timer as backup.",
            "If your computer dies, finish the dive on the plan in your wet notes, and add time at the deeper stops."])}`]],
      check: ["Your computer floods at your first stop. What now?", "Signal your team, stay with your teammate for depth and time, and finish the ascent on the schedule in your wet notes. Add a few minutes at the deeper stops for extra margin."] },

    { id: "dci", label: "DCI and first aid", parent: "deco", title: "DCI and first aid",
      lead: "Know the signs, give oxygen early, and get help. Don't wait to see if it goes away.",
      sections: [
        ["What DCI is", `<p><b>Decompression illness (DCI)</b> covers decompression sickness (bubbles from dissolved gas) and lung overexpansion injuries (gas forced into the blood). Bubbles can block blood flow and damage tissue and nerves. Symptoms usually show within an hour or two of surfacing, but can take longer.</p>
          <p><b>Raises the risk:</b> dehydration, cold, hard work, poor fitness, being overweight, smoking, many dives in a row, fast ascents, flying too soon, and a heart opening called a PFO.</p>`],
        ["Signs and symptoms", `<div class="td-table"><table>
          <thead><tr><th>Where</th><th>What you might see</th></tr></thead>
          <tbody>
          <tr><td>Head</td><td>Dizziness, poor balance, confusion, nausea, unusual tiredness, unconsciousness</td></tr>
          <tr><td>Joints</td><td>Aching pain in the shoulders, elbows or knees</td></tr>
          <tr><td>Skin</td><td>Itching, a blotchy rash</td></tr>
          <tr><td>Chest</td><td>Dry cough, chest pain, shortness of breath</td></tr>
          <tr><td>Spine and belly</td><td>Back or belly pain, can't pee, weakness or paralysis</td></tr>
          <tr><td>Hands and feet</td><td>Tingling, pins and needles, numbness</td></tr>
          </tbody></table></div>`],
        ["First aid", ol([
          "Give <b>oxygen</b> straight away, the highest concentration you can. Don't wait.",
          "Call <b>emergency services</b> and <b>DAN</b> for advice and the nearest chamber.",
          "Basic life support if needed. Keep them lying down, warm (not hot) and calm.",
          "Fluids by mouth only if they're fully awake and not sick.",
          "Write down the dive: depths, times, gases, deco, and earlier dives. Send it with them.",
          "Do a quick neuro check (below) and repeat it every few minutes."])],
        ["5-minute neuro check", `<p>Remember <b>"My Crazy Mother Sells Balloons"</b>. Look for any difference between left and right:</p>
          ${ul(["<b>Mind:</b> confused? Knows who and where they are?", "<b>Cranial nerves:</b> face, eyes, mouth, hearing: even on both sides?", "<b>Motor:</b> grip, arms, legs: equally strong?", "<b>Sensation:</b> can they feel touch the same on both sides?", "<b>Balance:</b> stand on one foot; heel to shin."])}`],
        ["Missed deco", `<p>If a diver surfaces having missed stops and feels fine, there are procedures to go back down and make up the deco, but only with plenty of gas, a teammate with them the whole time, surface support, and training in how to do it. If there's any symptom, do not go back in: oxygen and emergency help.</p>`]],
      check: ["Your teammate feels tingling in one hand 30 minutes after a deco dive. What do you do?", "Treat it as DCI: oxygen straight away, call emergency services and DAN, keep them lying down and warm, write down the dive, and repeat the neuro check."] },

    { id: "safety", label: "Diving safety", title: "Diving safety",
      lead: "Accidents rarely start with one big failure. They start with a small problem nobody fixed, and then another.",
      photo: ["wreck-trolley", "Diver with a light exploring a sunken trolley", "50% 50%"],
      sections: [
        ["How accidents happen", ul([
          "Diving beyond your training and experience.",
          "Using a gas outside its safe range.",
          "No standard gear or team plan.",
          "Poor planning or poor awareness in the water.",
          "Weak basic skills.",
          "The wrong gear, or gear that's not looked after: too much weight, too little lift, the wrong gas."])],
        ["The incident pit", `<div class="td-table"><table>
          <thead><tr><th>Stage</th><th>What's happening</th><th>What you need</th></tr></thead>
          <tbody>
          <tr><td>Normal diving</td><td>Small problems, easy to fix</td><td>Basic skills</td></tr>
          <tr><td>Problems pile up</td><td>Stress rises; fixes take more thought</td><td>A clear head</td></tr>
          <tr><td>Emergency</td><td>Risk of panic</td><td>Fast, correct, automatic responses</td></tr>
          <tr><td>Too late</td><td>Can't be fixed</td><td></td></tr>
          </tbody></table></div>
          <p>The pit's sides get steeper the deeper you go. Fix small things early, and end the dive while it's still an easy call.</p>`],
        ["Preventing them", ul([
          "Plan every dive and assess the risk honestly.",
          "Stay fit, rested and sober.",
          "Build a rock-solid base of skills.",
          "Dive with a team you know, in matched gear.",
          "Stay within your limits.",
          "Get rescue, CPR, first aid and oxygen training, and keep it current."])],
        ["In this section", `<p><a href="#stress">Stress and problem solving</a>, <a href="#contingency">Contingencies</a> and <a href="#signals">Signals</a>.</p>`]],
      check: ["Your inflator sticks a little on descent and you have a slight headache. Carry on?", "Small problems add up. Fix the inflator before you go deeper, think about the headache (CO₂? tired?), and call the dive if either doesn't clear up."] },

    { id: "stress", label: "Stress", parent: "safety", title: "Stress and problem solving",
      lead: "Stress is normal. Panic is not, and once it starts you can't control it. Catch stress early.",
      sections: [
        ["What stress does", ul([
          "Makes it hard to think clearly.",
          "Speeds up your breathing and heart rate, so you use gas faster.",
          "Narrows your attention to one thing, often the wrong one."])],
        ["Where it comes from", ul([
          "Pressure from friends or the group.",
          "Gear that doesn't fit or that you don't know.",
          "Seasickness, injury, cold, being tired or unfit.",
          "Tasks you haven't practiced enough."])],
        ["Stop, breathe, think, act", `${ol([
            "<b>Stop</b> everything you're doing. Hover. Hold onto the line or your teammate if you can.",
            "<b>Breathe</b>: slow, deep breaths with long exhales.",
            "<b>Think</b>: what happened? What do I and my team still have? What's the safest way up or out?",
            "<b>Act</b>: deliberately, one step at a time."])}`],
        ["One problem, one answer", `<p>The more options you have to choose from in an emergency, the longer it takes to act. So decide the <b>one best response</b> to each likely problem on land, practice it until it's automatic, and use it. That's what the <a href="#contingency">Contingencies</a> page is for.</p>`]],
      check: ["You realize you're breathing hard and only watching your SPG. What do you do?", "Stop, hover and breathe slowly. Then look around, find your team, and think about what you actually need to fix."] },

    { id: "contingency", label: "Contingencies", parent: "safety", title: "Contingencies",
      lead: "Something will go wrong eventually. Decide now what you'll do, so underwater you just do it.",
      sections: [
        ["Common problems and the response", `<div class="td-table"><table>
          <thead><tr><th>Problem</th><th>Response</th></tr></thead>
          <tbody>
          <tr><td>Hard to breathe from doubles</td><td>Check the post and isolator are fully open. Still bad: switch regulators and end the dive.</td></tr>
          <tr><td>Regulator free flow or failure</td><td>Switch to the other regulator, shut the bad post, end the dive. Move toward your teammate while you do it, in case you need their long hose.</td></tr>
          <tr><td>Big gas loss</td><td>Switch and shut off (valve drill). Signal your team. Share gas if you're short. End the dive.</td></tr>
          <tr><td>Out of gas</td><td>Signal; take the long hose from your teammate; sort yourself out; end the dive together.</td></tr>
          <tr><td>Lost deco gas</td><td>Use your bottom-gas backup schedule or a teammate's deco gas.</td></tr>
          <tr><td>Wing torn or dump stuck open</td><td>Use your backup buoyancy (drysuit or second bladder). End the dive.</td></tr>
          <tr><td>Inflator stuck on</td><td>Dump gas and pull off the inflator hose. Inflate by mouth if needed. End the dive.</td></tr>
          <tr><td>Computer or timer dies</td><td>Signal, stay with your teammate's depth and time, finish on your wet-notes schedule, add time at the deeper stops.</td></tr>
          <tr><td>Oxygen toxicity signs</td><td>Signal; lower your PO₂ by going up or switching to the gas with the least oxygen.</td></tr>
          <tr><td>Breathing hard</td><td>Stop, rest, slow deep breaths. End the dive if it doesn't settle.</td></tr>
          <tr><td>Tangled</td><td>Stop. Don't spin. Back out, find the snag, or cut it with your cutter. Let your teammate help.</td></tr>
          <tr><td>Lost your team</td><td>Check depth, time and gas. Look for lights, listen, tap your tank; wait up to a minute. Not found: end the dive, do your deco, and start the missing-diver plan.</td></tr>
          </tbody></table></div>`],
        ["Practice it", `<p>Each response is drilled in class, starting on land, then in shallow water, then on real dives. If you can't do one smoothly in gloves, in the dark, it isn't ready yet.</p>`],
        ["Be ready to help", `<p>Every tech diver should be trained in <b>diver rescue</b>, <b>CPR</b>, <b>first aid</b> and <b>emergency oxygen</b>. Know where the oxygen kit is before every dive.</p>`]],
      check: ["Your right post regulator starts free flowing at 120 ft. What do you do?", "Breathe from the necklace backup, shut the right post, signal your team and end the dive. Move toward your teammate in case you need their long hose."] },

    { id: "signals", label: "Signals", parent: "safety", title: "Signals",
      lead: "Agree on your signals before every dive. A signal nobody understands is just waving.",
      sections: [
        ["Light signals", `<div class="td-table"><table>
          <thead><tr><th>Signal</th><th>Means</th></tr></thead>
          <tbody>
          <tr><td>Slow circle on the ground or a teammate's hand</td><td><b>OK?</b> / <b>OK</b> (reply with the same circle)</td></tr>
          <tr><td>Side to side</td><td><b>Look at me</b> / attention</td></tr>
          <tr><td>Fast up and down or side to side, again and again</td><td><b>Emergency</b>: come now</td></tr>
          </tbody></table></div>`],
        ["Touch contact", `<p>In bad visibility, keep a hand on your teammate's arm, leg or the line.</p>
          ${ul(["<b>Push</b> = go forward", "<b>Pull</b> = back up", "<b>Squeeze</b> = stop", "Five or more tugs or taps = emergency"])}
          <p>A short buddy line (3 to 6 ft) works too: agree on what each number of pulls means.</p>`],
        ["Hand signals worth adding", ul([
          "<b>Narcosis:</b> circle a finger beside your head.",
          "<b>Oxygen toxicity:</b> make an O with your hand, then two fingers, beside your head.",
          "<b>Gas checks:</b> show pressure in fingers (hundreds of psi or thirds), the way your team agreed.",
          "<b>Turn the dive</b> and <b>end the dive</b>: thumb back over the shoulder, thumb up."])],
        ["Signals to the surface", `${ul(["<b>Yellow or orange SMB:</b> here we are, all OK.", "<b>Red SMB</b>, or a second SMB on the same line, if your team and boat agree it: problem, send help."])}
          ${note("Check the signal plan with your boat or surface support before the dive. Different operators use different colors.")}`]],
      check: ["In zero visibility your teammate squeezes your arm. What does it mean?", "Stop."] }
  ];

  window.LDTechContent = { PAGES };
})();
