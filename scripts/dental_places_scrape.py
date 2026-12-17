#!/usr/bin/env python3
"""Serper Maps scrape for the dental directory, written in the existing data/results layout:
    <out>/<keyword folder>/<business title>.json        (one file per place, as returned by Serper /maps)
    <out>/<keyword folder>/_done_p<N>.txt               (resume marker, ignored by generate-data.mjs)

Key: env SERPER_API_KEY only (never read from files). Run it ON next-sites from the app dir, e.g.
    SERPER_API_KEY=... python3 dental_places_scrape.py --dry-run
    SERPER_API_KEY=... python3 dental_places_scrape.py --probe          # 1 request, shows the true credit cost
    SERPER_API_KEY=... python3 dental_places_scrape.py --max-credits 150
    python3 dental_places_scrape.py --report                            # sanity checks on what was written

Why `ll` matters: the original scrape sent bare city names, so "Elk Grove" returned Elk Grove Village IL and
"Sacramento" returned businesses all over the US. Every query here is pinned with ll=@lat,lng,zoom.
ponytail: serial requests + fixed sleep; fine for ~100 requests. Parallelise only if it grows past a few thousand."""
import argparse
import glob
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

ENDPOINT = "https://google.serper.dev/maps"
# City -> search centre (lat, lng). These are search pins only: the generator files each listing by the city in its own address.
CITIES = {
    "Elk Grove": (38.4088, -121.3716),
    "Sacramento": (38.5816, -121.4944),
    "Rancho Cordova": (38.5891, -121.3027),
    "Laguna": (38.4235, -121.4560),   # Laguna / Laguna West area of Elk Grove
    "Galt": (38.2546, -121.2999),
    "Folsom": (38.6780, -121.1761),
}
KEYWORDS = ["dentist", "family dentist", "emergency dentist", "pediatric dentist", "cosmetic dentist",
            "invisalign", "dental implants", "dentist accepting medi-cal"]
BRAND_QUERIES = [("Profile Dental", "Elk Grove")]  # Gundeep's client: one explicit query so it cannot be missed
ZOOM = 13
ASSUMED_CREDITS = (1, 3)  # UNVERIFIED per-request cost range for /maps; real cost = `credits` field in each response


def sanitize(name):  # mirror of generate-data.mjs sanitizeKeyword and the scraper's file naming
    s = re.sub(r'[\\/*?:"<>|]', "", str(name or ""))
    s = re.sub(r"\s+", " ", s).strip()
    return re.sub(r"^[. ]+|[. ]+$", "", s)[:150]


def plan(cities, keywords, pages):
    """[(folder, q, ll, page)] - folder follows the existing '<keyword> <City>' convention."""
    out = []
    for city in cities:
        lat, lng = CITIES[city]
        for kw in keywords:
            for p in range(1, pages + 1):
                out.append((sanitize(f"{kw} {city}"), f"{kw} {city} CA", f"@{lat},{lng},{ZOOM}z", p))
    for brand, city in BRAND_QUERIES:
        lat, lng = CITIES[city]
        out.append((sanitize(f"{brand} {city}"), f"{brand} {city} CA", f"@{lat},{lng},{ZOOM}z", 1))
    return out


