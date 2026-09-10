/**
 * download-images.mjs — mirror every listing thumbnail into public/listings/
 *
 * Two kinds of source, both handled here:
 *
 *   1. A photo the scrape already saved next to its JSON, under
 *      data/results/<keyword>/<business>.jpg. generate-data.mjs records these in
 *      data/generated/thumbnail-sources.json; this script copies the file — no
 *      network, and it is the source for most listings.
 *   2. A remote Google thumbnail URL (lh3.googleusercontent.com,
 *      streetviewpixels-pa.googleapis.com) on older rows. Those URLs are signed
 *      and expire within weeks, and until then every listing card makes the
 *      visitor's browser round-trip to Google at render time, so they are
 *      downloaded once (at full size where the host supports it).
 *
 * Either way the result lands in public/listings/<id>.<ext> and is recorded in
 * data/generated/image-map.json, which generate-data.mjs reads so the local path
 * is baked into listings.json on its next run. listings.json is also rewritten in
 * place here, so the site serves local images without waiting for that run.
 *
 * Run:
 *   npm run images                     incremental — skips files already on disk
 *   npm run images -- --force          re-copy / re-download everything
 *   npm run images -- --concurrency=12 tune parallel downloads (default 6)
 *   npm run images -- --max-mb=400     stop once public/listings/ has grown by 400 MB
 *   npm run images -- --limit=1500     only mirror the 1500 strongest listings
 *
 * The full nationwide scrape carries ~2.3 GB of photos — more than a static deploy
 * should ship. --max-mb / --limit mirror the best-rated, most-reviewed listings
 * first (they are the ones on the homepage and at the top of every city page) and
 * leave the long tail on the card placeholder.
 *
 * No dependencies. Requires Node 20+ (global fetch). Safe to re-run.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'data', 'generated');
const RESULTS_DIR = path.join(ROOT, 'data', 'results');
const LISTINGS_FILE = path.join(OUT_DIR, 'listings.json');
const MAP_FILE = path.join(OUT_DIR, 'image-map.json');
const SOURCES_FILE = path.join(OUT_DIR, 'thumbnail-sources.json');
const PUBLIC_DIR = path.join(ROOT, 'public', 'listings');

const FORCE = process.argv.includes('--force');
const numArg = (name) =>
  Number((process.argv.find((a) => a.startsWith(`--${name}=`)) || '').split('=')[1]) || 0;
const CONCURRENCY = numArg('concurrency') || 6;
const LIMIT = numArg('limit') || Infinity;
const MAX_BYTES = numArg('max-mb') ? numArg('max-mb') * 1024 * 1024 : Infinity;
const TARGET_SIZE = 800;   // px — requested from Google; hosts that don't support it ignore it
const RETRIES = 2;
const TIMEOUT_MS = 20_000;
const MIN_BYTES = 512;     // anything smaller is an error page, not a photo

const KNOWN_EXTS = ['jpg', 'png', 'webp', 'avif', 'gif'];
const EXT_BY_TYPE = {
  'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/pjpeg': 'jpg',
  'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif',
};

if (!fs.existsSync(LISTINGS_FILE)) {
  console.error(`No ${path.relative(ROOT, LISTINGS_FILE)} — run "npm run data" first.`);
  process.exit(1);
}

const listings = JSON.parse(fs.readFileSync(LISTINGS_FILE, 'utf8'));

/* dedup key -> "<keyword folder>/<file>.jpg" under data/results/ (written by
   generate-data.mjs). Missing on data generated before local photos existed. */
let sources = {};
if (fs.existsSync(SOURCES_FILE)) {
  try { sources = JSON.parse(fs.readFileSync(SOURCES_FILE, 'utf8')); }
  catch { console.warn('  ! could not parse data/generated/thumbnail-sources.json — remote URLs only'); }
}

fs.mkdirSync(PUBLIC_DIR, { recursive: true });

