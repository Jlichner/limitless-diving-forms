/* Limitless Diving — Contact us form (contact.html). Sends the message to the "contact-form" Supabase Edge
   Function (supabase/functions/contact-form), which emails it to info@limitless-diving.com with Reply-To set
   to the sender. Anyone can use it; no sign-in needed. If it can't be sent, the page says to email us instead. */
(function () {
  "use strict";
  const fph = v => window.fmtPhone ? window.fmtPhone(v) : String(v || "");
  const form = document.getElementById("ct-form");
  if (!form) return;
  const opened = Date.now();
  const $ = (id) => document.getElementById(id);
  const note = $("ct-note"), send = $("ct-send");
  const EMAIL = "info@limitless-diving.com";
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function say(text, kind, html) {
    note.hidden = !text;
    note.className = "acct-note" + (kind ? " " + kind : "");
    note.setAttribute("role", kind === "bad" ? "alert" : "status");
    if (html) note.innerHTML = html; else note.textContent = text || "";
  }
  const fallback = (msg) => say(msg, "bad", `${esc(msg)} You can also email us at <a href="mailto:${EMAIL}">${EMAIL}</a>.`);

  // Links can pick the topic: contact.html?topic=classes, coaching or hydra.
  const TOPICS = { classes: "Classes and courses", coaching: "Coaching sessions", hydra: "Lake Hydra tours" };
  const topic = new URLSearchParams(location.search).get("topic");
  if (Object.prototype.hasOwnProperty.call(TOPICS, topic)) $("ct-topic").value = TOPICS[topic];

  // Signed-in visitors: fill in their name and email.
  const C = window.LDCloud;
  if (C && C.ready && typeof C.ready.then === "function") C.ready.then(() => {
    const u = C.user; if (!u) return;
    if (!$("ct-email").value && u.email) $("ct-email").value = u.email;
    const n = u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name);
    if (!$("ct-name").value && n) $("ct-name").value = n;
  }).catch(() => {});

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = {
      name: $("ct-name").value.trim(), email: $("ct-email").value.trim(), phone: fph($("ct-phone").value),
      topic: $("ct-topic").value, message: $("ct-message").value.trim(), website: $("ct-website").value,
      openedMs: Date.now() - opened
    };
    if (!body.name) { say("Please add your name.", "bad"); $("ct-name").focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) { say("Please check your email address.", "bad"); $("ct-email").focus(); return; }
    if (body.message.length < 5) { say("Please write a message.", "bad"); $("ct-message").focus(); return; }

    const cfg = window.LD_SUPABASE || {};
    if (!cfg.url || !cfg.key) { fallback("The form isn't connected right now."); return; }
    send.disabled = true; send.textContent = "Sending…"; say("", "");
    try {
      const r = await fetch(cfg.url.replace(/\/$/, "") + "/functions/v1/contact-form", {
        method: "POST", headers: { "Content-Type": "application/json", apikey: cfg.key, Authorization: "Bearer " + cfg.key },
        body: JSON.stringify(body)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.sent) throw new Error(j.error || "Your message couldn't be sent just now.");
      form.closest("section").innerHTML = `<div class="ct-done" role="status"><h2>Thanks, ${esc(body.name.split(" ")[0])}!</h2>
        <p>Your message is on its way. We'll reply to <b>${esc(body.email)}</b> soon.</p>
        <p><a class="btn" href="available-classes.html">See available classes</a></p></div>`;
    } catch (err) {
      send.disabled = false; send.textContent = "Send message";
      fallback(err && err.message || "Your message couldn't be sent just now.");
    }
  });
})();
