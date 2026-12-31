// Everything the app asks of the phone, through Capacitor's plugins. The browser tests swap this file for a stand-in.
import { fromBase64, toBase64 } from "./lib.js";
const { registerPlugin, CapacitorHttp } = globalThis.capacitorExports;
const Files = registerPlugin("Filesystem"), Notes = registerPlugin("LocalNotifications"), Viewer = registerPlugin("FileViewer"), AppInfo = registerPlugin("App");
const DATA = "DATA", CHANNEL = "deadlines", TIMEOUT = { connectTimeout: 20000, readTimeout: 60000 };
const quiet = async p => { try { return await p; } catch { return null; } };
// "secure": the website does not prove who it is in a way Android accepts (nestexam.in leaves out a certificate). We never skip that check.
const netError = e => new Error(/CertPath|Certificate|SSLHandshake|Trust anchor|SSLPeer/i.test(String(e && e.message) + String(e && e.code)) ? "secure" : "network");

export const phone = {
  /* internet: native requests, because the official sites do not let web pages read their files */
  async json(url) {
    const r = await CapacitorHttp.get({ url, responseType: "text", ...TIMEOUT });
    if (r.status !== 200) throw new Error("HTTP " + r.status);
    return typeof r.data === "string" ? JSON.parse(r.data) : r.data;
  },
  async size(url) {
    let r; try { r = await CapacitorHttp.request({ method: "HEAD", url, headers: { "Accept-Encoding": "identity" }, ...TIMEOUT }); } catch (e) { throw netError(e); }
    const h = Object.entries(r.headers || {}).find(([k]) => k.toLowerCase() === "content-length");
    return r.status === 200 && h ? +h[1] : 0;
  },
  async bytes(url, from, to) { // null when the site answers but does not give that part
    let r; try { r = await CapacitorHttp.get({ url, headers: { Range: `bytes=${from}-${to}` }, responseType: "arraybuffer", ...TIMEOUT }); } catch (e) { throw netError(e); }
    return r.status === 206 && typeof r.data === "string" ? fromBase64(r.data.replace(/\s+/g, "")) : null;
  },
  async download(url, path) { // straight to storage, so a large PDF never sits in the page's memory
    try { await Files.downloadFile({ url, path, directory: DATA, recursive: true, ...TIMEOUT }); }
    catch (e) { throw /FileNotFound|^https?:|response code|HTTP/i.test(String(e && e.message)) ? new Error("gone") : netError(e); }
  },

  /* files in the app's own folder: other apps cannot read them, and removing the app removes them */
  mkdir: dir => quiet(Files.mkdir({ path: dir, directory: DATA, recursive: true })),
  async list(dir) { const r = await quiet(Files.readdir({ path: dir, directory: DATA })); return r ? r.files.filter(f => f.type === "file").map(f => ({ name: f.name, size: f.size })) : []; },
  save: (path, bytes) => Files.writeFile({ path, directory: DATA, data: toBase64(bytes), recursive: true }),
  async start(path, length) { return fromBase64((await Files.readFile({ path, directory: DATA, offset: 0, length })).data.replace(/\s+/g, "")); },
  rename: (from, to) => Files.rename({ from, to, directory: DATA, toDirectory: DATA }),
  remove: path => quiet(Files.deleteFile({ path, directory: DATA })),
  async readJson(path) { try { return JSON.parse((await Files.readFile({ path, directory: DATA, encoding: "utf8" })).data); } catch { return null; } },
  writeJson: (path, value) => Files.writeFile({ path, directory: DATA, data: JSON.stringify(value), encoding: "utf8", recursive: true }),
  async open(path) { const { uri } = await Files.getUri({ path, directory: DATA }); await Viewer.openDocumentFromLocalPath({ path: uri }); },

  /* reminders */
  async notesAllowed() { const p = await quiet(Notes.checkPermissions()), on = await quiet(Notes.areEnabled()); return !!p && p.display === "granted" && !(on && on.value === false); },
  async askNotes() { await quiet(Notes.requestPermissions()); return phone.notesAllowed(); },
  async setReminders(plan) { // makes the phone's list match the plan exactly
    await quiet(Notes.createChannel({ id: CHANNEL, name: "Exam reminders", description: "Form closing dates and exam dates for the exams you follow", importance: 4, visibility: 1 }));
    const keep = new Set(plan.map(n => n.id)), old = ((await quiet(Notes.getPending())) || { notifications: [] }).notifications.filter(n => !keep.has(n.id));
    if (old.length) await Notes.cancel({ notifications: old.map(n => ({ id: n.id })) });
    if (plan.length) await Notes.schedule({ notifications: plan.map(n => ({ id: n.id, title: n.title, body: n.body, largeBody: n.body, channelId: CHANNEL, isExactNotification: false,
      schedule: { at: n.at, allowWhileIdle: true }, extra: { exam: n.exam } })) });
  },
  onNoteTap: f => quiet(Notes.addListener("localNotificationActionPerformed", e => f(e.notification && e.notification.extra && e.notification.extra.exam))),

  /* app */
  onBack: f => quiet(AppInfo.addListener("backButton", () => { if (!f()) AppInfo.minimizeApp(); })),
  onResume: f => quiet(AppInfo.addListener("resume", f)),
};
