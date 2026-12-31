// Serves the app's pages for testing in a browser, with phone-fake.js in place of phone.js. Usage: node exam-app/android-app/test/serve.mjs [port]
// /proxy fetches papers from official sites only, because those sites do not let web pages read their files.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { officialUrl } from "../www/lib.js";
const HERE = path.dirname(fileURLToPath(import.meta.url)), WWW = path.resolve(HERE, "../www"), TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
http.createServer(async (q, r) => {
  try {
    const u = new URL(q.url, "http://localhost");
    if (u.pathname === "/suite.html") { r.writeHead(200, { "content-type": TYPE[".html"] }); r.end("<!DOCTYPE html><title>App tests</title><p>Tests run here."); return; }
    if (u.pathname === "/proxy") {
      const to = u.searchParams.get("u"); if (!officialUrl(to)) { r.writeHead(400).end(); return; }
      if (q.headers["x-head"]) { const h = await fetch(to, { method: "HEAD" }); r.end(String(h.headers.get("content-length") || 0)); return; }
      const x = await fetch(to, { headers: q.headers.range ? { range: q.headers.range } : {} }); r.writeHead(x.status); r.end(Buffer.from(await x.arrayBuffer())); return;
    }
    const f = u.pathname === "/phone.js" ? path.join(HERE, "phone-fake.js") : u.pathname === "/suite.js" ? path.join(HERE, "suite.js") : path.resolve(WWW, "." + (u.pathname === "/" ? "/index.html" : decodeURIComponent(u.pathname)));
    if (!(f.startsWith(WWW + path.sep) || path.dirname(f) === HERE) || !fs.existsSync(f)) { r.writeHead(404).end(); return; }
    r.writeHead(200, { "content-type": TYPE[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); r.end(fs.readFileSync(f));
  } catch (e) { r.writeHead(502).end(String(e.message)); }
}).listen(+(process.argv[2] || 8791), "127.0.0.1", () => console.log("http://localhost:" + (process.argv[2] || 8791)));
