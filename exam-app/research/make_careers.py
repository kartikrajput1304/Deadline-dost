"""Build exam-app/pwa/careers.js from the research files careers-*.json.

Run:  python exam-app/research/make_careers.py
Standard library only. The JSON files stay as the research record; careers.js is what the site loads.
After running, read careers.js and fix any wording by hand if needed, then bump ?v= in index.html
and VERSION in sw.js.
"""
import io, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "pwa", "careers.js")
CHECKED = "Dec 2026"

# Exams with no sources at all: show text only, no figures.
NO_FIGURES = {"sscsel", "capfhc", "bsfro", "statessc"}
# Figures the research itself marks as assumed / from memory / own calculation: shown, but flagged
# "not yet checked against the official source" until someone verifies them.
UNCHECKED = {"nda", "navybt", "tes", "afmc", "mns", "agvayu", "chsl", "steno", "sscmts", "ntpc", "statepol",
             "jeeadv", "jeemain", "statecet", "bitsat", "neet", "igrua", "cafnd", "srmjeee", "met", "comedk", "privengg", "viteee",
             # Commerce / Arts (Dec 2026): fees, pass rates, seats or pay from news sites or search snippets only
             "cseet", "cmafnd", "acet", "mahbba", "slat", "klee", "amu"}

FLAGS = re.compile(r"secondary|unverified|not verified|approx|approximate|my calculation|recalled|from memory|re-fetched|"
                   r"estimate|conflict|differ|as given|per sources|not found|unclear|varies|one source|labelled|i think|guess", re.I)
NOTHING = re.compile(r"^\s*(?:(?:not found|not applicable|n/?a|unknown|none)\b|[—–-]+\s*$)", re.I)
MISSING = re.compile(r"not found|not verified|unverified|could not|couldn't", re.I)


def strip_notes(s):
    """Remove researcher remarks in brackets, e.g. '(secondary)', '(approx.)', '(my calculation)'."""
    prev = None
    while prev != s:
        prev = s
        s = re.sub(r"\s*\(([^()]*)\)", lambda m: "" if FLAGS.search(m.group(1)) else m.group(0), s)
        s = re.sub(r"\s*\[([^\[\]]*)\]", lambda m: "" if FLAGS.search(m.group(1)) else m.group(0), s)
    s = re.sub(r";\s*(another|other|one) (source|report)[^;)]*", "", s, flags=re.I)
    s = re.sub(r"\s+", " ", s).strip(" ;,")
    return s


def clean(v, limit=220):
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return v
    s = str(v).strip()
    if not s or NOTHING.match(s):
        return None
    s = strip_notes(s)
    # Drop sentences / clauses that only say something wasn't found.
    s = " ".join(p for p in re.split(r"(?<=[.;])\s+", s) if not MISSING.search(p)).strip(" ;,")
    if s.count("(") > s.count(")"):
        s += ")"
    if not s or NOTHING.match(s):
        return None
    if len(s) > limit:  # cut at a sentence or clause end, never mid-word
        cut = s[:limit]
        for sep in (". ", "; ", ", "):
            i = cut.rfind(sep)
            if i > limit * 0.5:
                cut = cut[:i + 1]
                break
        else:
            cut = cut.rsplit(" ", 1)[0]
        s = cut.rstrip(" ,;") + ("" if cut.endswith(".") else "…")
    return s


def inr(n):
    s = str(int(n)); last, rest = s[-3:], s[:-3]
    parts = []
    while len(rest) > 2:
        parts.insert(0, rest[-2:]); rest = rest[:-2]
    if rest:
        parts.insert(0, rest)
    return "₹" + ",".join(parts + [last])


def official(url):
    u = (url or "").lower()
    return any(d in u for d in ("nirfindia.org", ".gov.in", ".nic.in", ".ac.in", ".edu.in", "icai.org", "iitm.ac", "upsc", "ssc.gov"))


def sources(lst):
    good = [s for s in (lst or []) if str(s.get("url", "")).startswith("https://")]
    good.sort(key=lambda s: not s.get("official"))
    return [[clean(s.get("title"), 70) or "Source", s["url"], 1 if s.get("official") else 0] for s in good[:3]]


