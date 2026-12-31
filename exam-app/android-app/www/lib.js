// Pure logic for the Deadline Dost app: dates, reminders, search and ZIP reading. No page or phone calls here,
// so exam-app/tools/test_app.mjs can test it in Node.

/* ---------- dates ---------- */
export const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = n => String(n).padStart(2, "0");
export const localDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const isDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && localDate(parseDate(v)) === v;
export const daysBetween = (from, to) => Math.round((parseDate(to) - parseDate(from)) / 864e5);
export const niceDate = s => { const d = parseDate(s); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
const addDays = (s, n) => { const d = parseDate(s); d.setDate(d.getDate() + n); return localDate(d); };

/* ---------- exam events: [kind, start, end or "", text, status, source?] ---------- */
export const STATUS = { o: "Official", r: "Reported", e: "Expected" };
const KINDS = [["form", "Form"], ["exam", "Exam"], ["admit", "Admit card"], ["result", "Result"], ["corr", "Correction window"], ["akey", "Answer key"],
  ["recheck", "Re-check window"], ["supp", "Supplementary exam"], ["counsel", "Counselling"], ["schol", "Scholarship"]];
export const kindLabel = k => (KINDS.find(([p]) => String(k).startsWith(p)) || [0, "Notice"])[1];
export const events = x => (x.ev || []).filter(e => isDate(e[1])).map(([k, a, b, t, s]) => ({ k, a, b: isDate(b) && b >= a ? b : a, end: isDate(b), t: String(t || ""), s: STATUS[s] ? s : "e" }));
const isForm = e => e.k.startsWith("form");

// The next thing that matters for an exam: the day to count down to, and what happens then. null = no upcoming date.
export function nextEvent(x, today) {
  const list = events(x).filter(e => e.b >= today).map(e => {
    const started = e.a <= today, windowed = e.b > e.a;
    if (isForm(e) && !e.end) return { ...e, day: e.a, what: "Form opens" }; // closing date not known
    if (isForm(e)) return started ? { ...e, day: e.b, what: "Form closes" } : { ...e, day: e.a, what: "Form opens" };
    if (started && windowed) return { ...e, day: e.b, what: `${kindLabel(e.k)} ends`, on: true };
    return { ...e, day: e.a, what: kindLabel(e.k) };
  });
  list.sort((p, q) => p.day.localeCompare(q.day) || (isForm(p) ? -1 : 1));
  if (!list[0]) return null;
  const n = daysBetween(today, list[0].day);
  return { ...list[0], n, urgent: n <= 7 && (list[0].what === "Form closes" || list[0].k.startsWith("exam")) };
}
export const inDays = (n, status) => status === "e" && (n === 0 || n === 1) ? "around now" : n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${status === "e" ? "about " : ""}${n} days`;

/* ---------- reminders ---------- */
// Official and reported dates: 7 days and 1 day before a form closes and before an exam.
// Expected dates are estimates, so they get one early nudge that says so, never "closes tomorrow".
export function reminderPlan(exams, follows, now) {
  const out = [], today = localDate(now), at9 = day => { const d = parseDate(day); d.setHours(9, 0, 0, 0); return d; };
  const add = (x, e, day, title, body) => { const at = at9(day); if (at > now) out.push({ id: noteId(`${x.id}|${e.k}|${day}|${title}`), at, exam: x.id, title: `${x.n}: ${title}`, body }); };
  for (const x of exams) {
    if (!follows.has(x.id)) continue;
    const site = x.by ? `Check the website of ${x.by}.` : "Check the official website.";
    for (const e of events(x)) {
      const form = isForm(e);
      if (e.b < today || !(form || e.k.startsWith("exam"))) continue;
      const tag = e.s === "r" ? " (reported, not yet official)" : "", week = addDays(e.b, -7);
      if (e.s === "e") add(x, e, addDays(e.a, -7), form ? "form may open soon" : "exam may be near", `Expected around ${niceDate(e.a)}. This is an estimate, not an official date. ${site}`);
      else if (form && !e.end) continue; // no closing date to remind about
      else if (form) {
        const last = `Last date ${niceDate(e.b)}${tag}. Apply on the official website.`;
        if (week >= e.a) add(x, e, week, "form closes in 7 days", last);
        else if (daysBetween(e.a, e.b) > 1) add(x, e, e.a, `form opens today, closes in ${daysBetween(e.a, e.b)} days`, last); // open for less than a week
        add(x, e, addDays(e.b, -1), "form closes tomorrow", last);
      } else {
        add(x, e, addDays(e.a, -7), "exam in 7 days", `${e.b > e.a ? "Starts" : "On"} ${niceDate(e.a)}${tag}. Check your admit card.`);
        add(x, e, addDays(e.a, -1), "exam tomorrow", `${e.b > e.a ? "Starts" : "On"} ${niceDate(e.a)}${tag}. Keep your admit card and photo ID ready.`);
      }
    }
  }
  return out.sort((p, q) => p.at - q.at).slice(0, 200); // Android allows about 500 pending alarms per app
}
export function noteId(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 1) || 1; } // positive 31-bit

/* ---------- search ---------- */
const norm = s => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
export function matches(q, ...fields) {
  const words = norm(q).split(" ").filter(Boolean), hay = " " + norm(fields.join(" ")), parts = hay.trim().split(" "), joined = words.join("");
  return words.every(w => hay.includes(" " + w)) || parts.some((_, i) => parts.slice(i, i + 6).join("").startsWith(joined)); // "jeemain" finds "JEE Main"
}
export function splitYear(q) { const m = String(q).match(/\b(20\d\d)\b/); return { text: m ? q.replace(m[0], " ") : q, year: m ? +m[1] : 0 }; }

/* ---------- checking data that came from the internet ---------- */
const str = (v, max) => typeof v === "string" && v.length <= max;
const okHttps = u => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
// "updated" may not be in the future: such a file would look newer than every real one after it.
const attempt = f => { try { return !!f(); } catch { return false; } };
const okDate = (d, today) => d.v === 1 && isDate(d.updated) && (!today || d.updated <= addDays(today, 1));
export const validExams = (d, today) => attempt(() => okDate(d, today) && Array.isArray(d.cats) && d.cats.every(c => Array.isArray(c) && str(c[0], 20) && str(c[1], 40)) && Array.isArray(d.exams) && d.exams.length >= 20 && d.exams.length <= 500
    && new Set(d.exams.map(x => x && x.id)).size === d.exams.length
    && d.exams.every(x => /^[a-z0-9]{2,20}$/.test(x.id) && str(x.n, 120) && x.n && str(x.by, 120) && str(x.kw, 300) && str(x.c, 20) && (x.u === "" || okHttps(x.u))
      && Array.isArray(x.ev) && x.ev.length <= 40 && x.ev.every(e => Array.isArray(e) && str(e[0], 20) && (e[1] === "" || isDate(e[1])) && (e[2] === "" || isDate(e[2])) && str(e[3], 400) && !!STATUS[e[4]]) && (x.np === undefined || str(x.np, 200)))
    && d.exams.every(x => x.c === "boards" || d.cats.some(c => c[0] === x.c))); // boards: shown under "All" only
// Papers may only be downloaded from the bodies that publish them.
const HOSTS = ["gov.in", "nic.in", "ac.in", "icai.org", "actuariesindia.org", "nestexam.in"];
export function officialUrl(u) { try { const x = new URL(u); return x.protocol === "https:" && !x.username && !x.port && HOSTS.some(h => x.hostname === h || x.hostname.endsWith("." + h)); } catch { return false; } }
const num = (v, max = 2 ** 32) => Number.isInteger(v) && v >= 0 && v <= max;
export const validPapers = (d, today) => attempt(() => okDate(d, today) && Array.isArray(d.zips) && d.zips.every(officialUrl) && Array.isArray(d.subjects) && d.subjects.length >= 5
    && d.subjects.every(s => /^[a-z0-9]{2,20}$/.test(s.id) && str(s.n, 120) && ["board", "entrance"].includes(s.kind) && Array.isArray(d.papers[s.id])
      && d.papers[s.id].every(p => /^[uz][a-z0-9]{4,16}$/.test(p.id) && num(p.y, 2100) && str(p.l, 120) && num(p.s, 2e8)
        && (p.url ? officialUrl(p.url) : !!d.zips[p.z] && str(p.f, 300) && num(p.o) && num(p.c, 2e8) && num(p.crc))
        && (p.g === undefined || str(p.g, 60)) && (p.note === undefined || str(p.note, 80)))
      && okHttps(s.page) && (s.yn === undefined || Object.values(s.yn).every(v => str(v, 200)))));
export const newest = (built, fetched) => (fetched && fetched.updated >= built.updated ? fetched : built);

/* ---------- sizes and file names ---------- */
export const sizeText = n => !n ? "" : n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} KB` : `${(n / 1e6).toFixed(1)} MB`;
export const fileName = (subject, p) => `${[subject.n.replace(/\(.*?\)/g, ""), p.y, p.l].join(" ").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70)}--${p.id}.pdf`;
export const idFromFile = f => (String(f).match(/--([uz][a-z0-9]{4,16})\.pdf$/) || [])[1] || "";

/* ---------- bytes ---------- */
export function fromBase64(s) { const b = atob(s), out = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i); return out; }
export function toBase64(u8) { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
export function concat(parts) { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; }
export const isPdf = u8 => { const n = Math.min(u8.length - 4, 1024); for (let i = 0; i < n; i++) if (u8[i] === 37 && u8[i + 1] === 80 && u8[i + 2] === 68 && u8[i + 3] === 70 && u8[i + 4] === 45) return true; return false; }; // "%PDF-"

let CRC;
export function crc32(u8) {
  if (!CRC) { CRC = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC[i] = c; } }
  let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0;
}

