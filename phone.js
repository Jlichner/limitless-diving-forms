/* Phone numbers in one style across the site: ###-###-####.
   fmtPhone(v) formats a US number (10 digits, or 11 starting with 1). Anything else
   (extensions, international, partial) is left as typed, trimmed.
   Every <input type="tel"> on the page is formatted as you type and when it's filled in. */
(function () {
  function fmtPhone(v) {
    const s = String(v == null ? "" : v).trim();
    if (/[a-z]/i.test(s) || (s[0] === "+" && !/^\+\s*1/.test(s))) return s;   // extension, words or non-US
    let d = s.replace(/\D/g, "");
    if (d.length === 11 && d[0] === "1") d = d.slice(1);
    if (d.length !== 10) return s;
    return d.slice(0, 3) + "-" + d.slice(3, 6) + "-" + d.slice(6);
  }
  // While typing: 484 → 484-894 → 484-894-6687. Only US-looking input, only when typing at the end.
  function typing(v) {
    if (/[^\d\s().\-]/.test(v)) return v;
    const d = v.replace(/\D/g, "");
    if (!d || d.length > 10) return v;
    if (d.length <= 3) return d;
    if (d.length <= 6) return d.slice(0, 3) + "-" + d.slice(3);
    return d.slice(0, 3) + "-" + d.slice(3, 6) + "-" + d.slice(6);
  }
  function isTel(el) { return el && el.tagName === "INPUT" && el.type === "tel"; }
  function setVal(el, nv) { if (nv !== el.value) el.value = nv; }

  document.addEventListener("input", e => {
    const el = e.target;
    if (!isTel(el) || (e.inputType || "").startsWith("delete")) return;
    if (el.selectionStart !== el.value.length) return;
    setVal(el, typing(el.value));
  }, true);
  // Format on leaving the box; fire input/change so pages that save on change see the new value.
  document.addEventListener("blur", e => {
    const el = e.target;
    if (!isTel(el)) return;
    const nv = fmtPhone(el.value);
    if (nv !== el.value) { el.value = nv; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }
  }, true);
  // Boxes filled in from saved data show the formatted number too.
  function sweep(root) {
    (root.querySelectorAll ? root.querySelectorAll('input[type="tel"]') : []).forEach(el => {
      if (document.activeElement !== el) setVal(el, fmtPhone(el.value));
    });
  }
  function start() {
    sweep(document);
    let queued = false;
    new MutationObserver(() => {
      if (queued) return; queued = true;
      requestAnimationFrame(() => { queued = false; sweep(document); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  window.fmtPhone = fmtPhone;
})();
