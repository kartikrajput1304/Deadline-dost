/*
  Deadline Dost paid voice counsellor (Razorpay Payment Links).

  !! NEEDS HUMAN SECURITY REVIEW + LEGAL REVIEW before going live:
  !! it takes money, may talk to minors, and moves a paid order to another server.
  !! Keep VOICE_ENABLED unset (off) until the lawyer (DPDP / minors), CA (GST),
  !! Razorpay KYC and a security review are done.

  GET  /api/voice/info     -> { enabled, price, minutes, free }
  POST /api/voice/order    { consent:true, guardian:true } -> { pay }   (Razorpay hosted page URL)
  POST /api/voice/session  { link:"plink_..." } -> { url } | { error:"pending"|"busy"|"used"|... }
  POST /api/voice/done     signed report from the voice agent after a call (refund if it failed early)

  How it stays safe without a database:
  - Razorpay is the record of who paid. We never trust the browser about payment: /session fetches the
    Payment Link with our secret key and checks it is OURS (reference "dd_", notes.product "voice", INR,
    created in the last 3 days, fully paid, a captured payment).
  - The voice agent keeps one order -> one call (it refuses an order whose call already started).
  - Refunds take the payment id from Razorpay, never from the request, and only when VOICE_AUTO_REFUND=1.

  Environment variables (Netlify site settings only; never in the repo):
    VOICE_ENABLED=1            off unless exactly "1"
    RAZORPAY_KEY_ID            rzp_test_... while testing
    RAZORPAY_KEY_SECRET
    VOICE_PRICE_INR            whole rupees, 1..5000
    VOICE_MINUTES              default 10 (1..60)
    AGENT_BASE_URL             https://... of the voice agent
    AGENT_SHARED_SECRET        same value as PAID_CALL_SECRET on the agent (32+ chars)
    VOICE_DAILY_ORDERS         default 40 payment links per day per running instance
    VOICE_AUTO_REFUND=1        optional: refund calls that failed in the first 2 minutes

  Node standard library only (built-in fetch, node:crypto). No npm packages. Nothing is logged.
*/
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const RZP = "https://api.razorpay.com/v1";
const LINK_RE = /^plink_[A-Za-z0-9]{6,40}$/;
const MAX_AGE_S = 3 * 24 * 3600, SIG_TOLERANCE_S = 300, EARLY_FAIL_S = 120;

const env = k => String(globalThis.Netlify?.env?.get?.(k) ?? process.env[k] ?? "").trim();
const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const int = (k, d, lo, hi) => { const n = Number.parseInt(env(k), 10); return Number.isFinite(n) && n >= lo && n <= hi ? n : d; };

function settings() {
  const price = int("VOICE_PRICE_INR", 0, 1, 5000), minutes = int("VOICE_MINUTES", 10, 1, 60);
  const keyId = env("RAZORPAY_KEY_ID"), keySecret = env("RAZORPAY_KEY_SECRET");
  const agent = env("AGENT_BASE_URL").replace(/\/+$/, ""), secret = env("AGENT_SHARED_SECRET");
  const keys = !!(keyId && keySecret && /^https:\/\/[^\s/]+/.test(agent) && secret.length >= 32);
  const ok = env("VOICE_ENABLED") === "1" && price > 0 && keys;
  return { ok, keys, price, minutes, keyId, keySecret, agent, secret };
}

/* ---------- small per-instance limits (best effort; Razorpay + the agent are the real guards) ---------- */
const hits = new Map();
let day = "", orders = 0;
function today() { return new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); }
function limited(req, kind, max) {
  const d = today();
  if (d !== day) { day = d; orders = 0; hits.clear(); }
  const ip = req.headers.get("x-nf-client-connection-ip") || req.headers.get("x-forwarded-for") || "?";
  const k = kind + createHash("sha256").update(d + "|" + ip).digest("hex").slice(0, 24);
  const n = (hits.get(k) || 0) + 1; hits.set(k, n);
  return n > max;
}

