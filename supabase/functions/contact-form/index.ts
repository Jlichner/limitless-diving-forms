// Limitless Diving: the public "Contact us" form (contact.html). Supabase Edge Function "contact-form".
//
// Anyone can send it, signed in or not. The message is emailed through Resend to CONTACT_EMAIL, with
// "Reply-To" set to the sender, so pressing Reply in your mailbox answers them directly. A short Telegram
// alert goes out too, if the Telegram secrets from "notify-signup" are set.
//
// Spam protection (the form is open to the whole internet):
//   • a hidden "website" field that people never see; bots that fill it in are quietly ignored
//   • the form must have been open at least 3 seconds before sending (bots send instantly)
//   • at most 3 messages an hour and 6 a day from one connection, and 40 a day in total
//     (log_contact_message in supabase/schema.sql; the connection is stored only as a scrambled hash)
//   • messages with lots of web links are refused
// Nothing is ever emailed to the address the sender typed, so the form can't be used to spam other people.
//
// Secrets (Supabase → Edge Functions → Secrets):
//   RESEND_API_KEY      already set for "send-email".
//   CONTACT_EMAIL       optional. Where messages go. Default: info@limitless-diving.com (commas for several)
//   CONTACT_FROM        optional. Default: Limitless Diving website <noreply@limitless-diving.com>
//   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID   optional, already set for "notify-signup".
//
// This file has no imports, so it can be pasted straight into the Supabase dashboard editor.
// Turn "Verify JWT" OFF for this function: visitors who aren't signed in must be able to use it.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const TOPICS = ["General question", "Classes and courses", "Coaching sessions", "Lake Hydra tours", "Dive Team 6", "Other"];
const EMAIL_RE = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;

function reply(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
}
function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
// One line of plain text: no line breaks (keeps headers and subjects clean).
const oneLine = (v: unknown, max: number) => String(v ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

async function sha256(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply(405, { error: "Use POST." });

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return reply(400, { error: "The message wasn't readable." }); }

  // Bots: the hidden field is filled in, or the form was sent too fast. Answer "sent" so they move on.
  const openedMs = Number(b.openedMs);
  if (oneLine(b.website, 200) || !(openedMs >= 3000)) return reply(200, { sent: true });

  const name = oneLine(b.name, 120), email = oneLine(b.email, 200), phone = oneLine(b.phone, 40);
  const topic = TOPICS.includes(String(b.topic)) ? String(b.topic) : "General question";
  const message = String(b.message ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 5000);
  if (!name) return reply(400, { error: "Please add your name." });
  if (!EMAIL_RE.test(email)) return reply(400, { error: "Please check your email address." });
  if (message.length < 5) return reply(400, { error: "Please write a message." });
  if ((message.match(/https?:\/\/|www\./gi) || []).length > 3) return reply(400, { error: "Please send fewer web links, or email us directly." });

  // Rate limit (and keep a copy of the message) in the database.
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "", KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("cf-connecting-ip") || "unknown";
  const ipHash = await sha256("ld-contact:" + ip);
  const log = await fetch(`${SUPABASE_URL}/rest/v1/rpc/log_contact_message`, {
    method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_ip_hash: ipHash, p_name: name, p_email: email, p_phone: phone, p_topic: topic, p_message: message }),
  });
  if (log.ok) {
    if ((await log.json()) === false) return reply(429, { error: "Thanks, we already have your messages. Please wait a while before sending another, or email us directly." });
  } else {
    // Not set up yet (schema.sql not re-run) or a database hiccup: still send, so no one is lost.
    console.error("log_contact_message", log.status, await log.text());
  }

  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") || "";
  const to = (Deno.env.get("CONTACT_EMAIL") || "info@limitless-diving.com").split(",").map((x) => x.trim()).filter((x) => EMAIL_RE.test(x));
  const FROM = Deno.env.get("CONTACT_FROM") || "Limitless Diving website <noreply@limitless-diving.com>";
  if (!RESEND_API_KEY || !to.length) return reply(500, { error: "The contact form isn't set up yet." });

  const when = new Date().toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  const rows: [string, string][] = [["Name", name], ["Email", email], ["Phone", phone], ["Topic", topic], ["Sent", when]];
  const text = rows.filter((r) => r[1]).map((r) => `${r[0]}: ${r[1]}`).join("\n") + "\n\n" + message + "\n\nPress Reply to answer " + name + ".";
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#0c2233">` +
    `<table style="border-collapse:collapse;margin:0 0 14px">` +
    rows.filter((r) => r[1]).map((r) => `<tr><td style="padding:2px 14px 2px 0;color:#5a6b7b">${r[0]}</td><td style="padding:2px 0">${escapeHtml(r[1])}</td></tr>`).join("") +
    `</table><div style="white-space:pre-wrap;border-left:3px solid #3ab8ff;padding:4px 0 4px 12px">${escapeHtml(message)}</div>` +
    `<p style="margin:14px 0 0;color:#5a6b7b;font-size:13px">Sent from the Contact us form on limitless-diving.com. Press Reply to answer ${escapeHtml(name)}.</p></div>`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to, reply_to: email, subject: `Website message: ${topic} · ${name}`.slice(0, 200), text, html }),
  });
  if (!r.ok) { console.error("Resend error", r.status, await r.text()); return reply(502, { error: "Your message couldn't be sent just now." }); }

  const TG_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") || "", TG_CHAT = Deno.env.get("TELEGRAM_CHAT_ID") || "";
  if (TG_TOKEN && TG_CHAT) {
    const msg = [`✉️ New website message (${topic})`, `From: ${name} · ${email}${phone ? " · " + phone : ""}`,
      `"${message.slice(0, 500)}${message.length > 500 ? "…" : ""}"`, `Full message is in ${to[0]}.`].join("\n");
    const t = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TG_CHAT, text: msg, disable_web_page_preview: true }),
    });
    if (!t.ok) console.error("Telegram error", t.status, await t.text());
  }
  return reply(200, { sent: true });
});