def call(key, q, ll, page):
    body = json.dumps({"q": q, "ll": ll, "gl": "us", "hl": "en", "page": page}).encode()
    req = urllib.request.Request(ENDPOINT, body, {"X-API-KEY": key, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.load(r)


def report(out, folders):
    seen, dup, bad_state, bad_type, bad_rating, n = {}, 0, [], [], [], 0
    hits = []
    for f in sorted(glob.glob(os.path.join(out, "*", "*.json"))):
        if os.path.basename(os.path.dirname(f)) not in folders:
            continue
        d = json.load(open(f))
        n += 1
        pid = d.get("placeId") or d.get("cid")
        if pid in seen:
            dup += 1
        seen[pid] = d
        if not re.search(r",\s*CA\s+9\d{4}", d.get("address") or ""):
            bad_state.append(f"{d.get('title')} | {d.get('address')}")
        if not re.search(r"dent|ortho|oral|perio|endo|prostho", " ".join([d.get("type") or ""] + (d.get("types") or [])), re.I):
            bad_type.append(f"{d.get('title')} | {d.get('type')}")
        if d.get("rating") is not None and not (1 <= d["rating"] <= 5):
            bad_rating.append(d.get("title"))
        if "profile dental" in (d.get("title") or "").lower():
            hits.append(f"{d['title']} | {d.get('address')} | {d.get('rating')} ({d.get('ratingCount')})")
    print(f"files {n}, unique places {len(seen)}, duplicates across queries {dup} (expected; the generator merges by placeId)")
    print(f"not a CA address: {len(bad_state)}", *bad_state[:8], sep="\n  ")
    print(f"not a dentist type: {len(bad_type)}", *bad_type[:8], sep="\n  ")
    print(f"rating outside 1-5: {len(bad_rating)}")
    print("Profile Dental found:", *(hits or ["NO - do not build the Elk Grove pilot until it is"]), sep="\n  ")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="data/results")
    ap.add_argument("--cities", default=",".join(CITIES))
    ap.add_argument("--keywords", default=",".join(KEYWORDS))
    ap.add_argument("--pages", type=int, default=2)
    ap.add_argument("--max-credits", type=int, default=0, help="hard cap on credits spent this run (required for a live run)")
    ap.add_argument("--delay", type=float, default=1.5)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--probe", action="store_true", help="make exactly 1 request (the brand query) to learn the true credit cost")
    ap.add_argument("--report", action="store_true")
    a = ap.parse_args()
    cities = [c.strip() for c in a.cities.split(",") if c.strip()]
    bad = [c for c in cities if c not in CITIES]
    if bad:
        sys.exit(f"unknown city {bad}; known: {list(CITIES)}")
    todo = plan(cities, [k.strip() for k in a.keywords.split(",") if k.strip()], a.pages)
    folders = {t[0] for t in todo}
    if a.report:
        return report(a.out, folders)
    pending = [t for t in todo if not os.path.exists(os.path.join(a.out, t[0], f"_done_p{t[3]}.txt"))]
    if a.dry_run:
        lo, hi = ASSUMED_CREDITS
        print(f"{len(todo)} requests planned, {len(todo) - len(pending)} already done, {len(pending)} to run")
        print(f"estimated credits: {len(pending) * lo} (at {lo}/request) to {len(pending) * hi} (at {hi}/request); per-request cost is UNVERIFIED, use --probe first")
        print(f"{len(cities)} cities x {len(todo) // a.pages // len(cities) if cities else 0} keyword-slots, {a.pages} pages each, plus {len(BRAND_QUERIES)} brand query")
        for t in todo[:3] + todo[-2:]:
            print("  e.g.", t)
        return
    key = os.environ.get("SERPER_API_KEY", "")
    if not key:
        sys.exit("SERPER_API_KEY not set")
    if a.probe:
        pending = [t for t in todo if t[0].startswith("Profile Dental")][:1]
        a.max_credits = a.max_credits or 5
    if not a.max_credits:
        sys.exit("refusing a live run without --max-credits N")
    spent = 0
    per = ASSUMED_CREDITS[1]  # until the first response tells us, assume the dearer cost
    for folder, q, ll, page in pending:
        if spent + per > a.max_credits:
            print(f"stopping: next request could exceed --max-credits {a.max_credits} (spent {spent})")
            break
        try:
            res = call(key, q, ll, page)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:200]
            print(f"HTTP {e.code} on {q!r} p{page}: {msg}")
            if e.code in (400, 401, 403, 429):
                break  # out of credits / bad key / rate limited: do not hammer
            continue
        per = res.get("credits") or per
        spent += per
        os.makedirs(os.path.join(a.out, folder), exist_ok=True)
        places = res.get("places") or []
        for p in places:
            name = sanitize(p.get("title")) or f"place-{p.get('cid')}"
            json.dump(p, open(os.path.join(a.out, folder, name + ".json"), "w"), ensure_ascii=False, indent=2)
        open(os.path.join(a.out, folder, f"_done_p{page}.txt"), "w").write(f"{len(places)} places, {per} credits\n")
        print(f"{q!r} p{page}: {len(places)} places, {per} credits (spent {spent})")
        time.sleep(a.delay)
    print(f"done. credits spent this run: {spent}")


if __name__ == "__main__":
    main()
