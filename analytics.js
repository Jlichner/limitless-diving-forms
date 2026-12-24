/* Visitor analytics (PostHog web analytics): page views, visits, where people come from.
   Loaded from the <head> of every page. Settings, on purpose:
   - Page views and page leaves only. Autocapture is off, so clicks and the text on
     staff and student screens (names, records) are never sent.
   - Session recording is off.
   - No person profiles: visitors stay anonymous; nobody is identified.
   - Sign-in links (#access_token=...), the unsubscribe token (?t=...) and other
     tokens are stripped from every URL before an event leaves the browser.
   - Nothing is sent when the site is opened locally (file:// or localhost).
   The project key below is PostHog's public browser key; it can only send events. */
(function () {
  "use strict";
  var host = location.hostname;
  if (location.protocol === "file:" || host === "localhost" || host === "127.0.0.1" || host === "") return;

  // PostHog's standard loader snippet.
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog&&window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags on onFeatureFlags onSessionId identify setPersonProperties group resetGroups reset get_distinct_id getGroups get_session_id alias set_config startSessionRecording stopSessionRecording captureException get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

  var SECRET_PARAMS = ["t", "token", "code", "access_token", "refresh_token", "token_hash", "type"];

  // Remove the hash and any token-like query values from a URL on this site.
  function cleanUrl(v) {
    if (typeof v !== "string" || v.indexOf(host) === -1) return v;
    try {
      var u = new URL(v);
      if (u.hostname !== host) return v;
      u.hash = "";
      SECRET_PARAMS.forEach(function (k) { u.searchParams.delete(k); });
      return u.toString();
    } catch (e) { return v.split("#")[0].split("?")[0]; }
  }
  function cleanProps(p) {
    if (!p) return;
    Object.keys(p).forEach(function (k) { if (typeof p[k] === "string") p[k] = cleanUrl(p[k]); });
  }

  window.posthog.init("phc_niY9PB9gsBAQaVYFtSHbi7iU4JvkSmXmbSKy8FTXXWgY", {
    api_host: "https://us.i.posthog.com",
    person_profiles: "identified_only",
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: false,
    capture_dead_clicks: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_capture_url_hashes: true,
    before_send: function (ev) {
      if (!ev) return ev;
      cleanProps(ev.properties);
      cleanProps(ev.$set);
      cleanProps(ev.$set_once);
      return ev;
    }
  });
})();