/* ---------- Razorpay ---------- */
async function rzp(s, method, path, body, extra = {}) {
  const r = await fetch(RZP + path, {
    method, signal: AbortSignal.timeout(15000),
    headers: { Authorization: "Basic " + Buffer.from(s.keyId + ":" + s.keySecret).toString("base64"),
      "Content-Type": "application/json", ...extra },
    body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch {}
  if (!r.ok) { const e = new Error("razorpay " + r.status); e.status = r.status; throw e; }
  return j || {};
}

/* Is this a paid Payment Link that WE created for a voice call? Returns the captured payment id or a reason. */
function checkLink(link, s) {
  if (!link || typeof link !== "object") return { why: "bad" };
  if (!String(link.reference_id || "").startsWith("dd_") || link.notes?.product !== "voice" || link.currency !== "INR")
    return { why: "bad" };
  const age = Date.now() / 1000 - Number(link.created_at || 0);
  if (!(age >= 0 && age <= MAX_AGE_S)) return { why: "old" };
  if (link.status !== "paid") return { why: link.status === "expired" || link.status === "cancelled" ? "expired" : "pending" };
  // Checked against the link's own amount (set by us when it was made), so a later price change doesn't reject it.
  if (!(Number(link.amount) >= 100 && Number(link.amount_paid) >= Number(link.amount))) return { why: "bad" };
  const pay = (link.payments || []).find(p => p && p.status === "captured" && /^pay_[A-Za-z0-9]+$/.test(p.payment_id || ""));
  if (!pay) return { why: "pending" };
  const m = Number.parseInt(link.notes?.minutes, 10);
  return { pay: pay.payment_id, minutes: m >= 1 && m <= 60 ? m : int("VOICE_MINUTES", 10, 1, 60) };
}

/* ---------- the voice agent (same signature scheme as agent/security.py sign_webhook) ---------- */
export function sign(secret, ts, body) {
  return "v1=" + createHmac("sha256", Buffer.from(secret, "utf8")).update(String(ts) + "." + body).digest("hex");
}
function verify(secret, ts, sig, body) {
  const t = Number.parseInt(ts || "", 10);
  if (!Number.isFinite(t) || Math.abs(Date.now() / 1000 - t) > SIG_TOLERANCE_S) return false;
  const a = Buffer.from(sign(secret, t, body)), b = Buffer.from(String(sig || ""));
  return a.length === b.length && timingSafeEqual(a, b);
}
async function agentCall(s, method, path, obj) {
  const body = obj ? JSON.stringify(obj) : "";
  const ts = Math.floor(Date.now() / 1000);
  const r = await fetch(s.agent + path, {
    method, signal: AbortSignal.timeout(8000),
    headers: { "Content-Type": "application/json", "X-DD-Timestamp": String(ts), "X-DD-Signature": sign(s.secret, ts, body) },
    body: obj ? body : undefined });
  let j = {}; try { j = await r.json(); } catch {}
  return { status: r.status, j };
}
async function freeSlots(s) {
  // null = the voice agent can't be reached (offline), 0 = it's busy.
  try { const { status, j } = await agentCall(s, "GET", "/paid/slots"); return status === 200 ? Math.max(0, Number(j.free) || 0) : null; }
  catch { return null; }
}

/* ---------- routes ---------- */
async function info(s) {
  if (!s.ok) return json({ enabled: false });
  return json({ enabled: true, price: s.price, minutes: s.minutes, free: await freeSlots(s) });
}

async function order(req, s) {
  let b; try { b = await req.json(); } catch { return json({ error: "bad" }, 400); }
  if (b?.consent !== true || b?.guardian !== true) return json({ error: "consent" }, 400);
  if (limited(req, "o", 5)) return json({ error: "limit" }, 429);
  if (orders >= int("VOICE_DAILY_ORDERS", 40, 1, 1000)) return json({ error: "resting" }, 429);
  const free = await freeSlots(s);
  if (free === null) return json({ error: "offline" }, 503);
  if (free < 1) return json({ error: "busy" }, 503);
  const self = new URL(req.url).origin;
  try {
    const link = await rzp(s, "POST", "/payment_links", {
      amount: s.price * 100, currency: "INR", accept_partial: false,
      reference_id: "dd_" + randomBytes(12).toString("hex"),
      description: `Deadline Dost voice counsellor, ${s.minutes} min`,
      expire_by: Math.floor(Date.now() / 1000) + 20 * 60,
      notify: { sms: false, email: false }, reminder_enable: false,
      callback_url: self + "/?voice=back", callback_method: "get",
      notes: { product: "voice", minutes: String(s.minutes) } });
    if (!/^https:\/\/(rzp\.io|([a-z0-9-]+\.)*razorpay\.com)\//.test(link.short_url || "")) return json({ error: "busy" }, 502); // X23: no lookalike domains
    orders++;
    return json({ pay: link.short_url, link: link.id });
  } catch { return json({ error: "busy" }, 502); }
}

async function session(req, s) {
  let b; try { b = await req.json(); } catch { return json({ error: "bad" }, 400); }
  const id = typeof b?.link === "string" ? b.link : "";
  if (!LINK_RE.test(id)) return json({ error: "bad" }, 400);
  if (limited(req, "s", 80)) return json({ error: "limit" }, 429);
  let link;
  try { link = await rzp(s, "GET", "/payment_links/" + id); }
  catch (e) { return json({ error: e.status === 400 || e.status === 404 ? "bad" : "busy" }, 502); }
  const c = checkLink(link, s);
  if (!c.pay) return json({ error: c.why }, c.why === "pending" ? 202 : 400);
  try {
    const { status, j } = await agentCall(s, "POST", "/paid/session", { order: id, minutes: c.minutes });
    if (status === 200 && /^[A-Za-z0-9_-]{20,64}$/.test(j.token || "")) return json({ url: s.agent + "/paid/" + j.token, minutes: c.minutes });
    if (status === 409) return json({ error: "used" }, 409);
    return json({ error: "agent" }, 502);
  } catch { return json({ error: "agent" }, 502); }
}

async function done(req, s) {
  const raw = await req.text();
  if (raw.length > 2000 || !verify(s.secret, req.headers.get("x-dd-timestamp"), req.headers.get("x-dd-signature"), raw))
    return json({ error: "sig" }, 401);
  let b; try { b = JSON.parse(raw); } catch { return json({ error: "bad" }, 400); }
  const id = typeof b?.order === "string" ? b.order : "";
  if (!LINK_RE.test(id)) return json({ error: "bad" }, 400);
  const early = b.failed === true && Number(b.seconds) >= 0 && Number(b.seconds) < EARLY_FAIL_S;
  if (!early || env("VOICE_AUTO_REFUND") !== "1") return json({ ok: true, refunded: false });
  try {
    const c = checkLink(await rzp(s, "GET", "/payment_links/" + id), s); // payment id from Razorpay, not from the request
    if (!c.pay) return json({ ok: true, refunded: false });
    await rzp(s, "POST", `/payments/${c.pay}/refund`, { receipt: ("dd-rf-" + c.pay).slice(0, 40), notes: { reason: "call failed" } },
      { "X-Refund-Idempotency": "dd-" + c.pay });
    return json({ ok: true, refunded: true });
  } catch { return json({ ok: false }, 502); }
}

export default async (req) => {
  const path = new URL(req.url).pathname.replace(/\/+$/, "");
  const s = settings();
  if (path.endsWith("/info")) return req.method === "GET" ? info(s) : json({ error: "method" }, 405);
  if (req.method !== "POST") return json({ error: "method" }, 405);
  // Server-to-server and signed, no Origin check. Works while new orders are off, so refunds still happen.
  if (path.endsWith("/done")) return s.keys ? done(req, s) : json({ error: "off" }, 503);
  if (!s.ok) return json({ error: "off" }, 503);
  const self = new URL(req.url).origin, origin = req.headers.get("origin");
  if (origin && origin !== self) return json({ error: "origin" }, 403);
  if (path.endsWith("/order")) return order(req, s);
  if (path.endsWith("/session")) return session(req, s);
  return json({ error: "nf" }, 404);
};

export const config = { path: ["/api/voice/info", "/api/voice/order", "/api/voice/session", "/api/voice/done"] };
