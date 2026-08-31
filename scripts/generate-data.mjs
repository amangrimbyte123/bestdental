/**
 * generate-data.mjs — Best Dental data pipeline
 *
 * Reads the raw Google-Maps scrape under  bestdental/data/results/<keyword>/<business>.json
 * and produces clean, deduped, California-only JSON under  bestdental/data/generated/
 * (scope is controlled by SCOPE_STATE_CODES below) :
 *
 *   listings.json  — every unique dental business (deduped by Google placeId)
 *   cities.json    — one row per city+state that has >=1 listing
 *   states.json    — one row per US state/territory that has >=1 listing
 *   keywords.json  — one row per scrape folder that keeps >=1 dental listing
 *   stats.json     — headline counts for the homepage
 *   site.json      — hand-authored site config (only created if missing; never overwritten)
 *
 * No dependencies. Run with:  npm run data
 * Deterministic (stable sort, no Date.now) so re-runs produce clean diffs.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RESULTS_DIR = path.join(ROOT, 'data', 'results');
const OUT_DIR = path.join(ROOT, 'data', 'generated');
const CSV_FILES = [
  path.join(ROOT, 'data', 'Dental Directory - Invisalign Keywords .csv'),
  path.join(ROOT, 'data', 'Dental Directory - Crowns Based.csv'),
];

/* pipeline run date — build/commit time, passed in via env for reproducible sitemaps */
const RUN_DATE = (process.env.DATA_RUN_DATE || '2026-08-29').slice(0, 10);

/* Directory scope. This is a California-only directory: any listing whose parsed
   address is outside CA is dropped, and cities/states/keywords roll up from what
   remains. Set to null (or add more codes) to widen coverage. */
const SCOPE_STATE_CODES = new Set(['CA']);

/* Brand name — kept here so the generated copy stays in sync with site.json. */
const BRAND = 'Best Dental';

/* `--if-missing` (used by predev/prebuild): do nothing if generated data is already present */
if (process.argv.includes('--if-missing') && fs.existsSync(path.join(OUT_DIR, 'listings.json'))) {
  console.log('data/generated/listings.json already present — skipping generation.');
  process.exit(0);
}

/* ------------------------------------------------------------------ helpers */

const US_STATES = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa',
  KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
  MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri',
  MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey',
  NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio',
  OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina',
  SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont',
  VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
  DC: 'District of Columbia', PR: 'Puerto Rico', VI: 'U.S. Virgin Islands', GU: 'Guam',
};

/* dental business `type` values we keep. anything else (Department store, Grocery
   store, Hotel, Veterinarian, ...) is scrape noise from "near me" queries. */
const DENTAL_TYPES = new Set([
  'Dentist', 'Dental clinic', 'Orthodontist', 'Cosmetic dentist', 'Pediatric dentist',
  'Endodontist', 'Prosthodontist', 'Periodontist', 'Oral surgeon',
  'Dental implants periodontist', 'Dental implants provider', 'Dental implant clinic',
  'Emergency dental service', 'Denture care center', 'Dental laboratory',
  'Teeth whitening service', 'Dental hygienist', 'Dental radiology',
  'Oral and maxillofacial surgeon',
]);
const DENTAL_HINT = /\b(dental|dentist|orthodont|endodont|periodont|prosthodont|denture|invisalign|oral surgeon)\b/i;

function slugify(s) {
  return String(s || '')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

const RESERVED_SLUGS = new Set([
  '', 'about', 'contact', 'cities', 'states', 'dentist', 'treatments', 'privacy', 'terms',
  'cookies', 'api', 'sitemap', 'sitemap.xml', 'robots', 'robots.txt', '_next', 'favicon.ico',
  'manifest.webmanifest', 'opengraph-image', 'search',
]);

function shortHash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36).slice(0, 5);
}

