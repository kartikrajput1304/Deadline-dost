// Gets one paper from the official site onto the phone. Throws "network", "secure", "old-webview", "full" or "gone".
import { entryRange, unpackEntry, findInZip, isPdf, fileName, officialUrl } from "./lib.js";
export const DIR = "papers";
const TAIL = 65557; // the longest possible end-of-ZIP record

async function fromZip(p, url, phone) {
  const take = async e => { const b = await phone.bytes(url, ...entryRange(e)); if (!b) throw new Error("moved"); return unpackEntry(b, e); };
  try { return await take(p); } catch (e) { if (e.message !== "moved") throw e; }
  // The ZIP on the official site is not the one we indexed: read its own contents list again.
  try {
    const size = await phone.size(url); if (!size) throw new Error("gone");
    let at = Math.max(0, size - TAIL), tail = await phone.bytes(url, at, size - 1), hit = tail && findInZip(tail, at, p.f);
    if (hit && hit.need) { at = hit.need[0]; tail = await phone.bytes(url, at, size - 1); hit = tail && findInZip(tail, at, p.f); }
    if (!hit || hit.need) throw new Error("gone");
    return await take(hit);
  } catch (e) { throw ["network", "secure", "old-webview"].includes(e.message) ? e : new Error("gone"); }
}

export async function getPaper(p, subject, zips, phone) { // returns the saved file's name
  const url = p.url || zips[p.z], name = fileName(subject, p), part = `${DIR}/${p.id}.part`;
  if (!officialUrl(url)) throw new Error("gone");
  await phone.mkdir(DIR);
  try {
    if (p.url) await phone.download(url, part);
    else {
      const bytes = await fromZip(p, url, phone); if (!isPdf(bytes)) throw new Error("gone");
      try { await phone.save(part, bytes); } catch { throw new Error("full"); }
    }
    if (!isPdf(await phone.start(part, 1024))) throw new Error("gone"); // for example an error page sent instead of the paper
    await phone.remove(`${DIR}/${name}`); await phone.rename(part, `${DIR}/${name}`); // only a complete paper gets its final name
    return name;
  } catch (e) { await phone.remove(part); throw e; }
}
