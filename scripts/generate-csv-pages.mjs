/**
 * generate-csv-pages.mjs — service + city keyword pages from the California keyword plan
 *
 * Reads  bestdental/california_keyword_city_services.csv  ("keyword","city","services")
 * together with the listings/keywords already produced by generate-data.mjs, and writes
 *
 *   data/generated/csv-pages.json
 *     services  — one row per service in the CSV (served at /services/<slug>)
 *     keywords  — one keyword page per CSV row (served at /<slug>, same route as the
 *                 scrape keywords), with the listings that match its city + service
 *     existing  — CSV rows whose slug is already a scrape keyword page. Those pages are
 *                 left untouched; the row is kept only so service/city pages link to them.
 *
 * Existing slugs are never changed or overwritten. Run after generate-data.mjs:
 *   npm run csv-pages      (npm run data runs both)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CSV_FILE = path.join(ROOT, 'california_keyword_city_services.csv');
const OUT_DIR = path.join(ROOT, 'data', 'generated');
const OUT_FILE = path.join(OUT_DIR, 'csv-pages.json');

const BRAND = 'Best Dental';
const STATE_NAME = 'California';
const STATE_CODE = 'ca';

/* ------------------------------------------------------------------ helpers (mirrors generate-data.mjs) */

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
  '', 'about', 'contact', 'cities', 'states', 'dentist', 'treatments', 'services', 'privacy', 'terms',
  'cookies', 'api', 'sitemap', 'sitemap.xml', 'robots', 'robots.txt', '_next', 'favicon.ico',
  'manifest.webmanifest', 'opengraph-image', 'search',
]);

const TITLE_LOWER = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'if', 'in', 'nor', 'of',
  'off', 'on', 'or', 'per', 'so', 'the', 'to', 'up', 'via', 'vs', 'yet',
]);
const TITLE_FIXED = { cerec: 'CEREC', ca: 'CA', usa: 'USA', tmj: 'TMJ' };

function titleCase(s) {
  const words = String(s || '').trim().split(/\s+/).filter(Boolean);
  return words
    .map((w, i) => {
      const lower = w.toLowerCase();
      if (TITLE_FIXED[lower]) return TITLE_FIXED[lower];
      if (i !== 0 && i !== words.length - 1 && TITLE_LOWER.has(lower)) return lower;
      return w.replace(/[A-Za-z][a-z]*/g, (seg, idx) =>
        idx === 0 || w[idx - 1] === '-' || w[idx - 1] === '/'
          ? seg.charAt(0).toUpperCase() + seg.slice(1)
          : seg);
    })
    .join(' ')
    .replace(/^([a-z])/, (c) => c.toUpperCase());
}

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
  const header = rows.shift().map((h) => h.trim().toLowerCase());
  return rows.map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));
}

const readJson = (file) => JSON.parse(fs.readFileSync(path.join(OUT_DIR, file), 'utf8'));

/* ------------------------------------------------------------------ service definitions */

const IMPLANT_TYPES = ['Dental implants provider', 'Dental implants periodontist', 'Dental implant clinic', 'Oral surgeon', 'Oral and maxillofacial surgeon', 'Periodontist', 'Prosthodontist'];

/* How a listing qualifies for a service: one of its Google categories, or a match in
   its name / description. `topic` groups the pages on /treatments with the scrape's
   existing topics ("Emergency Dentist" pages join "Emergency Dentistry"). */
const SERVICE_DEFS = {
  'Dental Implants': {
    topic: 'Dental Implants', types: IMPLANT_TYPES, re: /implant/i,
    blurb: 'Replace missing teeth with permanent, natural-looking dental implants placed by experienced implant dentists, periodontists and oral surgeons.',
  },
  'All-on-4 Implants': {
    topic: 'All-on-4 Implants', types: IMPLANT_TYPES, re: /all[\s-]*on[\s-]*(4|four)|full[\s-]*arch|implant/i,
    blurb: 'Restore a full arch of teeth on as few as four implants — a fixed alternative to traditional dentures, often completed in a single day.',
  },
  'Cosmetic Dentistry': {
    topic: 'Cosmetic Dentistry', types: ['Cosmetic dentist', 'Teeth whitening service'], re: /cosmetic|aesthetic|esthetic/i,
    blurb: 'Improve the look of your smile with whitening, bonding, veneers and other cosmetic treatments from dentists who focus on aesthetics.',
  },
  Veneers: {
    topic: 'Veneers', types: ['Cosmetic dentist'], re: /veneer|cosmetic/i,
    blurb: 'Porcelain and composite veneers cover chips, stains and gaps with thin custom shells for a brighter, more even smile.',
  },
  Invisalign: {
    topic: 'Invisalign', types: ['Orthodontist'], re: /invisalign|aligner|orthodont/i, keywordRe: /invisalign|aligner/,
    blurb: 'Straighten teeth discreetly with Invisalign clear aligners from certified dentists and orthodontists.',
  },
  'Emergency Dentist': {
    topic: 'Emergency Dentistry', types: ['Emergency dental service'], re: /emergenc|24\s*h(ou)?rs?/i, keywordRe: /emergency/,
    blurb: 'Get urgent care for toothaches, broken teeth, lost fillings and dental injuries — including same-day and after-hours appointments.',
  },
  Dentures: {
    topic: 'Dentures', types: ['Denture care center', 'Prosthodontist'], re: /denture/i,
    blurb: 'Full, partial and implant-supported dentures fitted by denture clinics and prosthodontists.',
  },
  'Smile Makeover': {
    topic: 'Smile Makeover', types: ['Cosmetic dentist', 'Teeth whitening service'], re: /smile makeover|cosmetic|veneer/i,
    blurb: 'Combine whitening, veneers, crowns and orthodontics into one custom plan that transforms your whole smile.',
  },
};