function titleCase(s) {
  return String(s || '')
    .split(/\s+/)
    .map((w) => (w.length <= 2 && /^(of|in|to|by|me|ca)$/i.test(w) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')
    .replace(/^./, (c) => c.toUpperCase());
}

/* very small CSV reader (handles simple quoted fields) */
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQ = false;
      else field += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      if (field !== '' || row.length) { row.push(field); rows.push(row); row = []; field = ''; }
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const header = rows.shift().map((h) => h.trim());
  return rows.map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));
}

/* mirror of the scraper's sanitize(), so folder names join back to CSV Keyword values */
function sanitizeKeyword(name) {
  return String(name || '').replace(/[\\/*?:"<>|]/g, '').replace(/\s+/g, ' ').trim().replace(/^[. ]+|[. ]+$/g, '').slice(0, 150);
}

/* ------------------------------------------------------------------ CSV metadata */

const keywordMeta = new Map(); // sanitized keyword -> { city, topic, intent, priority }
const knownCities = new Set();
for (const file of CSV_FILES) {
  if (!fs.existsSync(file)) { console.warn(`  ! CSV not found: ${path.basename(file)}`); continue; }
  for (const r of parseCsv(fs.readFileSync(file, 'utf8'))) {
    const kw = sanitizeKeyword(r.Keyword);
    if (!kw) continue;
    const city = (r.City || '').trim();
    if (city && !/^\(any\)$/i.test(city) && !/^california$/i.test(city)) knownCities.add(city);
    keywordMeta.set(kw.toLowerCase(), {
      city: city && !/^\(any\)$/i.test(city) ? city : null,
      topic: r.Topic || r.Cluster || null,
      intent: r.Intent || null,
      priority: r.Priority || null,
    });
  }
}
const knownCitiesByLen = [...knownCities].sort((a, b) => b.length - a.length);

function guessTargetCity(folderName) {
  const meta = keywordMeta.get(folderName.toLowerCase());
  if (meta && meta.city) return meta.city;
  for (const c of knownCitiesByLen) {
    if (folderName.toLowerCase().endsWith(' ' + c.toLowerCase()) || folderName.toLowerCase() === c.toLowerCase()) return c;
  }
  return null;
}

function inferTopic(kw) {
  const s = kw.toLowerCase();
  if (/\bcerec\b/.test(s)) return 'CEREC Crowns';
  if (/emergency/.test(s)) return 'Emergency Dentistry';
  if (/\bimplant/.test(s)) return 'Dental Implants';
  if (/veneer/.test(s)) return 'Veneers';
  if (/whiten/.test(s)) return 'Teeth Whitening';
  if (/denture/.test(s)) return 'Dentures';
  if (/clear aligner|aligner/.test(s)) return 'Clear Aligners';
  if (/invisalign/.test(s)) return 'Invisalign';
  if (/crown/.test(s)) return 'Same-Day Crowns';
  if (/braces|orthodont/.test(s)) return 'Orthodontics';
  return 'General Dentistry';
}

/* ------------------------------------------------------------------ address parsing */

function parseAddress(address) {
  if (!address) return null;
  let s = String(address).trim().replace(/,?\s*(USA|United States)\.?\s*$/i, '').trim();
  const tail = s.match(/\b([A-Z]{2})\s+(\d{5})(?:-?\d{4})?\s*$/);
  if (!tail) {
    // Puerto Rico / territory form: "..., City, 00911, Puerto Rico"
    const pr = s.match(/,\s*([A-Za-z .'\-]+?),\s*(\d{5})(?:-?\d{4})?,\s*(Puerto Rico|U\.?S\.? Virgin Islands|Guam)\s*$/i);
    if (pr) {
      const code = /virgin/i.test(pr[3]) ? 'VI' : /guam/i.test(pr[3]) ? 'GU' : 'PR';
      return { city: cleanCity(pr[1]), stateCode: code, zip: pr[2] };
    }
    return null;
  }
  const stateCode = tail[1];
  if (!US_STATES[stateCode]) return null;
  const before = s.slice(0, tail.index).replace(/[,\s]+$/, '');
  const parts = before.split(',').map((p) => p.trim()).filter(Boolean);
  const city = cleanCity(parts[parts.length - 1] || '');
  return { city, stateCode, zip: tail[2] };
}

function cleanCity(c) {
  const v = String(c || '').replace(/\s+/g, ' ').trim();
  // reject a "city" that is really a street/suite fragment
  if (!v || /\d/.test(v) || /\b(ste|suite|unit|apt|fl|floor|bldg|rd|st|ave|blvd|dr|hwy|ln|pkwy|ct|#)\b/i.test(v)) return '';
  return v;
}

/* ------------------------------------------------------------------ load scrape */

if (!fs.existsSync(RESULTS_DIR)) {
  console.error(`No scrape directory at ${RESULTS_DIR}. Nothing to do.`);
  process.exit(1);
}

const folders = fs.readdirSync(RESULTS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

/* kwSlug -> folder name (first wins on the rare collision) */
const slugToFolder = new Map();
for (const f of folders) {
  const s = keywordSlug(f);
  if (!slugToFolder.has(s)) slugToFolder.set(s, f);
}

console.log(`Scanning ${folders.length} keyword folders under data/results/ ...`);

const byPlace = new Map();       // placeId -> merged listing draft
const droppedTypes = new Map();  // non-dental type -> count
let totalFiles = 0, nonDental = 0, nonUS = 0, noAddr = 0, outOfScope = 0;

for (const folder of folders) {
  const dir = path.join(RESULTS_DIR, folder);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  const kwSlug = keywordSlug(folder);

  for (const file of files) {
    totalFiles++;
    let rec;
    try { rec = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')); }
    catch { continue; }

    const type = rec.type || (Array.isArray(rec.types) ? rec.types[0] : '') || '';
    const typesArr = Array.isArray(rec.types) ? rec.types : (rec.types ? [rec.types] : []);
    const isDental = DENTAL_TYPES.has(type)
      || typesArr.some((t) => DENTAL_TYPES.has(t))
      || DENTAL_HINT.test(type)
      || typesArr.some((t) => DENTAL_HINT.test(t));
    if (!isDental) {
      nonDental++;
      droppedTypes.set(type || '(none)', (droppedTypes.get(type || '(none)') || 0) + 1);
      continue;
    }

    const key = rec.placeId || rec.cid;
    if (!key) continue;

    const existing = byPlace.get(key);
    if (existing) {
      existing._keywordSlugs.add(kwSlug);
      // keep the record with the most reviews as canonical
      if ((rec.ratingCount || 0) > (existing._ratingCount || 0)) mergeCanonical(existing, rec);
      continue;
    }
    const draft = {
      _keywordSlugs: new Set([kwSlug]),
      _ratingCount: rec.ratingCount || 0,
      raw: rec,
    };
    byPlace.set(key, draft);
  }
}

function mergeCanonical(draft, rec) {
  draft.raw = rec;
  draft._ratingCount = rec.ratingCount || 0;
}

function keywordSlug(folder) {
  let s = slugify(folder);
  if (RESERVED_SLUGS.has(s)) s = `${s}-dentists`;
  return s;
}

/* ------------------------------------------------------------------ normalise listings */

const listings = [];
const usedSlugs = new Set();
const folderKept = new Map(); // kwSlug -> count

for (const [key, draft] of byPlace) {
  const r = draft.raw;
  const parsed = parseAddress(r.address);

  let city = parsed?.city || '';
  let stateCode = parsed?.stateCode || '';

  if (!stateCode) {
    // no usable US state -> try the keyword folder's target CA city as a last resort,
    // otherwise drop (Canada / Latin America / unparseable)
    nonUS++;
    continue;
  }
  if (SCOPE_STATE_CODES && !SCOPE_STATE_CODES.has(stateCode)) {
    // outside the directory's scope (California only) -> drop
    outOfScope++;
    continue;
  }
  if (!city) {
    const anyFolder = [...draft._keywordSlugs][0];
    const guess = guessTargetCityFromSlug(anyFolder);
    if (guess) city = guess;
  }
  if (!parsed) noAddr++;

  const stateName = US_STATES[stateCode];
  const stateSlug = slugify(stateName);
  const citySlug = city ? `${slugify(city)}-${stateCode.toLowerCase()}` : null;

  const titleBase = String(r.title || '').split(/\s+[/|]\s+/)[0].trim() || r.title || 'dentist';
  let slug = slugify(`${titleBase}${city ? '-' + city : ''}`).slice(0, 80).replace(/-+$/, '');
  if (!slug) slug = `dentist-${shortHash(key)}`;
  if (usedSlugs.has(slug)) slug = `${slug}-${shortHash(key)}`;
  usedSlugs.add(slug);

  const openingHours = r.openingHours && typeof r.openingHours === 'object'
    ? JSON.stringify(r.openingHours) : null;

  const rating = typeof r.rating === 'number' ? r.rating : null;
  const ratingCount = typeof r.ratingCount === 'number' ? r.ratingCount : null;

  const keywordSlugs = [...draft._keywordSlugs].sort();
  for (const ks of keywordSlugs) folderKept.set(ks, (folderKept.get(ks) || 0) + 1);

  listings.push({
    title: r.title,
    slug,
    address: r.address || null,
    city: city || null,
    citySlug,
    state: stateName,
    stateSlug,
    zip: parsed?.zip || null,
    website: r.website || null,
    phone: r.phoneNumber || null,
    thumbnail: r.thumbnailUrl || null,
    placeId: r.placeId || null,
    cid: r.cid || null,
    fid: r.fid || null,
    openingHours,
    bookingLinks: Array.isArray(r.bookingLinks) && r.bookingLinks.length ? JSON.stringify(r.bookingLinks) : null,
    latitude: typeof r.latitude === 'number' ? r.latitude : null,
    longitude: typeof r.longitude === 'number' ? r.longitude : null,
    rating,
    ratingCount,
    description: r.description || null,
    type: r.type || null,
    types: (Array.isArray(r.types) ? r.types : (r.types ? [r.types] : [])).join(', ') || (r.type || null),
    keywordSlugs,
    verified: Boolean(r.website && openingHours),
    featured: Boolean(rating && rating >= 4.9 && ratingCount && ratingCount >= 300),
    // legacy id fields so existing app call-sites keep working (ids ARE slugs)
    $id: slug,
    cityId: citySlug,
    stateId: stateSlug,
  });
}

function guessTargetCityFromSlug(kwSlug) {
  const folder = slugToFolder.get(kwSlug);
  return folder ? guessTargetCity(folder) : null;
}

listings.sort((a, b) => a.slug.localeCompare(b.slug));

/* ------------------------------------------------------------------ rollups */

const cityMap = new Map();
const stateMap = new Map();

for (const l of listings) {
  if (l.citySlug) {
    let c = cityMap.get(l.citySlug);
    if (!c) {
      c = { name: l.city, slug: l.citySlug, state: l.state, stateSlug: l.stateSlug, _lat: [], _lng: [], listingCount: 0 };
      cityMap.set(l.citySlug, c);
    }
    c.listingCount++;
    if (l.latitude != null) c._lat.push(l.latitude);
    if (l.longitude != null) c._lng.push(l.longitude);
  }
  let s = stateMap.get(l.stateSlug);
  if (!s) {
    s = { name: l.state, slug: l.stateSlug, _lat: [], _lng: [], _cities: new Set(), listingCount: 0 };
    stateMap.set(l.stateSlug, s);
  }
  s.listingCount++;
  if (l.citySlug) s._cities.add(l.citySlug);
  if (l.latitude != null) s._lat.push(l.latitude);
  if (l.longitude != null) s._lng.push(l.longitude);
}

const avg = (arr) => (arr.length ? Number((arr.reduce((x, y) => x + y, 0) / arr.length).toFixed(5)) : null);

const cities = [...cityMap.values()].map((c) => ({
  name: c.name,
  slug: c.slug,
  state: c.state,
  stateId: c.stateSlug,
  stateSlug: c.stateSlug,
  latitude: avg(c._lat),
  longitude: avg(c._lng),
  listingCount: c.listingCount,
  description: `${c.name}, ${c.state} has ${c.listingCount} dental ${c.listingCount === 1 ? 'practice' : 'practices'} listed on ${BRAND} — including general dentists, orthodontists and cosmetic dentists. Compare ratings, reviews, hours and services, then book directly.`,
  seoTitle: `Dentists in ${c.name}, ${c.state} — Reviews, Hours & Booking | ${BRAND}`,
  seoDescription: `Find and compare ${c.listingCount} trusted ${c.name}, ${c.state} dentists. Read patient reviews, check opening hours and services, and contact a practice near you.`,
  h1Title: `Dentists in ${c.name}, ${c.state}`,
  introText: `Browse ${c.listingCount} dental ${c.listingCount === 1 ? 'practice' : 'practices'} in ${c.name}. Filter by rating, verification and availability to find the right dentist for you.`,
  $id: c.slug,
})).sort((a, b) => a.slug.localeCompare(b.slug));

const states = [...stateMap.values()].map((s) => ({
  name: s.name,
  slug: s.slug,
  latitude: avg(s._lat),
  longitude: avg(s._lng),
  listingCount: s.listingCount,
  cityCount: s._cities.size,
  featured: s.slug === 'california',
  description: `${s.name} has ${s.listingCount} dental practices across ${s._cities.size} cities listed on ${BRAND}. From routine checkups to Invisalign, same-day crowns and emergency dental care, find a rated dentist near you.`,
  seoTitle: `Dentists in ${s.name} — Find a Dentist Near You | ${BRAND}`,
  seoDescription: `Compare ${s.listingCount} dentists across ${s.name}. Patient reviews, opening hours, services and direct contact for practices in ${s._cities.size} cities.`,
  h1Title: `Dentists in ${s.name}`,
  introText: `Explore ${s.listingCount} dental practices in ${s.name}. Choose a city to see local dentists, or search by treatment.`,
  $id: s.slug,
})).sort((a, b) => a.slug.localeCompare(b.slug));

/* keywords — one per folder that kept at least one dental listing */
const keywords = [];
const droppedFolders = [];
for (const folder of folders) {
  const slug = keywordSlug(folder);
  const count = folderKept.get(slug) || 0;
  if (count === 0) { droppedFolders.push(folder); continue; }
  const meta = keywordMeta.get(folder.toLowerCase()) || {};
  const targetCity = guessTargetCity(folder);
  const topic = inferTopic(folder);
  const name = titleCase(folder);
  keywords.push({
    slug,
    name,
    rawKeyword: folder,
    topic,
    targetCity: targetCity || null,
    intent: meta.intent || null,
    priority: meta.priority || null,
    listingCount: count,
    seoTitle: `${name} — ${count} Dentists Reviewed | ${BRAND}`,
    seoDescription: `Compare ${count} dentists for ${folder}. Patient reviews, ratings, opening hours and direct contact details.`,
    h1Title: name,
    introText: `We found ${count} dental ${count === 1 ? 'practice' : 'practices'} matching "${folder}". Compare ratings and reviews, check hours, and reach out directly.`,
    $id: slug,
  });
}
keywords.sort((a, b) => a.slug.localeCompare(b.slug));

/* ------------------------------------------------------------------ stats + write */

const ratings = listings.map((l) => l.rating).filter((x) => typeof x === 'number');
const stats = {
  listingCount: listings.length,
  stateCount: states.length,
  cityCount: cities.length,
  keywordCount: keywords.length,
  avgRating: ratings.length ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2)) : null,
  featuredState: 'California',
  generatedAt: RUN_DATE,
};

fs.mkdirSync(OUT_DIR, { recursive: true });
const write = (name, data) => fs.writeFileSync(path.join(OUT_DIR, name), JSON.stringify(data, null, name === 'listings.json' ? 0 : 2));
write('listings.json', listings);
write('cities.json', cities);
write('states.json', states);
write('keywords.json', keywords);
write('stats.json', stats);

const SITE_FILE = path.join(OUT_DIR, 'site.json');
if (!fs.existsSync(SITE_FILE)) {
  fs.writeFileSync(SITE_FILE, JSON.stringify({
    siteName: BRAND,
    tagline: 'Find a trusted dentist near you',
    domain: 'bestdental.example.com',
    logo: '',
    logoMark: '/logo-mark.png',
    logoAlt: BRAND,
    bannerImage: '/hero.jpg',
    bannerAlt: 'Bright, modern dental office reception area',
    aboutImage: '/about.jpg',
    favicon: '/favicon.ico',
    primaryColor: '#0E7C7B',
    secondaryColor: '#F4A259',
    supportEmail: 'hello@bestdental.example.com',
    contactPhone: '(000) 000-0000',
    metaTitle: `${BRAND} — Find a Trusted California Dentist Near You`,
    metaDescription: `${BRAND} helps you find and compare trusted dentists across California — Invisalign, same-day crowns, emergency dental care, implants and more. Reviews, hours and direct booking.`,
    metaKeywords: 'california dentist, dentist near me, invisalign, same day crowns, emergency dentist, dental implants, cosmetic dentist',
    ogTitle: `${BRAND} — Find a Trusted California Dentist Near You`,
    ogDescription: 'Compare dentists across California. Reviews, hours, services and direct contact.',
    ogImage: '/og.jpg',
    twitterTitle: BRAND,
    twitterDescription: 'Find and compare trusted California dentists near you.',
    twitterImage: '/og.jpg',
    defaultCity: 'San Diego',
    defaultState: 'California',
    defaultService: 'Same-Day Crowns',
    schemaOrgType: 'Dentist',
    businessName: BRAND,
    businessAddress: 'California, United States',
    footerText: `© ${RUN_DATE.slice(0, 4)} ${BRAND}. All rights reserved. Listings are aggregated from public sources; contact each practice to confirm details.`,
    isLive: true,
    generatedAt: RUN_DATE,
  }, null, 2));
  console.log('  + created data/generated/site.json (edit this to rebrand)');
}

/* ------------------------------------------------------------------ report */

console.log('');
console.log('Done.');
console.log(`  scanned files ......... ${totalFiles}`);
console.log(`  dropped non-dental .... ${nonDental}`);
console.log(`  dropped non-US ........ ${nonUS}`);
console.log(`  dropped out-of-scope .. ${outOfScope}  (scope: ${SCOPE_STATE_CODES ? [...SCOPE_STATE_CODES].join(',') : 'nationwide'})`);
console.log(`  unique listings ....... ${listings.length}`);
console.log(`  addresses unparsed .... ${noAddr}`);
console.log(`  listings w/o parsed city ${listings.filter((l) => !l.citySlug).length}`);
console.log(`  cities ................ ${cities.length}`);
console.log(`  states ................ ${states.length}`);
console.log(`  keyword pages ......... ${keywords.length}  (dropped ${droppedFolders.length} empty folders)`);
console.log(`  avg rating ............ ${stats.avgRating}`);
console.log('');
console.log('  top non-dental types dropped:');
[...droppedTypes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)
  .forEach(([t, n]) => console.log(`    ${String(n).padStart(6)}  ${t}`));
console.log('');
console.log('  top states by listing count:');
[...states].sort((a, b) => b.listingCount - a.listingCount).slice(0, 12)
  .forEach((s) => console.log(`    ${String(s.listingCount).padStart(6)}  ${s.name}`));
if (droppedFolders.length) {
  console.log('');
  console.log(`  empty keyword folders (first 20): ${droppedFolders.slice(0, 20).join(' | ')}`);
}
