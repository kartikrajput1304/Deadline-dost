// Drives the debug app on a connected phone or emulator, through adb and the app's own page debugger (debug builds only).
// Used by device_test.mjs; also: node device.mjs eval "<javascript>"  |  node device.mjs shot out.png
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { fileURLToPath } from "node:url";
export const APP = "app.netlify.deadlinedost", SDK = process.env.ANDROID_HOME || path.join(os.homedir(), "android-tools", "sdk");
const ADB = path.join(SDK, "platform-tools", process.platform === "win32" ? "adb.exe" : "adb");
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const adb = (...a) => execFileSync(ADB, a, { encoding: "utf8", maxBuffer: 1e8, stdio: ["ignore", "pipe", "pipe"] }).replace(/\r/g, "").trim();
export const sh = cmd => { try { return adb("shell", cmd); } catch (e) { return String(e.stdout || "") + String(e.stderr || ""); } };
export async function until(f, ms = 20000, what = String(f)) { for (const end = Date.now() + ms; Date.now() < end; await wait(250)) { try { const v = await f(); if (v) return v; } catch { /* not yet */ } } throw new Error("waited too long for " + what); }
let ws, n = 0; const calls = new Map();
export const attach = () => until(async () => { await connect(); return true; }, 60000, "the app to draw"); // tries again if the page was still loading when we connected
async function connect() {
  if (ws) { try { ws.close(); } catch { /* closed */ } } 
  const pid = await until(() => sh("pidof " + APP), 20000, "the app to start");
  adb("forward", "tcp:9333", "localabstract:webview_devtools_remote_" + pid);
  const page = await until(async () => (await (await fetch("http://127.0.0.1:9333/json")).json()).find(p => p.type === "page"), 20000, "the app's page");
  ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error("no debugger")); });
  ws.onmessage = m => { const d = JSON.parse(m.data), c = calls.get(d.id); if (c) { calls.delete(d.id); c(d); } };
  await until(() => js("!!document.querySelector('#body')", 1500), 5000, "the app to draw");
}
export async function js(expression, ms = 60000) {
  const id = ++n, d = await new Promise((r, j) => { calls.set(id, r); setTimeout(() => j(new Error("no answer from the page")), ms); ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true, userGesture: true } })); });
  const r = d.result; if (!r || r.exceptionDetails) throw new Error(r ? r.exceptionDetails.exception?.description || r.exceptionDetails.text : JSON.stringify(d.error)); return r.result.value;
}
export const tap = async s => { if (!(await js(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return false;e.click();return true})()`))) throw new Error("nothing to tap: " + s); await wait(150); };
export const start = async () => { sh(`am start -W -n ${APP}/.MainActivity`); await attach(); };
export const stop = () => sh("am force-stop " + APP);
export const front = () => (sh("dumpsys activity activities | grep -E 'topResumedActivity|ResumedActivity:' | head -1").match(/ ([\w.]+)\/([\w.$]+)/) || []).slice(1).join("/");
export function screen() { sh("uiautomator dump /sdcard/ui.xml"); return sh("cat /sdcard/ui.xml"); } // what Android itself shows, including its own dialogs
export function press(text) { const m = [...screen().matchAll(/<node [^>]*>/g)].map(x => x[0]).find(x => new RegExp(`(text|content-desc)="${text}"`, "i").test(x)); if (!m) return false; const [a, b, c, d] = m.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number); sh(`input tap ${(a + c) >> 1} ${(b + d) >> 1}`); return true; }
export const shot = f => fs.writeFileSync(f, execFileSync(ADB, ["exec-out", "screencap", "-p"], { maxBuffer: 1e8 }));
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , c, a] = process.argv; if (c === "shot") shot(a); else if (c === "eval") { await attach(); console.log(JSON.stringify(await js(a), null, 1)); process.exit(0); }
}
