// Helper for suite-B: serve as /__t?n=bseed. Set window.__P to A, P, F, G1, G2, G3, S1, S0 or L, eval this, then (after the reload) set window.__PHASE and run suite-B.
// Step 1 of a suite-B phase: reset (unless P), seed garbled storage for G phases, then load the page fresh.
// Expects window.__P = phase name.
(() => {
  const P = window.__P;
  const ALL = Object.keys(self.DD_KIT.GATES).join(",");
  const KEYS = ["ea-adm-choices","ea-adm-pack-jeemain","ea-adm-track-josaa","ea-adm-track-mcc","ea-adm-track-other","ea-attempts","ea-bsub","ea-calnudge","ea-cards","ea-cat","ea-chat","ea-chatctx","ea-chatlang","ea-chatn","ea-chatsaved","ea-col-18","ea-col-email","ea-col-move","ea-col-sem1","ea-days","ea-dismiss","ea-docs","ea-drop","ea-exday-ovn","ea-exday-trv","ea-exday-jeemain","ea-feed","ea-gb-day","ea-kit-keys","ea-lang","ea-me","ea-mistakes","ea-mock","ea-money-bank","ea-money-coach","ea-money-diary","ea-myforms-apps","ea-myforms-pay","ea-myforms-same","ea-par-counsel","ea-plan","ea-prac-sub","ea-pred","ea-revs","ea-safestay","ea-score-mine","ea-sdates","ea-size","ea-state","ea-theme","ea-ticks","ea-timer","ea-tlog","ea-today","ea-trusted","ea-vlang","ea-vnote","ea-vrate"];
  if (P !== "P") { localStorage.clear(); sessionStorage.clear(); }
  const set = (f) => KEYS.forEach(k => localStorage.setItem(k, f(k)));
  if (P === "G1") set(() => "{not json");
  if (P === "G2") { set(() => '{"x":5}'); localStorage.setItem("ea-prac-sub", '"constructor"'); localStorage.setItem("ea-mock", '{"cur":5,"hist":"abc"}'); localStorage.setItem("ea-cards", "7"); localStorage.setItem("ea-attempts", '"abc"'); }
  if (P === "G3") { set(() => '[1,"<img src=x onerror=window.__xss=1>",null,{"t0":"abc"}]'); localStorage.setItem("ea-prac-sub", '"__proto__"'); localStorage.setItem("ea-mock", '{"cur":{"t0":"abc","q":[]},"hist":[]}'); localStorage.setItem("ea-me", '{"name":"<img src=x onerror=window.__xss=1>"}'); localStorage.setItem("ea-sdates", JSON.stringify(Array.from({length:500}, (_, i) => ({ t: "x".repeat(200) + i, d: "2027-02-" + (i % 28 + 1) })))); }
  const flags = P === "A" || P === "P" ? null : P === "S1" ? "money" : P === "S0" ? "" : ALL;
  if (P === "S0") localStorage.setItem("ea-flags", '["money"]');
  const q = flags === null ? "?r=" + Date.now() : "?flags=" + flags + "&r=" + Date.now();
  location.href = "/" + q + "#exams";
  return q;
})();
