/* "Is this message real?" check (idea 120, gate f120) and official-link checker (idea 121, gate f121).
   Guide tab, group "Safety and fraud". MODS group: "guide". Contract: design/MODULE-CONTRACT.md.
   ⚠ REVIEW BEFORE THE FLAGS ARE TURNED ON (design/REVIEW-LOG.md): someone who knows the official reporting routes must
   check every rule and every word here.
   Rules for this file:
   - It NEVER says a message or link is safe, genuine or real. It only lists warning signs it can spot, or says a link
     "is on our official list" / "is not on our official list". tools/test_safety.mjs checks every output for this.
   - Everything runs on the phone with plain text rules. What the student types is kept only in memory while the page
     is open: never saved (no DD.set), never sent (no fetch), never put in a link.
   - Official hosts come from data.js (each exam's official site "u") and mods/exam-info-data.js ("domains" facts,
     read through DD_KIT). Nothing is guessed. Pure logic is on the sections as .logic for the tests. */
(() => {
  const DD = self.DD;
  if (!DD) return;
  const T = (k, fb, v) => DD.t("scam." + k, fb, v);
  const E = s => DD.esc(String(s == null ? "" : s));
  const KIT = () => self.DD_KIT || null;

  /* ---------- pure logic (no DOM) ---------- */
  // Link shorteners and invite links hide where a link really goes.
  const SHORT = new Set(["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "rb.gy", "cutt.ly", "shorturl.at", "tiny.cc", "ow.ly", "s.id", "v.gd", "t.ly", "wa.me", "t.me", "chat.whatsapp.com", "lnkd.in", "rebrand.ly", "bitly.com"]);
  const GENERIC = new Set(["www", "exams", "exam", "admission", "admissions", "online", "india", "gov", "nic", "edu", "org", "com", "net", "rectt", "cetcell", "cetonline", "join"]);
  const normHost = h => String(h || "").toLowerCase().replace(/\.+$/, "").replace(/^www\./, "");
  const hostOfUrl = u => { try { return typeof u === "string" && u.startsWith("https://") ? normHost(new URL(u).hostname) : ""; } catch { return ""; } };
  const squash = s => String(s).replace(/[^a-z0-9]/g, "");
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }

  // exams: [{id, n, u}] (DD.exams). info: { id: { domains: {v:[hosts], st} } } (DD_EXAMINFO), may be null.
  // Returns [{host, ids:[examIds], by:{examId: src}}]: one row per host, with the source kept for each exam.
  // src "o" = named in the current official notice; "r" = named in last cycle's notice; "site" = the official site the app links.
  function buildLists(exams, info) {
    const RANK = { o: 3, site: 2, r: 1 }, map = new Map();
    const add = (h, id, src) => {
      h = normHost(h); if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h)) return;
      const e = map.get(h) || { host: h, ids: [], by: {} };
      if (!e.ids.includes(id)) e.ids.push(id);
      if (!e.by[id] || RANK[src] > RANK[e.by[id]]) e.by[id] = src;
      map.set(h, e);
    };
    for (const x of exams || []) if (x && x.id) { const h = hostOfUrl(x.u); if (h) add(h, x.id, "site"); }
    for (const [id, x] of Object.entries(info && typeof info === "object" ? info : {})) {
      const d = x && x.domains;
      if (d && (d.st === "o" || d.st === "r") && Array.isArray(d.v)) for (const h of d.v) if (typeof h === "string") add(h, id, d.st);
    }
    return [...map.values()];
  }

  // The part of a host its owner registers: last 3 labels under gov.in, nic.in, ac.in, edu.in, co.in, org.in…; else last 2.
  const SLD = new Set(["gov", "nic", "ac", "edu", "co", "org", "net", "res"]);
  const base = h => { const l = h.split("."); return l.slice(l.length >= 3 && SLD.has(l[l.length - 2]) ? -3 : -2).join("."); };
  // A host that is not on the list but looks like one that is. Never for the same owner (a parent or sibling of a
  // listed host, e.g. iitb.ac.in next to uceed.iitb.ac.in): those are "not on our list", not a trick.
  function lookalike(host, off) {
    if (host === off || host.endsWith("." + off) || off.endsWith("." + host) || base(host) === base(off)) return false;
    if (host.includes(off)) return true; // nta.ac.in.example.com
    const sh = squash(host), so = squash(off);
    if (so.length >= 6 && sh.includes(so)) return true; // nta-ac-in.com
    // One letter off a long name (nestexams.in for nestexam.in). Short names are skipped: real institutes differ by one
    // letter too (iimb.ac.in / iimk.ac.in), and that must not be called a trick.
    if (base(off).split(".")[0].length >= 6 && lev(host, off) <= 1) return true;
    // A distinctive label of the official host (jeemain, cbse, upsc…) as a word of another address (jeemain-nta.in,
    // cbse-results.in, jeemain2027.in). Whole words only, so "karnataka" does not match "nata".
    const words = host.split(/[.-]/);
    return off.split(".").some(l => l.length >= 4 && !GENERIC.has(l) && words.some(w => w === l || (l.length >= 5 && w.startsWith(l))));
  }

  // raw: what the student pasted. lists: buildLists(). Never returns a "safe" verdict.
  // → { ok:false, why:"empty"|"bad"|"scheme" } or { ok:true, host, verdict:"listed"|"not-listed", matches:[row], like:[host], flags:[…], govLike }
  function checkLink(raw, lists) {
    const s = String(raw == null ? "" : raw).trim();
    if (!s) return { ok: false, why: "empty" };
    if (s.length > 2000 || /\s/.test(s)) return { ok: false, why: "bad" };
    const scheme = /^[a-z][a-z0-9+.-]*:/i.test(s);
    if (scheme && !/^https?:\/\//i.test(s)) return { ok: false, why: "scheme" };
    let u;
    try { u = new URL(scheme ? s : "https://" + s); } catch { return { ok: false, why: "bad" }; }
    const host = String(u.hostname || "").toLowerCase().replace(/\.+$/, "");
    if (!host || !host.includes(".")) return { ok: false, why: "bad" };
    const bare = normHost(host), flags = [];
    if (u.protocol === "http:") flags.push("http");
    if (u.username || u.password) flags.push("at");
    if (/(^|\.)xn--/.test(host)) flags.push("puny");
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[")) flags.push("ip");
    if (SHORT.has(bare)) flags.push("short");
    const L = Array.isArray(lists) ? lists : [];
    const matches = flags.includes("ip") ? [] : L.filter(l => bare === l.host || bare.endsWith("." + l.host));
    const like = matches.length || flags.includes("ip") ? [] : [...new Set(L.filter(l => lookalike(bare, l.host)).map(l => l.host))].slice(0, 3);
    return { ok: true, host: bare, verdict: matches.length ? "listed" : "not-listed", matches, like, flags, govLike: !matches.length && /\.(gov|nic)\.in$/.test(bare) };
  }

  // Links and bare addresses inside a message (at most 10).
  const LINK_RE = /\b((?:https?:\/\/|www\.)[^\s<>"'()]+|(?:[a-z0-9-]+\.)+(?:com|in|org|net|info|xyz|online|site|top|live|me|co|io|app|link|ly|gl|gd|biz|club|shop|cc|at|id)(?:\/[^\s<>"'()]*)?)/gi;
  function findLinks(text) {
    const out = [];
    for (const m of String(text || "").matchAll(LINK_RE)) {
      const l = m[1].replace(/[.,;:!?]+$/, "");
      if (m.index > 0 && text[m.index - 1] === "@") { const h = l.split("/")[0]; if (!out.includes(h)) out.push(h); } // e-mail domain
      else if (!out.includes(l)) out.push(l);
      if (out.length >= 10) break;
    }
    return out;
  }

  // Warning-sign rules. Each is tested on the lower-cased message. English, Hinglish and some Hindi.
  const MONEY = /₹|\brs\.?\s?\d|\brupees?\b|\binr\b|\bpay\b|\bpaying\b|\bpayment\b|\bfees?\b|\bcharges?\b|\bdeposit\b|\bpais[ae]\b|\blakh\b|\bjama\b|\bbhej\w*|\btransfer\b|पैसे|रुपये|भुगतान|शुल्क/;
  const RULES = [
    ["leak", t => /(leak\w*|लीक)[^.?!\n]{0,40}(paper|question|answer|पेपर)|(paper|question|answer key|पेपर)[^.?!\n]{0,30}(leak\w*|लीक)|(before|pehle|advance)[^.?!\n]{0,20}(exam|paper)[^.?!\n]{0,30}(paper|questions?)/.test(t)],
    ["seat", t => /\b(seats?|admission|dakhila)\b[^.?!\n]{0,40}\b(guarantee\w*|pakk[ai]|confirm\w*|block\w*|reserve\w*|book\w*)\b|\b(direct admission|management quota|donation seat|without (exam|counsell?ing))\b|सीट पक्की/.test(t) && MONEY.test(t)],
    ["result", t => /\b(increase|badha\w*|change|badal\w*|improve)\b[^.?!\n]{0,25}\b(marks?|result|rank|score|percentile|numbers?)\b|\b(pass|select\w*)\s*(karwa|kara|करवा)|नंबर बढ़/.test(t)],
    ["otp", t => /\botp\b|one[\s-]*time[\s-]*(password|code)|\bupi\s*pin\b|\bm-?pin\b|\bcvv\b|\bpassword\b|\bpasscode\b|verification code|\bpin\b|ओटीपी|पासवर्ड/.test(t)],
    ["release", t => MONEY.test(t) && /\b(release|unlock|activat\w*|processing|clearance|gst|tax|refundable|insurance)\b/.test(t)],
    ["job", t => MONEY.test(t) && /\b(job|jobs|work from home|wfh|part[\s-]?time|tasks?|naukri|earn\w*|income|salary|joining)\b|नौकरी/.test(t) && /\b(registration|security|joining|deposit|kit|training|pay|fees?)\b/.test(t)],
    ["upi", t => /scan[^.?!\n]{0,15}\bqr\b|\bqr\b[^.?!\n]{0,30}\b(receive|get|claim|pay|scan)\b|\bupi id\b|@(ybl|okaxis|oksbi|okhdfcbank|okicici|paytm|ibl|axl)\b|\b(gpay|google pay|phonepe|paytm)\b/.test(t) && MONEY.test(t)],
    ["urgent", t => /\burgent\w*|\bimmediately\b|\bright now\b|\btoday only\b|\bwithin \d+\s*(hours?|hrs?|minutes?|mins?)\b|\blast chance\b|\bact now\b|\blimited seats?\b|\bjaldi\b|\bturant\b|तुरंत|जल्दी/.test(t)],
    ["pressure", t => /\b(don'?t|do not|mat)\s+(tell|share with|batana|batao)\b|keep (this|it) (a )?secret|kisi ko (mat|na) bata|\barrest\w*|\bpolice case\b|\blegal action\b|\bjail\b|digital arrest|गिरफ्तार/.test(t)],
    ["remote", t => /anydesk|teamviewer|quick\s?support|rustdesk|screen\s*shar\w*|\.apk\b|install (this|the|our) app/.test(t)],
    ["prize", t => /\b(you (have )?won|winner|lottery|lucky draw|prize|free laptop|free (tablet|phone|scooty|smartphone))\b/.test(t)],
  ];
  const RULE_IDS = RULES.map(r => r[0]);

  // → { empty, flags:[ruleId…], links:[{raw, r:checkLink()}] }. A link that is not on the list adds flag "link".
  function scan(text, lists) {
    const s = String(text == null ? "" : text).slice(0, 3000), t = s.toLowerCase();
    if (!t.trim()) return { empty: true, flags: [], links: [] };
    const flags = RULES.filter(([, f]) => f(t)).map(([id]) => id);
    const links = findLinks(s).map(raw => ({ raw, r: checkLink(raw, lists) })).filter(l => l.r.ok);
    if (links.some(l => l.r.verdict !== "listed" || l.r.flags.length)) flags.push("link");
    return { empty: false, flags, links };
  }

  /* ---------- wording ---------- */
  const FLAG_TEXT = {
    leak: () => T("f.leak", "It talks about a \"leaked\" or early paper or answers. For NEET (UG) 2026, NTA said in a public notice that any such claims were false."),
    seat: () => T("f.seat", "It offers a confirmed, blocked or \"management\" seat for money. Don't pay a person for a seat: join counselling only on the counselling body's official website."),
    result: () => T("f.result", "It offers to raise your marks, rank or result. Results come only from the exam body."),
    otp: () => T("f.otp", "It mentions an OTP, PIN, password or code. Never share these with anyone, even someone who says they are an official."),
    release: () => T("f.release", "It asks you to pay a \"processing\", \"release\", tax or similar fee to get money or a result."),
    job: () => T("f.job", "It offers work or a job but asks you to pay first (registration, deposit, training or kit fee)."),
    upi: () => T("f.upi", "It asks you to pay by UPI or to scan a QR code. Don't scan it or enter your UPI PIN unless you yourself chose to pay."),
    urgent: () => T("f.urgent", "It rushes you (\"urgent\", \"today only\", \"within 2 hours\"). Scammers hurry you so you don't check."),
    pressure: () => T("f.pressure", "It threatens you (police, arrest, legal action) or asks you to keep it secret."),
    remote: () => T("f.remote", "It asks you to install an app or share your screen. That can let someone control your phone."),
    prize: () => T("f.prize", "It says you won a prize, lottery or free gift."),
    link: () => T("f.link", "It has a link that is not on our list of official exam websites (details below)."),
  };
  const LFLAG = {
    http: () => T("l.http", "It starts with http://, not https://, so what you send is not protected."),
    at: () => T("l.at", "It has an \"@\" before the address. Everything before the \"@\" is a decoy; the real address is after it."),
    puny: () => T("l.puny", "It uses look-alike letters from other alphabets (the address starts with xn--)."),
    ip: () => T("l.ip", "It is a bare number address, not a named website."),
    short: () => T("l.short", "It is a short or invite link, which hides where it really goes."),
  };
  const examName = id => (DD.byId[id] ? DD.byId[id].n : id);
  const SRCW = { o: () => T("src.o", "named in the current official notice"), r: () => T("src.r", "named in last year's official notice; this year's is not out yet"), site: () => T("src.site", "the official website this app links to") };

  function linkHtml(r) {
    if (!r.ok) return `<p>${E(r.why === "empty" ? T("l.empty", "Paste a link first.") : r.why === "scheme" ? T("l.scheme", "That is not a web link (it should start with https://).") : T("l.bad", "That doesn't look like a web address. Paste the whole link, for example https://…"))}</p>`;
    let h = `<p><b>${E(r.host)}</b></p>`;
    if (r.verdict === "listed") {
      // One line per (listed host, source), so an exam from last year's notice is never shown as "current notice".
      const rows = r.matches.flatMap(m => ["o", "site", "r"].map(src => ({ host: m.host, src, ids: m.ids.filter(id => (m.by || {})[id] === src) })).filter(x => x.ids.length));
      h += `<p>ℹ️ ${E(T("l.listed", "This address is on our list of official websites for:"))}</p><ul>${rows.map(m =>
        `<li>${E(m.ids.slice(0, 6).map(examName).join(", "))}${m.ids.length > 6 ? E(" +" + (m.ids.length - 6)) : ""} <span class="meta">(${E(m.host)}: ${E(SRCW[m.src]())})</span></li>`).join("")}</ul>
        <p class="meta">${E(T("l.still", "Being on the list says nothing about the message it came in. Type the address yourself instead of tapping links in messages, and never share an OTP or password."))}</p>`;
    } else {
      h += `<p>⚠️ <b>${E(T("l.notlisted", "Not on our official list."))}</b></p>`;
      if (r.like.length) h += `<p>${E(T("l.like", "It looks similar to {h}, but it is not the same address. Look-alike addresses are a common trick.", { h: r.like.join(", ") }))}</p>`;
      if (r.govLike) h += `<p class="meta">${E(T("l.gov", "It ends in .gov.in or .nic.in, which government bodies use, but it is not on our list for any exam here. Check it belongs to the body you expect."))}</p>`;
      h += `<p class="meta">${E(T("l.only", "Our list has only the official websites of the exams in this app. Find an exam's website from the exam's own notice or its page in this app, and type it yourself."))}</p>`;
    }
    if (r.flags.length) h += `<ul>${r.flags.map(f => `<li>⚠️ ${E(LFLAG[f]())}</li>`).join("")}</ul>`;
    return h;
  }

  function scanHtml(res) {
    if (res.empty) return `<p class="meta">${E(T("s.empty", "Paste or type a message first."))}</p>`;
    const report = KIT() && KIT().gate("f122") ? ` <a href="#guide/safety-report">${E(T("s.where", "Where to report a scam"))}</a>` : "";
    let h;
    if (res.flags.length) {
      h = `<p>⚠️ <b>${E(res.flags.length === 1 ? T("s.one", "1 warning sign found:") : T("s.many", "{n} warning signs found:", { n: res.flags.length }))}</b></p>
        <ul>${res.flags.map(f => `<li>${E(FLAG_TEXT[f]())}</li>`).join("")}</ul>
        <p>${E(T("s.do", "Don't pay, don't share an OTP or password, and don't tap the link. Check the news yourself on the exam's official website."))}${report}</p>`;
    } else {
      h = `<p><b>${E(T("s.none", "We found none of the warning signs on our list."))}</b></p>
        <p>${E(T("s.nonemore", "Simple rules like these miss many scams, so treat every message with care until the official website confirms it."))}${report}</p>`;
    }
    if (res.links.length) h += `<h4>${E(T("s.links", "Links in the message"))}</h4>${res.links.map(l => `<div class="scam-l">${linkHtml(l.r)}</div>`).join("")}`;
    return h;
  }

  /* ---------- state kept in memory only (never saved, never sent) ---------- */
  let msgText = "", msgOut = "", linkText = "", linkOut = "";
  const lists = () => { const K = KIT(); return buildLists(DD.exams, K && K.info ? self.DD_EXAMINFO || null : null); };
  const ready = () => { const K = KIT(); return K && K.infoLoad ? K.infoLoad().catch(() => {}) : Promise.resolve(); };

  const logic = { buildLists, checkLink, findLinks, scan, scanHtml, linkHtml, lookalike, RULE_IDS, FLAG_TEXT, LFLAG };

  DD.section("guide", {
    id: "scam-check",
    title: "🕵️ " + T("title", "Is this message real? Check for warning signs"),
    group: T("group", "Safety and fraud"),
    order: 10,
    gated: "f120",
    logic,
    html() {
      return `<p>${E(T("intro", "Paste or type a message you got (SMS, WhatsApp, email, or what a caller said). We look for common warning signs."))}</p>
        <p class="meta">🔒 ${E(T("private", "This runs on your phone. What you type is not saved and not sent anywhere."))}</p>
        <p><label for="scam-text">${E(T("label", "The message"))}</label><br>
        <textarea id="scam-text" rows="5" maxlength="3000" autocomplete="off" spellcheck="false" style="width:100%;box-sizing:border-box">${E(msgText)}</textarea></p>
        <p class="noprint"><button class="btn pri" id="scam-run" data-dd="scam-run">${E(T("run", "Check for warning signs"))}</button> <button class="btn" data-dd="scam-clear">${E(T("clear", "Clear"))}</button></p>
        <div id="scam-out" aria-live="polite">${msgOut}</div>
        <p class="meta">${E(T("limit", "This check can only list warning signs it spots. It cannot clear a message, so always confirm on the official website."))}</p>`;
    },
    after(root) {
      const ta = root.querySelector("#scam-text");
      if (ta) ta.addEventListener("input", () => { msgText = ta.value; });
      ready();
    },
  });
  DD.on("scam-run", el => {
    const root = el.closest(".dd-body"), ta = root && root.querySelector("#scam-text");
    if (ta) msgText = ta.value;
    ready().then(() => {
      msgOut = scanHtml(scan(msgText, lists()));
      const out = root && root.isConnected && root.querySelector("#scam-out");
      if (out) out.innerHTML = msgOut; else DD.render();
    });
  });
  DD.on("scam-clear", el => { msgText = ""; msgOut = ""; DD.render(); const ta = document.getElementById("scam-text"); if (ta) ta.focus(); });

  DD.section("guide", {
    id: "scam-link",
    title: "🔗 " + T("ltitle", "Official-link checker"),
    group: T("group", "Safety and fraud"),
    order: 12,
    gated: "f121",
    logic,
    html() {
      return `<p>${E(T("lintro", "Paste a link. We compare its address with the official websites of the exams in this app, stored on your phone."))}</p>
        <p class="meta">🔒 ${E(T("lprivate", "Nothing is opened or sent. The link is only compared as text."))}</p>
        <p><label for="scam-link-in">${E(T("llabel", "Link"))}</label><br>
        <input id="scam-link-in" type="url" inputmode="url" autocomplete="off" spellcheck="false" maxlength="2000" value="${E(linkText)}" style="width:100%;box-sizing:border-box"></p>
        <p class="noprint"><button class="btn pri" id="scam-link-run" data-dd="scam-link-run">${E(T("lrun", "Check link"))}</button></p>
        <div id="scam-link-out" aria-live="polite">${linkOut}</div>
        <p class="meta">${E(T("lnote", "For most exams we only know the main website. Exam bodies also use other addresses (for example for payments or e-mail), so \"not on our list\" means: check it on the official notice before you use it."))}</p>`;
    },
    after(root) {
      const inp = root.querySelector("#scam-link-in");
      if (inp) {
        inp.addEventListener("input", () => { linkText = inp.value; });
        inp.addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); const b = root.querySelector("#scam-link-run"); if (b) b.click(); } });
      }
      ready();
    },
  });
  DD.on("scam-link-run", el => {
    const root = el.closest(".dd-body"), inp = root && root.querySelector("#scam-link-in");
    if (inp) linkText = inp.value;
    ready().then(() => {
      linkOut = linkHtml(checkLink(linkText, lists()));
      const out = root && root.isConnected && root.querySelector("#scam-link-out");
      if (out) out.innerHTML = linkOut; else DD.render();
    });
  });
})();