function matchesService(l, def) {
  const types = String(l.types || l.type || '').split(/,\s*/);
  if (types.some((t) => def.types.includes(t))) return true;
  if (def.re.test(`${l.title} ${l.description || ''}`)) return true;
  return Boolean(def.keywordRe && (l.keywordSlugs || []).some((k) => def.keywordRe.test(k)));
}

const hours = (l) => {
  try { return l.openingHours ? JSON.parse(l.openingHours) : null; } catch { return null; }
};
const openOn = (l, day) => {
  const h = hours(l);
  return Boolean(h && h[day] && !/closed/i.test(h[day]));
};
const open24 = (l) => {
  const h = hours(l);
  return Boolean(h && Object.values(h).some((v) => /24 hours/i.test(String(v))));
};

/* Keyword modifiers the listing data can actually answer. Anything else (walk-in,
   Medi-Cal, insurance, payment plans, Spanish-speaking, new patients) is not in the
   scrape, so those pages list every dentist in the city and tell patients to confirm. */
const MODIFIERS = [
  { re: /open on saturday/i, filter: (l) => openOn(l, 'Saturday'), note: 'with Saturday hours' },
  { re: /open on sunday/i, filter: (l) => openOn(l, 'Sunday'), note: 'with Sunday hours' },
  { re: /24 hour/i, filter: (l) => open24(l) || matchesService(l, SERVICE_DEFS['Emergency Dentist']), note: 'offering 24-hour or emergency care' },
  { re: /open now/i, filter: (l) => Boolean(hours(l)), note: 'with published opening hours' },
  { re: /\b(best|top rated|top)\b/i, filter: (l) => (l.rating || 0) >= 4.5, note: 'rated 4.5 stars or higher' },
  { re: /emergency/i, filter: (l) => matchesService(l, SERVICE_DEFS['Emergency Dentist']), note: 'offering emergency care' },
  { re: /cosmetic/i, filter: (l) => matchesService(l, SERVICE_DEFS['Cosmetic Dentistry']), note: 'offering cosmetic dentistry' },
];
const UNVERIFIABLE = [
  [/medi-cal|denti-cal/i, 'Medi-Cal / Denti-Cal acceptance'],
  [/no insurance/i, 'self-pay pricing'],
  [/insurance/i, 'your insurance plan'],
  [/payment plan/i, 'payment plan options'],
  [/walk in/i, 'walk-in availability'],
  [/spanish/i, 'Spanish-speaking staff'],
  [/new patients/i, 'that they are accepting new patients'],
  [/affordable/i, 'pricing'],
];

const byRating = (a, b) =>
  (b.rating || 0) - (a.rating || 0) || (b.ratingCount || 0) - (a.ratingCount || 0) || a.slug.localeCompare(b.slug);

/* ------------------------------------------------------------------ load */

if (!fs.existsSync(CSV_FILE)) {
  console.warn(`  ! ${path.basename(CSV_FILE)} not found — skipping CSV pages.`);
  process.exit(0);
}
const listings = readJson('listings.json');
const scrapeKeywords = readJson('keywords.json');
const cities = readJson('cities.json');
const existingSlugs = new Set(scrapeKeywords.map((k) => k.slug));
const citySlugs = new Set(cities.map((c) => c.slug));

const rows = parseCsv(fs.readFileSync(CSV_FILE, 'utf8')).filter((r) => r.keyword);

/* ------------------------------------------------------------------ keyword pages */

const keywords = [];
const existing = [];
const seen = new Set();
const missingCities = new Set();