/* ---------- one paper out of a ZIP ---------- */
const latin1 = u8 => { let s = ""; for (const b of u8) s += String.fromCharCode(b); return s; };
const view = u8 => new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
// Bytes to ask for: the entry's header (30 bytes + name + extra field, normally under 100 bytes) and its packed data.
export const entryRange = p => [p.o, p.o + 30 + p.f.length + 512 + p.c - 1];
export async function unpackEntry(buf, p) { // throws "moved" when the ZIP no longer matches what we know about it
  const v = view(buf);
  if (buf.length < 30 || v.getUint32(0, true) !== 0x04034b50) throw new Error("moved");
  const method = v.getUint16(8, true), nl = v.getUint16(26, true), xl = v.getUint16(28, true), at = 30 + nl + xl;
  if (latin1(buf.subarray(30, 30 + nl)) !== p.f || buf.length < at + p.c) throw new Error("moved");
  const packed = buf.subarray(at, at + p.c);
  let out;
  if (method === 0) out = packed;
  else if (method === 8) {
    let inflate; try { inflate = new DecompressionStream("deflate-raw"); } catch { throw new Error("old-webview"); } // before Chrome 103
    try { out = new Uint8Array(await new Response(new Blob([packed]).stream().pipeThrough(inflate)).arrayBuffer()); } catch { throw new Error("moved"); }
  } else throw new Error("moved");
  if (out.length !== p.s || crc32(out) !== p.crc) throw new Error("moved");
  return out;
}
// The ZIP's own contents list, read again when the file on the official site has changed.
export function findInZip(tail, tailAt, name) { // tail = last bytes of the ZIP; returns the entry, null, or { need: [from, to] }
  const v = view(tail); let e = -1;
  for (let i = tail.length - 22; i >= 0; i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) return null;
  const n = v.getUint16(e + 10, true), len = v.getUint32(e + 12, true), off = v.getUint32(e + 16, true);
  if (off < tailAt) return { need: [off, tailAt + tail.length - 1] };
  for (let p = off - tailAt, j = 0; j < n && p + 46 <= off - tailAt + len; j++) {
    if (v.getUint32(p, true) !== 0x02014b50) return null;
    const nl = v.getUint16(p + 28, true), f = latin1(tail.subarray(p + 46, p + 46 + nl));
    if (f === name) return { f, o: v.getUint32(p + 42, true), c: v.getUint32(p + 20, true), s: v.getUint32(p + 24, true), crc: v.getUint32(p + 16, true) };
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return null;
}