def job(x):
    o = {"k": "job", "conf": x.get("confidence", "low")[0]}
    if x["id"] in NO_FIGURES:
        o["nofig"] = 1
    else:
        st, mx = x.get("start", {}), x.get("max", {})
        o["start"] = {"lvl": clean(st.get("payLevel"), 60), "show": clean(st.get("grossMonthly"), 90)}
        m = mx.get("monthly")
        o["top"] = {"role": clean(mx.get("role"), 90),
                    "show": f"{inr(m)} basic pay a month, plus allowances" if isinstance(m, (int, float)) else clean(m, 90)}
        o["steps"] = [{"y": s.get("years"), "t": clean(s.get("role"), 80), "show": clean(s.get("monthly"), 60)}
                      for s in x.get("ladder", []) if clean(s.get("role"))]
    o["life"] = clean(x.get("image"))
    o["after"] = clean(x.get("after"))
    o["odds"] = None if x["id"] in NO_FIGURES else clean(x.get("selectionRate"), 200)
    return o


def college(x):
    o = {"k": "college", "conf": x.get("confidence", "low")[0], "inst": []}
    for i in x.get("institutes", [])[:3]:
        row = {"n": clean(i.get("name"), 70), "yr": clean(i.get("year"), 20),
               "fee": clean(i.get("feeTotal"), 110), "med": clean(i.get("medianPackage"), 90),
               "avg": clean(i.get("avgPackage"), 90), "pl": clean(i.get("placementRate"), 90),
               "hs": clean(i.get("higherStudies"), 90)}
        src = i.get("source") or ""
        row["src"] = src if src.startswith("https://") else None
        row["s"] = "o" if official(src) and row["med"] and "NIRF" in (i.get("medianPackage") or "") else "r"
        if row["med"] and row["avg"]:
            row["avg"] = None  # median is the honest number; keep only one
        row = {k: v for k, v in row.items() if v}
        if len(row) > 2:
            o["inst"].append(row)
    o["steps"] = [{"t": clean(s.get("stage"), 80), "show": clean(s.get("salary"), 70)} for s in x.get("flow", []) if clean(s.get("stage"))]
    o["after"] = clean(x.get("after"))
    o["best"] = clean(x.get("bestPaths"))
    o["odds"] = clean(x.get("successRate"), 200)
    return o


