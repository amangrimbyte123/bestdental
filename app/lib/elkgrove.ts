import fs from 'fs';
import path from 'path';
import type { Listing } from './database';
import { getListingsByCityId } from './database';
import { adj, typeList, hoursOf, opensSaturday, plural } from './directory';

export const EG_CITY = 'elk-grove-ca';
export const EG_NAME = 'Elk Grove';
export const EG_ZIPS = ['95758'];            // sample: biggest Elk Grove zip only
export const MIN_REVIEWS = 20;               // minimum Google reviews to be ranked in a "Top N"
/** One-line switch: false = new category / zip / pagination pages are `noindex, follow` and left out of sitemap.xml.
 *  Flip to true once those pages have unique clinic descriptions / intros. (Dec 2026) */
export const INDEX_CATEGORY_PAGES = false;
export const PAGE_SIZE = 25;                 // hub pagination of the non-top-10 listings

type Tags = Record<string, string[]>;
interface SiteTag { tags: Tags; status: string }
let _tags: Record<string, SiteTag> | null = null;
function siteTags(): Record<string, SiteTag> {
  if (!_tags) {
    try { _tags = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'site_tags.json'), 'utf-8')); } catch { _tags = {}; }
  }
  return _tags!;
}

/**
 * STRICTER INCLUSION RULE (owner, 13 Nov 2026).
 * A practice is in a procedure or insurance category only if EITHER
 *   (a) its Google Business category matches (Google categories are chosen by the practice), OR
 *   (b) the website-read tag has evidence AND at least one evidence URL is a services / insurance
 *       type page (path contains service, treatment, insurance, financing, patient info, ...).
 * A tag found only on a home page, location page, blog, team or review page is a LOOSE mention
 * and is NOT enough on its own. Insurance categories have no Google-category route, so they need (b)
 * with an insurance-type page (insurance, financ, payment, billing, patient resources, new patients, plans).
 */
const NEG = /(blog|news|about|team|doctor|meet|review|testimonial|gallery|location|contact|career|giveaway|smile-gallery)/;
const SERVICE_PATH = /(service|treatment|procedure|insurance|financ|payment|billing|patient|offer|special|plans|cosmetic|general|restorative|implant|emergency|pediatric|children|kids|orthodont|whiten|veneer|crown|denture|root-canal|extraction|wisdom|sedation|invisalign|braces|periodont|oral-surg|sleep|tmj|bonding)/;
const INSURANCE_PATH = /(insurance|financ|payment|billing|patient-resources|patient-info|new-patient|plans|dental-benefits|accepted)/;

function pathOf(u: string): string | null {
  try { return new URL(u).pathname.toLowerCase(); } catch { return null; }
}
export function isServicePage(u: string): boolean {
  const p = pathOf(u);
  return !!p && p !== '/' && !NEG.test(p) && SERVICE_PATH.test(p);
}
export function isInsurancePage(u: string): boolean {
  const p = pathOf(u);
  return !!p && p !== '/' && !NEG.test(p.replace(/new-patient/g, '')) && INSURANCE_PATH.test(p);
}
/** Strict tag match (owner plan, 13 Nov): the evidence URL path must name the category itself.
 *  A bare services index (/services, /our-services, /dental-services) is also accepted, because the tag was
 *  read from that page text, so the page text mentions the category. */
const BARE_SERVICES = /^\/(?:[a-z-]*services?)\/?$/;
export function pathMatchesCategory(u: string, re?: RegExp): boolean {
  if (!re) return true;
  const p = pathOf(u);
  return !!p && (re.test(p) || BARE_SERVICES.test(p));
}
/** Strict evidence URLs for one tag on one practice (empty = does not qualify via website). */
export function strictEvidence(l: Listing, tag: string, insurance = false, pathRe?: RegExp): string[] {
  const ev = siteTags()[l.placeId || '']?.tags?.[tag] || [];
  return ev.filter((u) => (insurance ? isInsurancePage(u) : isServicePage(u) && pathMatchesCategory(u, pathRe)));
}
export function looseEvidence(l: Listing, tag: string): string[] {
  return siteTags()[l.placeId || '']?.tags?.[tag] || [];
}
export function siteTagsFor(l: Listing): Tags { return siteTags()[l.placeId || '']?.tags || {}; }

