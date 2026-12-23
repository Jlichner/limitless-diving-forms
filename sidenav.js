/* Limitless Diving — the one left-hand menu for the whole site.
   index.html draws it with app.js (renderNav); every other page loads this file, which swaps the old
   top bar (nav.pubnav, kept hidden for older scripts) for the same left menu, with the page beside it.
   To add, rename or move a menu item, change GROUPS / LINKS / EXTERNAL here: both menus follow. */
(function () {
  "use strict";

  // Items are [id, label]. Ids in LINKS are separate pages, ids in EXTERNAL open another website in a new tab,
  // anything else is a view inside index.html (index.html#id).
  const LINKS = { home: "index.html", account: "account.html", values: "core-values.html", contact: "contact.html", available: "available-classes.html",
    request: "request.html", coaching: "offering.html?id=coaching", hydra: "offering.html?id=hydra", nitrox: "nitrox.html", planner: "dive-planner.html",
    physics: "diving-physics.html", tech: "tech-diving.html", dt6: "dive-team-6.html", divemap: "dive-map.html",
    sitemaps: "site-maps.html" };
  const EXTERNAL = { teamfinder: "https://www.diveteamfinder.com/", packing: "https://www.divepacking.com/",
    gear: "https://www.etsy.com/shop/TechdiveCreations", lakehydra: "https://www.lakehydra.com/",
    swag: "https://dive-team-6.printful.me" };  // Swag = the Printful t-shirt shop.

  // allowed(role) says whether the signed-in person may see staff groups ("divemaster" / "instructor").
  function groups(allowed, opts) {
    const LC = window.LDCloud || {}, o = opts || {};
    const tools = [["nitrox", "Nitrox calculator"], ["planner", "Dive planner"], ["physics", "Diving physics"]]
      .filter(([m]) => !(LC.toolAccess && LC.toolAccess[m] === false)).concat(LC.techAccess ? [["tech", "Elements of Technical Diving"]] : []);
    return [
      [null, [["home", "Home"], ["account", "Student portal"]]],
      ["About", [["values", "Core values"], ["contact", "Contact us"]]],
      ["Classes", [["calendar", "Calendar"], ["available", "Available classes"], ["request", "Request a class"], ["coaching", "Coaching sessions"], ["hydra", "Lake Hydra tours"]]],
      tools.length && ["Tools", tools],
      ["Teams", [["dt6", "Dive Team 6"], ["divemap", "Dive map"], ["sitemaps", "Site maps"]]],
      ["Links", [["teamfinder", "Dive Team Finder"], ["packing", "Dive Packing Checklist"], ["gear", "Gear"], ["swag", "Swag"], ["lakehydra", "Lake Hydra"]]],
      allowed("divemaster") && ["Records", [["students", "Student accounts"]].concat(o.catalog === false ? [] : [["catalog", "Courses"]])],
      allowed("instructor") && ["Business", [["classes", "Classes"], ["scheduling", "Scheduling"], ["emailgroups", "Email groups"], ["invoices", "Invoices"], ["accounting", "Accounting"], ["program", "Settings"]]]
    ].filter(Boolean);
  }

  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const extLink = (href, l, cls) => `<a class="${cls} ext" href="${href}" target="_blank" rel="noopener">${esc(l)} <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>`;

  window.LDNav = { groups, LINKS, EXTERNAL, esc, extLink };

  // "Admin Log in" / "✓ Admin" button: at the bottom of the left menu on computers; on phones (menu is one
  // scrolling row) it sits in the header's bottom-right corner under the title. Same element, moved.
  function placeAdmin() {
    const b = document.getElementById("admin-login"), nav = document.querySelector("nav.sidenav"), head = document.querySelector(".topbar .head-right");
    if (!b || !nav || !head) return;
    const wide = !window.matchMedia("(max-width: 820px)").matches;
    if (wide && b.parentNode !== nav) nav.appendChild(b);
    else if (!wide && b.parentNode !== head) head.appendChild(b);
  }
  if (typeof document !== "undefined") {
    const go = () => { placeAdmin(); window.matchMedia("(max-width: 820px)").addEventListener("change", placeAdmin); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else setTimeout(go, 0);
  }

  // ---------- other pages: build the left menu ----------
  const old = typeof document !== "undefined" && document.querySelector("nav.pubnav");
  if (!old) return;   // index.html (app.js draws its own) or a page without a menu

  // Which item is this page? Public calendar pages (classes.html, event.html) light up Calendar.
  const page = location.pathname.split("/").pop() || "index.html";
  const qid = new URLSearchParams(location.search).get("id");
  function current(id) {
    if (id === "calendar") return page === "classes.html" || page === "event.html";
    if (id === "sitemaps") return page === "site-maps.html" || /-map\.html$/.test(page) && page !== "dive-map.html";
    const href = LINKS[id]; if (!href) return false;
    const [p, q] = href.split("?");
    return p === page && (!q || q === "id=" + qid);
  }
  function allowed(role) { const C = window.LDCloud; return !!(C && C.configured && C.user && C.can && C.can(role)); }

  const side = document.createElement("nav");
  side.className = "sidenav no-print"; side.setAttribute("aria-label", "Main");
  side.innerHTML = `<div class="nav-modes"></div>`;
  function draw() {
    side.firstChild.innerHTML = groups(allowed, {}).map(([g, items]) => (g ? `<span class="nav-group">${esc(g)}</span>` : "") + items.map(([id, l]) => {
      if (EXTERNAL[id]) return extLink(EXTERNAL[id], l, "navbtn");
      const on = current(id), href = LINKS[id] || "index.html#" + id;
      return `<a class="navbtn ${id}${on ? " active" : ""}" href="${href}"${on ? ' aria-current="page"' : ""}>${esc(l)}</a>`;
    }).join("")).join("");
  }
  draw();

  // Page layout: menu on the left, everything that followed the old top bar on the right.
  const wrap = document.createElement("div"); wrap.className = "layout side-layout";
  const right = document.createElement("div"); right.className = "side-main";
  const move = [];
  for (let n = old.nextElementSibling; n; n = n.nextElementSibling) {
    if (n.tagName === "SCRIPT" || n.tagName === "TEMPLATE" || n.tagName === "DIALOG" || n.classList.contains("toast")) continue;
    move.push(n);
  }
  move.forEach(n => right.appendChild(n));
  wrap.appendChild(side); wrap.appendChild(right);
  old.hidden = true; old.classList.add("pubnav-old");
  old.insertAdjacentElement("afterend", wrap);
  document.body.classList.add("has-sidenav");
  // Phones: the menu is one scrolling row (styles.css), so scroll this page's item into view.
  const act = side.querySelector(".active");
  if (act && window.matchMedia("(max-width: 820px)").matches) side.scrollLeft += act.getBoundingClientRect().left - side.getBoundingClientRect().left - 12;

  // Redraw when someone logs in or out (tools, Elements of tech diving, staff groups).
  const C = window.LDCloud;
  if (C && C.onChange) C.onChange(draw);
})();
