/* Limitless Diving — public "Available classes" page. Lists every course in the catalog (catalog.js) with a
   short description, and opens a detail view for each one (#course=<id>) with the standards from the NAUI
   manual, the next scheduled dates from the class calendar, and a link to the agency's own site. */
(function () {
  "use strict";
  const fph = v => window.fmtPhone ? window.fmtPhone(v) : String(v || "");

  const G = window.LDCalGrid, esc = G.esc, CAT = window.LDCatalog;
  const main = document.getElementById("pub");
  let data = { classes: [], contact: {} };

  // Groups on the list, in order. A course goes in the first group whose test it passes.
  const START = ["naui-intro", "naui-tandem", "naui-sas", "naui-skin", "naui-scuba-diver", "naui-hookah", "naui-adaptive",
    "open-water", "naui-experienced", "naui-refresher"];
  const CORE = ["naui-aow", "rescue", "naui-master", "naui-nitrox"];
  const GROUPS = [
    { title: "Start diving", about: "No certification needed for most of these.", test: c => START.includes(c.id) },
    { title: "Keep going", about: "The core path after Open Water.", test: c => CORE.includes(c.id) },
    { title: "Specialties", about: "Focus on one kind of diving.", test: c => c.agency === "NAUI" && !c.leadership },
    { title: "Technical diving", about: "Beyond recreational limits, with NAUI Technical and TDI.", test: c => c.agency !== "NAUI" },
    { title: "Leadership", about: "Become a dive professional.", test: c => c.leadership }
  ];

  function safeEmail(e) { return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(e || "") ? e : ""; }
  function telHref(p) { const d = String(p || "").replace(/[^\d+]/g, ""); return d.length >= 7 ? "tel:" + d : ""; }
  function upcoming(c) { return data.classes.filter(k => k.course === c.app || k.course === c.id); }
  function askHref(c) {
    const ct = data.contact || {}, email = safeEmail(ct.email);
    return email ? `mailto:${email}?subject=${encodeURIComponent("Course: " + c.fullName)}` : telHref(ct.phone);
  }
  function dives(s) {
    if (s.dives == null) return s.divesNote || "";
    return s.dives + " open water dive" + (s.dives === 1 ? "" : "s") + (s.divesNote ? ". " + s.divesNote : "");
  }

  function ageChip(s) {
    const a = s && String(s.age || ""), n = a && /^(\d+)/.exec(a);
    // Also show the youngest age the standard allows: junior certification, or younger with parental consent.
    const jr = /junior[^0-9]*(\d+)/i.exec(a), pc = /(\d+) with parental consent/i.exec(a);
    const extra = jr ? ` · junior ${jr[1]}+` : pc && pc[1] !== (n && n[1]) ? ` · ${pc[1]}+ with consent` : "";
    return n ? `<span>Age ${n[1]}+${extra}</span>` : /no minimum/i.test(a || "") ? "<span>Any age</span>" : "";
  }
  function card(c) {
    const s = c.std, next = upcoming(c)[0];
    return `<a class="pub-card course-card" href="#course=${esc(c.id)}">
      <span class="eyebrow">${esc(c.agency)}</span>
      <h3>${esc(c.name)}</h3>
      ${c.about ? `<p>${esc(c.about)}</p>` : ""}
      <span class="facts">${ageChip(s)}${next ? `<span class="soon">Next: ${esc(G.range(next.dates) || "dates soon")}</span>` : ""}</span>
      <span class="more">Course details ›</span>
    </a>`;
  }

  function list() {
    const left = CAT.COURSES.slice(), sections = [];
    GROUPS.forEach(g => {
      const order = (c) => { const i = START.concat(CORE).indexOf(c.id); return i < 0 ? 999 : i; };
      const mine = left.filter(g.test).sort((a, b) => order(a) - order(b));  // stable: catalog order otherwise
      mine.forEach(c => left.splice(left.indexOf(c), 1));
      if (mine.length) sections.push(`<section aria-labelledby="g-${sections.length}"><div class="course-group"><h2 id="g-${sections.length}">${esc(g.title)}</h2><p>${esc(g.about)}</p></div>
        <div class="pub-list">${mine.map(card).join("")}</div></section>`);
    });
    main.innerHTML = `<section class="pub-hero"><h1>Available classes</h1>
        <p>Every course Limitless Diving teaches. Open one to see what it covers, what you need to start, and when it runs next. Training dives can be held at Lake Hydra in Bethlehem, PA, our local lake, or with mobile training anywhere on the East Coast.</p></section>
      <div class="photo-strip"><img src="photos/reel-drysuit.webp" alt="Diver in a drysuit running a line from a reel">
        <img src="photos/lift-bags.webp" alt="Diver raising a statue with two orange lift bags">
        <img src="photos/wreck-green.webp" alt="Technical diver with doubles lighting up a wreck"></div>
      ${specials()}${sections.join("")}${foot()}`;
  }

  // Coaching and tours (offerings.js), shown at the top of the list. They aren't certification courses, so
  // each has its own page, offering.html (offering.js), with its upcoming dates; Request opens Request a
  // class with that listing picked.
  let offers = [];
  function specials() {
    if (!offers.length) return "";
    return `<section aria-labelledby="g-specials"><div class="course-group"><h2 id="g-specials">Coaching and tours</h2>
        <p>Not a certification course? Sharpen a skill with an instructor, or spend a day exploring with a divemaster.</p></div>
      <div class="pub-list special-list">${offers.map(o => `<div class="pub-card course-card special-card" id="special-${esc(o.id)}">
        ${o.tag ? `<span class="eyebrow">${esc(o.tag)}</span>` : ""}<h3>${esc(o.name)}</h3>${o.about ? `<p>${esc(o.about)}</p>` : ""}
        ${o.price ? `<span class="facts"><span class="price">${esc(o.price)}</span></span>` : ""}
        <div class="course-actions"><a class="btn primary" href="offering.html?id=${encodeURIComponent(o.id)}">Dates and details ›</a>
          <a class="btn" href="request.html?course=offer-${encodeURIComponent(o.id)}">Request</a></div>
      </div>`).join("")}</div></section>`;
  }
  if (window.LDOfferings) window.LDOfferings.load(true).then(list => { offers = list; if (!/^#course=/.test(location.hash)) route(); });

  function detail(c) {
    const s = c.std, ask = askHref(c), site = CAT.AGENCY_SITES[c.agency], dates = upcoming(c);
    const facts = s ? `<dl class="course-facts">
        ${s.age ? `<dt>Minimum age</dt><dd>${esc(s.age)}</dd>` : ""}
        ${s.prereqs && s.prereqs.length ? `<dt>To start</dt><dd><ul>${s.prereqs.map(p => `<li>${esc(p)}</li>`).join("")}</ul></dd>` : ""}
        ${dives(s) ? `<dt>Dives</dt><dd>${esc(dives(s))}</dd>` : ""}
        ${s.depth ? `<dt>Max depth</dt><dd>${esc(s.depth)}</dd>` : ""}
      </dl>${CAT.source(c) ? `<p class="src">From the ${esc(CAT.source(c).replace(/, p\. /, ", page "))}.</p>` : ""}`
      : `<p>Ask us about prerequisites, dives and depth limits for this course.</p>`;
    main.innerHTML = `<p><a class="back" href="#">‹ All available classes</a></p>
      <section class="pub-hero"><span class="eyebrow">${esc(c.agency)}${c.leadership ? " · Leadership" : ""}</span><h1>${esc(c.name)}</h1>
        ${c.about ? `<p>${esc(c.about)}</p>` : ""}${c.cert !== c.name ? `<p>Certification: ${esc(c.cert)}</p>` : ""}</section>
      <section class="panel course-detail" aria-label="Course standards"><h2>What you need</h2>${facts}</section>
      <section class="panel course-detail" aria-label="Scheduled classes"><h2>Scheduled classes</h2>
        ${dates.length ? `<ul class="course-dates">${dates.map(k => `<li><a href="classes.html#class-${esc(k.id)}">${esc(k.title || c.name)}</a> <span>${esc(G.range(k.dates) || "Dates to be announced")}</span>${k.seatsLeft === 0 ? " <em>(full, waitlist)</em>" : ""}</li>`).join("")}</ul>`
          : `<p>No dates are set yet. Get in touch and we'll plan it with you.</p>`}
        <div class="course-actions"><a class="btn primary" href="request.html?course=${encodeURIComponent(c.id)}">Request this course</a>
          ${ask ? `<a class="btn" href="${esc(ask)}">Ask a question</a>` : ""}
          ${site ? `<a class="btn" href="${esc(site)}" target="_blank" rel="noopener">More from ${esc(c.agency.split(" ")[0])} ↗</a>` : ""}</div></section>
      ${foot()}`;
    window.scrollTo(0, 0);
  }

  function foot() {
    const ct = data.contact || {}, email = safeEmail(ct.email), tel = telHref(ct.phone);
    const contact = [ct.instructor ? esc(ct.instructor) : "", email ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : "", tel ? `<a href="${esc(tel)}">${esc(fph(ct.phone))}</a>` : ""].filter(Boolean).join(" · ");
    return contact ? `<footer class="pub-foot">Questions? ${contact}.</footer>` : "";
  }

  function route() {
    const m = /^#course=([\w-]+)$/.exec(location.hash), c = m && CAT.find(m[1]);
    if (c) { document.title = c.name + " · Limitless Diving"; detail(c); }
    else {
      document.title = "Available Scuba Classes · Limitless Diving"; list();
      // A link straight to one Coaching and tours card (the left menu's Coaching sessions / Lake Hydra tours).
      const sp = /^#special-[\w-]+$/.test(location.hash) && document.getElementById(location.hash.slice(1));
      if (sp) { sp.classList.add("picked"); window.scrollTo(0, Math.max(0, sp.getBoundingClientRect().top + window.scrollY - 80)); }
    }
  }
  window.addEventListener("hashchange", route);

  // Upcoming classes and contact details: the online calendar if it's set up, otherwise classes.json.
  async function fromSupabase() {
    const cfg = window.LD_SUPABASE || {}, url = (function (u) { try { const x = new URL(String(u || "").trim()); return x.protocol === "https:" ? x.origin : ""; } catch (e) { return ""; } })(cfg.url), key = String(cfg.key || "").trim();
    if (!url || key.length < 20) return null;
    const get = (path) => fetch(url + "/rest/v1/" + path, { headers: { apikey: key }, cache: "no-store" })
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    const [settings, rows] = await Promise.all([get("calendar_settings?id=eq.1&select=*"), get("classes?select=*")]);
    const s = settings && settings[0];
    if (!s) return null;
    return { contact: { instructor: s.instructor, phone: s.phone, email: s.email },
      classes: (rows || []).map(k => ({ id: k.id, course: k.course, title: k.title, dates: k.dates, seatsLeft: k.seats_left })) };
  }
  function fromFile() { return fetch("classes.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null); }

  route();  // show the courses right away; dates and contact fill in when they load
  fromSupabase().catch(() => null).then(d => d || fromFile()).catch(() => null).then(d => {
    if (!d || typeof d !== "object") return;
    const t = G.today();
    data.contact = d.contact || {};
    data.classes = (Array.isArray(d.classes) ? d.classes : [])
      .map(k => Object.assign({}, k, { dates: (Array.isArray(k.dates) ? k.dates : []).filter(x => G.parse(x)).sort() }))
      .filter(k => k.dates.length && G.lastDate(k.dates) >= t)
      .sort((a, b) => G.firstDate(a.dates).localeCompare(G.firstDate(b.dates)));
    route();
  });
})();