export interface Category {
  slug: string;
  /** plural noun for H1 / body: "cosmetic dentists" */
  noun: string;
  /** what the practice offers, for 'Also offering ...' */
  offer: string;
  /** short label used in links / tags */
  label: string;
  insurance?: boolean;
  google: string[];            // Google categories that qualify directly
  tags: string[];              // website-read tags that qualify with strict evidence
  pathRe?: RegExp;             // evidence URL path must match this (non-insurance categories)
  blurb: string;               // what the category means, one sentence
}
export const CATEGORIES: Category[] = [
  { slug: 'cosmetic-dentists', offer: 'cosmetic dentistry', noun: 'cosmetic dentists', label: 'Cosmetic dentist', google: ['Cosmetic dentist'], tags: ['veneers', 'bonding'], pathRe: /(cosmetic|veneer|whiten|smile|bleach)/, blurb: 'Cosmetic dentistry covers treatments such as veneers, bonding and whitening that change how teeth look.' },
  { slug: 'pediatric-dentists', offer: 'pediatric dentistry', noun: 'pediatric dentists', label: 'Pediatric dentist', google: ['Pediatric dentist'], tags: ['toddler_first_visit'], pathRe: /(pediatric|child|kid)/, blurb: 'Pediatric dentists treat babies, children and teenagers.' },
  { slug: 'emergency-dentists', offer: 'emergency dental care', noun: 'emergency dentists', label: 'Emergency dentist', google: ['Emergency dental service'], tags: ['emergency'], pathRe: /(emergency|urgent|same-day|walk-in)/, blurb: 'Emergency dentists see urgent problems such as severe toothache, broken teeth and swelling.' },
  { slug: 'delta-dental', offer: 'Delta Dental', noun: 'dentists that list Delta Dental', label: 'Delta Dental', insurance: true, google: [], tags: ['ins_delta'], blurb: 'These practices mention Delta Dental on their own website. Plans and networks change, so confirm with the office.' },
];
export const catBySlug = (s: string) => CATEGORIES.find((c) => c.slug === s);

export interface Member { l: Listing; via: 'google' | 'website'; evidence: string[] }

export function membership(l: Listing, c: Category): Member | null {
  if (!c.insurance && typeList(l).some((t) => c.google.includes(t))) return { l, via: 'google', evidence: [] };
  for (const t of c.tags) {
    const ev = strictEvidence(l, t, !!c.insurance, c.pathRe);
    if (ev.length) return { l, via: 'website', evidence: ev };
  }
  return null;
}

export const rankSort = (a: Listing, b: Listing) => adj(b) - adj(a) || (b.ratingCount || 0) - (a.ratingCount || 0) || a.title.localeCompare(b.title);

export async function egListings(): Promise<Listing[]> {
  return (await getListingsByCityId(EG_CITY, 100000)).slice().sort(rankSort);
}
export const eligible = (l: Listing) => (l.ratingCount || 0) >= MIN_REVIEWS && !!l.rating;
export const topCount = (n: number) => (n >= 10 ? 10 : n >= 5 ? 5 : n >= 3 ? 3 : 0);

export interface CategoryData { cat: Category; members: Member[]; top: Member[]; rest: Member[]; N: number }
export async function categoryData(slug: string): Promise<CategoryData | null> {
  const cat = catBySlug(slug);
  if (!cat) return null;
  const all = await egListings();
  const members = all.map((l) => membership(l, cat)).filter((m): m is Member => !!m);
  const elig = members.filter((m) => eligible(m.l));
  const N = topCount(elig.length);
  const top = elig.slice(0, N);
  const topSlugs = new Set(top.map((m) => m.l.slug));
  return { cat, members, top, rest: members.filter((m) => !topSlugs.has(m.l.slug)), N };
}
/** Category pages that exist (>= 3 eligible practices), with counts. */
export async function existingCategories(): Promise<{ cat: Category; count: number }[]> {
  const out = [];
  for (const cat of CATEGORIES) {
    const d = await categoryData(cat.slug);
    if (d && d.N > 0) out.push({ cat, count: d.members.length });
  }
  return out;
}
export async function zipData(zip: string) {
  const all = (await egListings()).filter((l) => l.zip === zip);
  const elig = all.filter(eligible);
  const N = topCount(elig.length);
  return { all, top: elig.slice(0, N), N, rest: all.filter((l) => !elig.slice(0, N).includes(l)) };
}
export async function existingZips(): Promise<{ zip: string; count: number }[]> {
  const out = [];
  for (const zip of EG_ZIPS) { const d = await zipData(zip); if (d.N > 0) out.push({ zip, count: d.all.length }); }
  return out;
}