/* Stable per-listing id: the same key generate-data.mjs dedupes on, so the
   filename survives title/slug changes between regenerations. */
const keyFor = (l) => l.placeId || l.cid || l.slug;
const sanitize = (s) => String(s).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120);

/* Ask the host for a full-size render instead of the ~80px scrape thumbnail. */
function upsize(url) {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith('googleusercontent.com')) {
      u.pathname = u.pathname.replace(/=[-\w]+$/, ''); // drop any existing size directive
      return `${u.origin}${u.pathname}=s${TARGET_SIZE}`;
    }
    if (u.hostname.includes('streetviewpixels')) {
      u.searchParams.set('w', String(TARGET_SIZE));
      u.searchParams.set('h', String(Math.round(TARGET_SIZE * 0.75)));
      return u.toString();
    }
  } catch { /* fall through to the original URL */ }
  return url;
}

async function fetchImage(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BestDental/image-mirror)' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const buf = Buffer.from(await res.arrayBuffer());
    if (!type.startsWith('image/') || buf.length < MIN_BYTES) {
      throw new Error(`not an image (${type || 'no content-type'}, ${buf.length}b)`);
    }
    return { buf, ext: EXT_BY_TYPE[type] || 'jpg' };
  } finally {
    clearTimeout(timer);
  }
}

