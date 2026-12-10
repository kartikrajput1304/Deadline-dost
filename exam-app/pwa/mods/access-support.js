/* Disability support in exams (FEATURE-PLAN-2 idea 141). Guide tab, group "Documents". MODS group: "guide".
   Section: access-support, gate f141. ⚠ REVIEW BEFORE THE FLAG IS TURNED ON: a lawyer and someone who knows the
   disability rules must check every word, and the per-exam rows against each bulletin.
   Data: mods/access-data.js (self.DD_ACCESS), loaded the first time this section is drawn. Exams without a row show
   "not read yet" and link to the exam's own website. No legal or medical advice.
   Storage: none. The chosen exam is kept in memory only. */
(() => {
  const DD = self.DD;
  if (!DD) return;
  const T = (k, fb, v) => DD.t("access." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const ext = (url, text) => { const u = DD.safeUrl(url); return u ? `<a href="${E(u)}" target="_blank" rel="noopener">${E(text)} ↗</a>` : E(text); };
  const p = s => `<p>${s}</p>`;
  const A = () => self.DD_ACCESS && self.DD_ACCESS.general && self.DD_ACCESS.exams ? self.DD_ACCESS : null;
  const FIELDS = [["form", "In the application form"], ["cert", "Certificate to upload"], ["time", "Extra (compensatory) time"], ["scribe", "Scribe"]];
  let pick = "";

  // Exams with a row, in the app's own exam order.
  const withRows = D => DD.exams.filter(x => D.exams[x.id]).map(x => x.id);
  function defaultPick(D) {
    const ids = withRows(D);
    if (pick && D.exams[pick]) return pick;
    return DD.follows().find(id => D.exams[id]) || ids[0] || "";
  }
  function row(D, id) {
    const x = DD.byId[id], r = D.exams[id];
    if (!x) return "";
    if (!r) return p(`${E(T("none", "We haven't read this exam's bulletin for disability support yet. Check its official website:"))} ${ext(x.u, x.n)}`);
    const shown = FIELDS.filter(([k]) => r[k]);
    const oldCycle = shown.some(([k]) => r[k].st !== "o");
    return `<dl class="dd-kv">${shown.map(([k, label]) => `<dt>${E(T("f." + k, label))}</dt><dd>${DD.fact(r[k])}</dd>`).join("")}</dl>`
      + (oldCycle ? p(`<span class="meta">${E(T("old", "From the {y} bulletin. This year's bulletin is not out yet, so it is not shown as confirmed. Open the source to read last year's rule.", { y: r.cycle || "" }))}</span>`) : "")
      + (shown.length < FIELDS.length ? p(`<span class="meta">${E(T("part", "Points not listed here were not found in the bulletin we read."))}</span>`) : "")
      + p(`${E(T("site", "Official website:"))} ${ext(x.u, x.n)}`);
  }

  function html() {
    const D = A();
    if (!D) return `<p class="meta">${E(T("loading", "Loading…"))}</p>`;
    const G = D.general, ids = withRows(D), cur = defaultPick(D);
    const until = G.rulesUntil && G.rulesUntil.st === "o" ? G.rulesUntil.v : "";
    const changing = until && DD.isDate(until) ? (DD.days(until) < 0
      ? T("chg.past", "The rules in force may have changed after {d}. Check DEPwD's page and your exam's bulletin.", { d: DD.fmt(until) })
      : T("chg.soon", "These rules are in force until {d}, or until further orders. They may change after that: check DEPwD's page and your exam's bulletin.", { d: DD.fmt(until) })) : "";
    return p(E(T("intro", "Students with a disability may get a scribe (someone who reads or writes for you), extra time called compensatory time, and other support in exams. You usually have to ask for it in the application form, with the right certificate. If you miss that step, you can lose the support.")))
      + `<h3>${E(T("steps.h", "Steps"))}</h3><ol>${[
        T("s1", "Get your UDID card or disability certificate early. For a scribe, you may also need a certificate that you have a limitation in writing."),
        T("s2", "Read your exam's bulletin: the section on PwD/PwBD candidates, scribe and compensatory time."),
        T("s3", "In the application form, mark your disability status and ask for a scribe or extra time if you need it. Upload the certificates it asks for."),
        T("s4", "Check everything before the correction window closes. Some exams accept no changes after that."),
        T("s5", "When your admit card comes, check your details, and contact the exam's helpdesk at once if something is wrong."),
      ].map(s => `<li>${E(s)}</li>`).join("")}</ol>`
      + `<h3>${E(T("exam.h", "Your exam"))}</h3>`
      + (ids.length ? `<p><label for="access-exam">${E(T("exam.label", "Exam"))}</label><br><select id="access-exam">${ids.map(id => `<option value="${E(id)}"${id === cur ? " selected" : ""}>${E(DD.byId[id].n)}</option>`).join("")}</select></p>` : "")
      + `<div id="access-row">${cur ? row(D, cur) : ""}</div>`
      + p(`<span class="meta">${E(T("only", "Rows are filled only from bulletins we have read: {n} exams so far. For any other exam, read its bulletin.", { n: ids.length }))}</span>`)
      + `<h3>${E(T("rules.h", "The national rules (DEPwD)"))}</h3>`
      + p(DD.fact(G.rulesNow)) + (changing ? p(`<b>${E(changing)}</b>`) : "")
      + `<dl class="dd-kv">`
      + `<dt>${E(T("g.bm", "40% disability or more (benchmark disability)"))}</dt><dd>${DD.fact(G.benchmark)}<br>${DD.fact(G.benchmarkTime)}</dd>`
      + `<dt>${E(T("g.lt", "Less than 40%, with difficulty in writing"))}</dt><dd>${DD.fact(G.below40)}<br>${DD.fact(G.below40Time)}<br>${DD.fact(G.certValid)}</dd>`
      + `<dt>${E(T("g.own", "Your own scribe"))}</dt><dd>${DD.fact(G.ownScribe)}</dd>`
      + `<dt>${E(T("g.form", "Application forms"))}</dt><dd>${DD.fact(G.formStep)}</dd>`
      + `</dl>`
      + p(`${E(T("list", "All of DEPwD's exam guidelines:"))} ${ext(D.src.list, "depwd.gov.in")}`)
      + `<p class="meta">${E(T("notadvice", "This is a plain summary of official rules, not legal or medical advice. Your exam's own bulletin decides. Checked on {d}.", { d: DD.fmt("2026-12-11") }))}</p>`;
  }

  DD.section("guide", {
    id: "access-support",
    title: "♿ " + T("title", "Disability support in exams: scribe and extra time"),
    group: T("group", "Documents"), order: 40, gated: "f141",
    logic: { withRows, row },
    html,
    after(root) {
      if (!A()) {
        DD.load("mods/access-data.js").then(() => { if (root.isConnected) DD.render(); }, () => {
          if (root.isConnected) root.innerHTML = `<p class="meta">${E(T("failed", "Couldn't load this guide right now. Read DEPwD's exam guidelines and your exam's bulletin:"))} ${ext("https://depwd.gov.in/?p=11119", "depwd.gov.in")}</p>`;
        });
        return;
      }
      const sel = root.querySelector("#access-exam"), out = root.querySelector("#access-row");
      if (sel && out) sel.addEventListener("change", () => { pick = sel.value; out.innerHTML = row(A(), pick); });
    },
  });
})();