/* ---- facts used for the data-driven copy ---- */
export function facts(list: Listing[]) {
  const rated = list.filter((l) => l.rating);
  const avg = rated.length ? rated.reduce((s, l) => s + (l.rating || 0), 0) / rated.length : 0;
  const total = list.reduce((s, l) => s + (l.ratingCount || 0), 0);
  const most = list.slice().sort((a, b) => (b.ratingCount || 0) - (a.ratingCount || 0))[0];
  const sat = list.filter(opensSaturday);
  const sun = list.filter((l) => hoursOf(l)?.some(([d, t]) => d === 'Sunday' && !/^closed$/i.test(t.trim())));
  const h24 = list.filter((l) => hoursOf(l)?.some(([, t]) => /24 hours/i.test(t)));
  const hasHours = list.filter((l) => hoursOf(l)).length;
  return { n: list.length, avg, total, most, sat, sun, h24, hasHours };
}
export const fmt = (n: number) => n.toLocaleString('en-US');

/** Pretty names for the clinic page "Services & specialties" block. */
export const TAG_LABELS: Record<string, string> = {
  online_booking: 'Online booking', crowns: 'Crowns', implants: 'Dental implants', emergency: 'Emergency care', fillings: 'Fillings',
  kids: 'Children’s dentistry', extractions: 'Extractions', dentures: 'Dentures', financing: 'Financing', clear_aligners: 'Clear aligners',
  root_canal: 'Root canal', veneers: 'Veneers', whitening: 'Teeth whitening', bridges: 'Bridges', toddler_first_visit: 'Toddler first visit',
  anxiety_sedation: 'Sedation for anxious patients', ins_medical: 'Medi-Cal', gum_disease: 'Gum disease care', braces: 'Braces',
  wisdom: 'Wisdom teeth', all_on_4: 'All-on-4', new_patient_offer: 'New patient offer', teens: 'Teen care', tmj: 'TMJ care',
  ins_ppo_any: 'PPO plans', deep_cleaning: 'Deep cleaning', sleep_apnea: 'Sleep apnea', same_day_appt: 'Same-day appointments',
  no_insurance: 'Options without insurance', telehealth: 'Telehealth', same_day_crown: 'Same-day crowns', ins_delta: 'Delta Dental',
  bonding: 'Bonding', ins_cigna: 'Cigna', special_needs: 'Special needs care', membership_plan: 'In-house membership plan',
  ins_aetna: 'Aetna', lang_spanish: 'Spanish spoken', ins_metlife: 'MetLife', ins_guardian: 'Guardian', ins_uhc: 'UnitedHealthcare',
  walk_in: 'Walk-ins', lang_punjabi: 'Punjabi spoken', lang_hindi: 'Hindi spoken', ins_anthem: 'Anthem Blue Cross', ins_bluesheild: 'Blue Shield',
  ins_humana: 'Humana', adult_ortho: 'Adult orthodontics', lang_vietnamese: 'Vietnamese spoken', lang_tagalog: 'Tagalog spoken',
  ins_medicare: 'Medicare', lang_arabic: 'Arabic spoken', pregnant: 'Pregnancy care', seniors: 'Senior care',
};
/** Tag -> category page it can link to (only where the page exists). */
export const TAG_TO_CAT: Record<string, string> = { veneers: 'cosmetic-dentists', bonding: 'cosmetic-dentists', toddler_first_visit: 'pediatric-dentists', emergency: 'emergency-dentists', ins_delta: 'delta-dental' };
export const GOOGLE_TO_CAT: Record<string, string> = { 'Cosmetic dentist': 'cosmetic-dentists', 'Pediatric dentist': 'pediatric-dentists', 'Emergency dental service': 'emergency-dentists' };
export { plural };

/** Number of hub pages (page 1 = top 10 + first slice of the rest). */
export async function hubPageCount(): Promise<number> {
  const all = await egListings();
  const topIds = new Set(all.filter(eligible).slice(0, 10).map((l) => l.slug));
  return Math.max(1, Math.ceil(all.filter((l) => !topIds.has(l.slug)).length / PAGE_SIZE));
}
