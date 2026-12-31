// Stand-in for phone.js in the browser tests. Files live in memory (kept across reloads in sessionStorage), nothing reaches a real phone.
// Settings: ?notes=denied|granted  ?net=off|slow|gone  ?viewer=none  ?site=<json url>   What the app did is in window.__log.
const o = new URLSearchParams(location.search), wait = ms => new Promise(r => setTimeout(r, ms));
const disk = new Map(JSON.parse(sessionStorage.disk || "[]")), log = window.__log = { opened: [], reminders: [], asked: 0, back: null, resume: null, tap: null, disk };
const keep = () => { sessionStorage.disk = JSON.stringify([...disk].filter(([k, v]) => typeof v === "string")); };
let allowed = sessionStorage.notes || (o.get("notes") === "granted" ? "yes" : "");
const net = async () => { if (o.get("net") === "slow") await wait(2500); if (window.__offline || o.get("net") === "off") throw new Error("network"); if (["gone", "secure"].includes(o.get("net"))) throw new Error(o.get("net")); };
const part = async (u, h = {}) => fetch("/proxy?u=" + encodeURIComponent(u), { headers: h });
export const phone = {
  async json(url) { if (!o.get("site")) throw new Error("not on the website yet"); return (await fetch(o.get("site") + "?" + url.split("/").pop())).json(); },
  async size(u) { await net(); return +(await (await part(u, { "x-head": "1" })).text()); },
  async bytes(u, a, b) { await net(); const r = await part(u, { range: `bytes=${a}-${b}` }); return r.status === 206 ? new Uint8Array(await r.arrayBuffer()) : null; },
  async download(u, p) { await net(); const r = await part(u); if (!r.ok) throw new Error("gone"); disk.set(p, new Uint8Array(await r.arrayBuffer())); },
  mkdir: async () => {}, list: async d => [...disk].filter(([k]) => k.startsWith(d + "/")).map(([k, v]) => ({ name: k.slice(d.length + 1), size: v.length })),
  save: async (p, b) => { disk.set(p, b); }, start: async (p, n) => disk.get(p).subarray(0, n), rename: async (a, b) => { disk.set(b, disk.get(a)); disk.delete(a); }, remove: async p => { disk.delete(p); },
  readJson: async p => { try { return JSON.parse(disk.get(p)); } catch { return null; } }, writeJson: async (p, v) => { disk.set(p, JSON.stringify(v)); keep(); },
  open: async p => { if (o.get("viewer") === "none") throw Object.assign(new Error("no app"), { code: "OS-PLUG-FLVW-0010" }); if (!disk.has(p)) throw new Error("missing"); log.opened.push(p); },
  notesAllowed: async () => allowed === "yes", askNotes: async () => { log.asked++; if (o.get("notes") !== "denied") sessionStorage.notes = allowed = "yes"; return allowed === "yes"; },
  setReminders: async l => { log.reminders = l; }, onNoteTap: f => log.tap = f, onBack: f => log.back = f, onResume: f => log.resume = f,
};