# Overview bars and the 12 "Class 12 -> salary" paths (from careers-report.html; each figure is from the research files).
OVERVIEW = [
    ("IPM at IIM Indore (average)", 25.7, "~₹25.7 LPA", "Average for the combined PGP + IPM batch", ["ipmat"]),
    ("BITS (median)", 19, "~₹19 LPA", "University median; fees are ~₹22 lakh+", ["bitsat"]),
    ("IIT (median first job)", 18, "~₹18 LPA", "₹17.8–20 LPA at older IITs; ~₹12 LPA at newer IITs (NIRF)", ["jeeadv"]),
    ("NLU law (median)", 16, "~₹16 LPA", "₹16–18 LPA median (NIRF)", ["clat", "ailet"]),
    ("NIT (median)", 14.3, "~₹14 LPA", "₹14–14.6 LPA median at NIT Trichy / Warangal (NIRF 2026)", ["jeemain"]),
    ("Defence officer", 14, "~₹14 LPA", "~₹1.17 lakh a month gross from day one, after free training (assumes 63% DA)", ["nda", "navybt", "tes"]),
    ("Chartered Accountant (average)", 12.5, "~₹12.5 LPA", "ICAI campus average, after ~5 years of study and articleship", ["cafnd"]),
    ("State govt engineering college (median)", 7.5, "~₹7.5 LPA", "₹7.5–10 LPA median (Anna Univ, JU, COEP, RVCE)", ["statecet", "wbjee", "mhtcet", "kcet"]),
    ("Private university, e.g. VIT / SRM (median)", 6, "~₹6 LPA", "Median, even though headline packages are much higher", ["viteee", "srmjeee"]),
    ("Police / CAPF constable", 5.4, "~₹5.4 LPA", "~₹45,000–55,000 a month gross (Level 3)", ["sscgd", "dpcons", "statepol"]),
    ("SSC CHSL / Railway clerk", 4.8, "~₹4.8 LPA", "~₹40,600 a month gross in a big city (Level 2)", ["chsl", "ntpc"]),
    ("Railway Group D / SSC MTS", 4.4, "~₹4.4 LPA", "~₹37,000 a month gross (Level 1)", ["rrbd", "sscmts"]),
    ("Agniveer (year 1)", 3.6, "~₹3.6 LPA", "₹30,000 a month package, ~₹21,000 in hand; ~₹10 lakh lump sum after 4 years", ["aggd", "agvayu", "navyssr"]),
    ("India Post GDS", 1.4, "~₹1.4 LPA", "₹12,000–18,000 a month (TRCA)", ["gds"]),
]
PATHS = [
    ("🎖️ Defence officer", "NDA / Navy B.Tech / TES", ["nda", "navybt", "tes"], [("Lieutenant", "~₹1.17 lakh/month"), ("Major, ~6 years", "~₹1.38 lakh/month"), ("Lt Colonel, ~13 years", "~₹2.23 lakh/month"), ("Lt General (very few)", "₹2.25 lakh basic")]),
    ("🪖 Agniveer", "Army / Navy / Air Force", ["aggd", "agtech", "agclerk", "agvayu", "navyssr"], [("Years 1–4", "₹30,000 → ₹40,000/month"), ("Leave after 4 years (75%)", "~₹10 lakh lump sum + police/CAPF quota"), ("Kept on (25%)", "~₹44,000 → ~₹86,000/month at the top")]),
    ("🗂️ Government clerk", "SSC CHSL / RRB NTPC", ["chsl", "ntpc"], [("Clerk (LDC)", "~₹40,600/month"), ("UDC, ~6 years", "~₹55,000/month"), ("Assistant, ~20 years", "~₹92,500–97,700/month"), ("Section Officer, ~28 years", "from ~₹97,700/month")]),
    ("👮 Police / CAPF", "SSC GD / state police / Delhi Police", ["sscgd", "statepol", "dpcons"], [("Constable", "~₹45,000–55,000/month"), ("Head Constable → ASI", "rises with promotions"), ("Inspector (via SI / department exam)", "~₹1–1.15 lakh/month")]),
    ("⚙️ Engineering", "JEE / BITSAT / state CETs", ["jeeadv", "jeemain", "bitsat"], [("B.Tech, 4 years", "IIT/NIT fee ~₹5–10 lakh; private ₹8–25 lakh"), ("First job", "IIT ~₹18–20 LPA · NIT ~₹12–14 · private ~₹6"), ("Senior engineer, 3–5 years", "~₹15–50 LPA"), ("Lead / manager, 8–10 years", "~₹30 LPA–1 crore")]),
    ("🩺 Doctor", "NEET-UG", ["neet"], [("MBBS, 5.5 years", "AIIMS under ₹10,000; state govt ~₹1–10 lakh; deemed up to ₹1 crore+"), ("Junior Resident", "Level 10, ₹56,100 basic"), ("MD/MS, 3 years", "~₹0.9–1.3 lakh/month"), ("Consultant", "~₹1.5–5 lakh+/month")]),
    ("⚖️ Lawyer", "CLAT / AILET", ["clat", "ailet"], [("BA LLB at an NLU, 5 years", "fee ~₹13–22 lakh"), ("Law firm associate", "~₹16–18 LPA median"), ("Senior associate", "~₹40–70 LPA"), ("Partner / general counsel", "~₹1 crore+")]),
    ("📈 Management", "IPMAT / JIPMAT", ["ipmat", "jipmat"], [("IPM, 5 years", "fee ~₹35–40 lakh"), ("Campus job", "IIM Indore ~₹25 LPA average; IIM Jammu ~₹16"), ("Manager, 4–6 years", "~₹35–60 LPA")]),
    ("🧾 Chartered Accountant", "CA Foundation", ["cafnd"], [("Inter + articleship", "ICAI minimum stipend ₹1,000–3,000/month; firms may pay more"), ("Newly qualified CA", "~₹12.5 LPA average"), ("Manager", "~₹25–50 LPA"), ("CFO / partner", "₹50 lakh–1 crore+")]),
    ("✈️ Pilot", "IGRUA / flying school", ["igrua"], [("CPL training, ~2 years", "costs ~₹55 lakh + ~₹2.5 lakh extras at IGRUA"), ("First Officer", "~₹1.5–3 lakh/month"), ("Captain", "~₹5–7 lakh/month")]),
    ("🔬 Science research", "IAT / NEST / ISI / CMI", ["iat", "nest", "isi", "cmi"], [("BS-MS / B.Stat / B.Sc", "low fee + scholarships"), ("PhD or job", "IISER jobs ~₹8–12 LPA; ISI PG ~₹22 LPA"), ("Scientist / quant", "varies widely")]),
    ("🍎 Teacher", "NCET (ITEP)", ["ncet"], [("ITEP, 4 years", "fee varies by institute"), ("KVS/NVS primary teacher (PRT)", "~₹55,000–60,000/month"), ("TGT → PGT / Principal", "~₹65,000–72,000/month and up")]),
]