async function download(remoteUrl) {
  const candidates = [...new Set([upsize(remoteUrl), remoteUrl])];
  let lastErr;
  for (const candidate of candidates) {
    for (let attempt = 0; attempt <= RETRIES; attempt++) {
      try {
        return await fetchImage(candidate);
      } catch (e) {
        lastErr = e;
        if (attempt < RETRIES) await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

const existingFileFor = (key) => {
  for (const ext of KNOWN_EXTS) {
    if (fs.existsSync(path.join(PUBLIC_DIR, `${key}.${ext}`))) return `${key}.${ext}`;
  }
  return null;
};

const dropOtherExts = (key, keep) => {
  for (const ext of KNOWN_EXTS) {
    if (ext === keep) continue;
    const p = path.join(PUBLIC_DIR, `${key}.${ext}`);
    if (fs.existsSync(p)) fs.rmSync(p);
  }
};

const isRemote = (u) => typeof u === 'string' && /^https?:\/\//i.test(u);
const extOf = (file) => {
  const e = path.extname(file).slice(1).toLowerCase().replace(/^jpeg$/, 'jpg');
  return KNOWN_EXTS.includes(e) ? e : 'jpg';
};

/* Strongest listings first, so a budgeted run mirrors the images people actually
   see: featured cards, then the best-reviewed practices in each city. */
const byStrength = (a, b) =>
  Number(b.featured) - Number(a.featured) ||
  (b.rating || 0) - (a.rating || 0) ||
  (b.ratingCount || 0) - (a.ratingCount || 0) ||
  a.slug.localeCompare(b.slug);

const allSources = listings.filter((l) => sources[keyFor(l)] || isRemote(l.thumbnail));
const targets = [...allSources].sort(byStrength).slice(0, LIMIT === Infinity ? undefined : LIMIT);
const localCount = targets.filter((l) => sources[keyFor(l)]).length;
console.log(
  `${targets.length} of ${listings.length} listings have a thumbnail source ` +
  `(${localCount} scraped locally, ${targets.length - localCount} remote)` +
  `${allSources.length > targets.length ? `, capped from ${allSources.length} by --limit` : ''} — ` +
  `concurrency ${CONCURRENCY}${FORCE ? ', --force' : ''}` +
  `${MAX_BYTES === Infinity ? '' : `, budget ${(MAX_BYTES / 1048576).toFixed(0)} MB`}`,
);

const map = {};
let copied = 0, downloaded = 0, skipped = 0, failed = 0, bytesWritten = 0, budgetStopped = 0;
const failures = [];

/* Copy the photo the scrape already saved. Returns false when there is nothing
   usable on disk, so the caller can still try a remote URL. */
function copyLocal(rawKey, key) {
  const rel = sources[rawKey];
  if (!rel) return false;
  const from = path.join(RESULTS_DIR, rel);
  try {
    const buf = fs.readFileSync(from);
    if (buf.length < MIN_BYTES) throw new Error(`file too small (${buf.length}b)`);
    const ext = extOf(from);
    fs.writeFileSync(path.join(PUBLIC_DIR, `${key}.${ext}`), buf);
    dropOtherExts(key, ext);
    map[rawKey] = `/listings/${key}.${ext}`;
    bytesWritten += buf.length;
    copied++;
    return true;
  } catch (e) {
    console.log(`  ! local photo unusable (${rel}) — ${e.message || e}`);
    return false;
  }
}

async function processOne(l) {
  const rawKey = keyFor(l);
  const key = sanitize(rawKey);

  if (bytesWritten >= MAX_BYTES) { budgetStopped++; return; }

  if (!FORCE) {
    const have = existingFileFor(key);
    if (have) {
      map[rawKey] = `/listings/${have}`;
      skipped++;
      return;
    }
  }

  if (copyLocal(rawKey, key)) return;

  if (!isRemote(l.thumbnail)) {
    failed++;
    failures.push({ slug: l.slug, title: l.title, error: 'no local photo and no remote URL' });
    return;
  }

  try {
    const { buf, ext } = await download(l.thumbnail);
    fs.writeFileSync(path.join(PUBLIC_DIR, `${key}.${ext}`), buf);
    dropOtherExts(key, ext);
    map[rawKey] = `/listings/${key}.${ext}`;
    bytesWritten += buf.length;
    downloaded++;
    console.log(`  ✓ ${l.title}  (${(buf.length / 1024).toFixed(0)} KB)`);
  } catch (e) {
    failed++;
    failures.push({ slug: l.slug, title: l.title, error: String(e.message || e) });
    console.log(`  ✗ ${l.title}  —  ${e.message || e}`);
  }
}

let cursor = 0;
async function worker() {
  while (cursor < targets.length) await processOne(targets[cursor++]);
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, targets.length) || 1 }, worker));

/* Merge with any prior map so ids we didn't touch this run keep their paths. */
let prev = {};
if (fs.existsSync(MAP_FILE)) {
  try { prev = JSON.parse(fs.readFileSync(MAP_FILE, 'utf8')); } catch { /* rebuild */ }
}
const merged = { ...prev, ...map };
fs.writeFileSync(MAP_FILE, JSON.stringify(merged, null, 2));

/* Rewrite listings.json in place so the site serves local images immediately,
   without waiting for the next "npm run data". generate-data.mjs also reads the
   map, so a later regeneration produces the same result. */
let rewritten = 0;
for (const l of listings) {
  const local = merged[keyFor(l)];
  if (local && l.thumbnail !== local) { l.thumbnail = local; rewritten++; }
}
fs.writeFileSync(LISTINGS_FILE, JSON.stringify(listings));

console.log('');
console.log('Done.');
console.log(`  copied from scrape ................. ${copied}`);
console.log(`  downloaded ......................... ${downloaded}`);
console.log(`  skipped (already on disk) .......... ${skipped}`);
console.log(`  failed (left without an image) ..... ${failed}`);
console.log(`  written this run ................... ${(bytesWritten / 1048576).toFixed(0)} MB`);
if (budgetStopped) console.log(`  skipped (over --max-mb budget) ..... ${budgetStopped}`);
console.log(`  listings.json thumbnails localised . ${rewritten}`);
console.log(`  image map ......................... ${path.relative(ROOT, MAP_FILE)}  (${Object.keys(merged).length} entries)`);
if (failures.length) {
  console.log('');
  console.log('  failures:');
  failures.slice(0, 40).forEach((f) => console.log(`    ${f.slug}  —  ${f.error}`));
}