for (const r of rows) {
  const raw = r.keyword.replace(/\s+/g, ' ').trim();
  let slug = slugify(raw);
  if (RESERVED_SLUGS.has(slug)) slug = `${slug}-dentists`;
  if (seen.has(slug)) continue;
  seen.add(slug);

  const statewide = /^california$/i.test(r.city);
  const cityName = statewide ? null : r.city;
  const citySlug = cityName ? `${slugify(cityName)}-${STATE_CODE}` : null;
  if (citySlug && !citySlugs.has(citySlug)) missingCities.add(cityName);
  const serviceName = r.services && r.services !== '-' ? r.services : null;
  const def = serviceName ? SERVICE_DEFS[serviceName] : null;
  if (serviceName && !def) console.warn(`  ! unknown service "${serviceName}" — treated as general`);
  const service = def ? slugify(serviceName) : null;

  if (existingSlugs.has(slug)) {
    existing.push({ slug, name: titleCase(raw), service, citySlug, targetCity: cityName });
    continue;
  }

  let pool = listings.filter((l) => (citySlug ? l.citySlug === citySlug : true));
  const notes = [];
  if (def) {
    pool = pool.filter((l) => matchesService(l, def));
  } else {
    for (const m of MODIFIERS) {
      if (m.re.test(raw)) { pool = pool.filter(m.filter); notes.push(m.note); break; }
    }
  }
  pool.sort(byRating);
  const confirm = UNVERIFIABLE.find(([re]) => re.test(raw))?.[1] || null;
  const isCost = /\bcost\b|how much/i.test(raw);

  const count = pool.length;
  const place = cityName ? `${cityName}, ${STATE_NAME}` : STATE_NAME;
  const name = titleCase(raw);
  const practices = count === 1 ? 'practice' : 'practices';
  const what = def ? `offering ${serviceName.toLowerCase()}` : notes[0] || '';

  let intro = count
    ? `Compare ${count} dental ${practices} in ${place}${what ? ` ${what}` : ''}. Check ratings, reviews and opening hours, then contact the practice directly.`
    : `We're adding dental practices${what ? ` ${what}` : ''} in ${place}. Explore related services and nearby searches below while our coverage grows.`;
  if (isCost && count) intro += ` Prices depend on your treatment plan — ask each practice for a quote.`;
  if (confirm && count) intro += ` Call ahead to confirm ${confirm}.`;

  keywords.push({
    slug,
    name,
    rawKeyword: raw,
    topic: def ? def.topic : 'General Dentistry',
    targetCity: cityName,
    intent: isCost ? 'Cost' : null,
    priority: null,
    listingCount: count,
    seoTitle: count ? `${name} — ${count} Dentists Compared | ${BRAND}` : `${name} — Dentist Directory | ${BRAND}`,
    seoDescription: count
      ? `Find ${count} dentists for ${raw}. Compare patient reviews, ratings, opening hours and contact details on ${BRAND}.`
      : `${BRAND} is expanding its listings for "${raw}". Browse related services and ${STATE_NAME} cities in the meantime.`,
    h1Title: name,
    introText: intro,
    service,
    serviceName: def ? serviceName : null,
    citySlug,
    listingSlugs: pool.map((l) => l.slug),
    $id: slug,
  });
}

/* ------------------------------------------------------------------ service pages */

const services = Object.entries(SERVICE_DEFS)
  .filter(([name]) => rows.some((r) => r.services === name))
  .map(([name, def]) => {
    const slug = slugify(name);
    const matched = listings.filter((l) => matchesService(l, def)).sort(byRating);
    const n = matched.length;
    return {
      name,
      slug,
      topic: def.topic,
      description: def.blurb,
      listingCount: n,
      cityCount: new Set(matched.map((l) => l.citySlug).filter(Boolean)).size,
      seoTitle: `${name} in ${STATE_NAME} — Compare Dentists | ${BRAND}`,
      seoDescription: n
        ? `Compare ${n} ${STATE_NAME} dentists offering ${name.toLowerCase()}. Reviews, ratings, hours and city-by-city ${name.toLowerCase()} pages.`
        : `Find ${name.toLowerCase()} dentists across ${STATE_NAME}. Browse city pages for ${name.toLowerCase()} while ${BRAND} expands its listings.`,
      h1Title: `${name} in ${STATE_NAME}`,
      introText: n
        ? `${def.blurb} Compare ${n} ${n === 1 ? 'practice' : 'practices'} across ${STATE_NAME}, or pick a city below.`
        : `${def.blurb} Pick a city below to see local ${name.toLowerCase()} searches.`,
      listingSlugs: matched.map((l) => l.slug),
      $id: slug,
    };
  });

fs.writeFileSync(OUT_FILE, JSON.stringify({ services, keywords, existing }, null, 2));

console.log('CSV pages generated.');
console.log(`  csv rows .............. ${rows.length}`);
console.log(`  services .............. ${services.length}  (${services.map((s) => `${s.name} ${s.listingCount}`).join(', ')})`);
console.log(`  new keyword pages ..... ${keywords.length}  (${keywords.filter((k) => k.listingCount > 0).length} with listings)`);
console.log(`  already existed ....... ${existing.length}  (kept as-is: ${existing.map((e) => e.slug).join(', ')})`);
if (missingCities.size) console.log(`  ! cities without a city page: ${[...missingCities].join(', ')}`);