def drop_unverified(it):
    """Commerce/Arts files only: a figure whose raw text says it is unverified, conflicting, unsourced or
    unread is removed outright (strip_notes would otherwise keep the bare number and drop the caveat)."""
    bad = re.compile(r"unverified|not verified|conflict|not sourced|no verified|was not read|not read|unclear", re.I)
    for i in it.get("institutes", []):
        for f in ("feeTotal", "medianPackage", "avgPackage", "highestPackage", "placementRate", "higherStudies", "minPackage"):
            if bad.search(str(i.get(f) or "")):
                i[f] = "not found"
    for s in it.get("flow", []):
        if bad.search(str(s.get("salary") or "")):
            s["salary"] = "not found"
    for f in ("successRate", "bestPaths"):
        if bad.search(str(it.get(f) or "")):
            it[f] = "not found"
    return it


def merge(a, b):
    """One exam researched for two streams (set, christ, ipucet): keep both routes in one entry."""
    conf = ["low", "medium", "high"]
    m = dict(a)
    m["institutes"] = a.get("institutes", []) + b.get("institutes", [])
    m["flow"] = a.get("flow", []) + b.get("flow", [])
    seen, src = set(), []
    for s in a.get("sources", []) + b.get("sources", []):
        if s.get("url") not in seen:
            seen.add(s.get("url")); src.append(s)
    m["sources"] = src
    m["after"] = " ".join(t.strip().rstrip(".") + "." for t in (a.get("after"), b.get("after")) if clean(t))
    for f in ("successRate", "bestPaths"):
        m[f] = a.get(f) if clean(a.get(f)) else b.get(f)
    m["confidence"] = min(a.get("confidence", "low"), b.get("confidence", "low"), key=lambda c: conf.index(c) if c in conf else 0)
    return m


# Stream files (Commerce, Arts): ids in both are merged into one entry.
STREAM_KEYS = ("commerce", "arts")


def main():
    x = {}
    items = []
    for k in ("def", "civ", "eng", "med", "oth"):
        items += json.load(io.open(os.path.join(HERE, f"careers-{k}.json"), encoding="utf-8"))
    stream = {}
    for k in STREAM_KEYS:
        for it in json.load(io.open(os.path.join(HERE, f"careers-{k}.json"), encoding="utf-8")):
            it = drop_unverified(it)
            stream[it["id"]] = merge(stream[it["id"]], it) if it["id"] in stream else it
    items += list(stream.values())
    for it in items:
        o = job(it) if it.get("type") == "job" else college(it)
        o["src"] = sources(it.get("sources"))
        if it["id"] in UNCHECKED and it["id"] not in NO_FIGURES:
            o["u"] = 1
        x[it["id"]] = {k2: v for k2, v in o.items() if v not in (None, [], {})}
    data = {
        "checked": CHECKED,
        "overview": [{"label": a, "lpa": b, "show": c, "note": d, "ids": e} for a, b, c, d, e in OVERVIEW],
        "paths": [{"root": a, "via": b, "ids": c, "steps": [{"t": t, "show": s} for t, s in st]} for a, b, c, st in PATHS],
        "x": x,
    }
    body = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    io.open(OUT, "w", encoding="utf-8", newline="\n").write(
        "/* Careers, pay and paths per exam. Built by exam-app/research/make_careers.py from careers-*.json.\n"
        "   Approximate figures from public sources; see each exam's sources. */\nself.CAREERS = " + body + ";\n")
    print(len(x), "exams,", len(body.encode()), "bytes")


main()
