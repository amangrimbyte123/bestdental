/**
 * Client-side site search for the homepage suggest box.
 *
 * There is no search backend, so the whole directory ships as one static file
 * (/search-index.json, built by getSearchIndex in lib/database.ts). It is
 * fetched once, lazily — on first focus or keystroke — then every query is
 * scored in memory, which keeps suggestions instant and offline-cheap.
 */

export type SearchKind = 's' | 'c' | 'd';

export interface SearchEntry {
  kind: SearchKind;
  /** what the user reads and matches against */
  label: string;
  /** secondary line: topic for services, state for cities, city for dentists */
  sub: string;
  href: string;
  /** listing count for services/cities, star rating for dentists */
  count: number;
}

type Row = [SearchKind, string, string, string, number];

export const KIND_LABEL: Record<SearchKind, string> = {
  s: 'Services & treatments',
  c: 'Cities',
  d: 'Dentists',
};

/** Services first, then cities, then individual practices. */
const KIND_ORDER: SearchKind[] = ['s', 'c', 'd'];
const KIND_BONUS: Record<SearchKind, number> = { s: 30, c: 20, d: 0 };

export interface Indexed extends SearchEntry {
  hayLabel: string;
  haySub: string;
}

let indexPromise: Promise<Indexed[]> | null = null;

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Loads (and caches) the index. Safe to call on every keystroke. */
export function loadSearchIndex(): Promise<Indexed[]> {
  if (!indexPromise) {
    indexPromise = fetch('/search-index.json')
      .then((res) => {
        if (!res.ok) throw new Error(`search index ${res.status}`);
        return res.json() as Promise<Row[]>;
      })
      .then((rows) =>
        rows.map(([kind, label, sub, href, count]) => ({
          kind,
          label,
          sub,
          href,
          count,
          hayLabel: normalize(label),
          haySub: normalize(sub),
        })),
      )
      .catch((err) => {
        // let a later keystroke retry instead of failing for the whole session
        indexPromise = null;
        throw err;
      });
  }
  return indexPromise;
}

function scoreOne(entry: Indexed, query: string, tokens: string[]): number {
  const { hayLabel, haySub } = entry;
  let score = 0;

  if (hayLabel === query) score = 1000;
  else if (hayLabel.startsWith(query)) score = 700;
  else if (hayLabel.includes(` ${query}`)) score = 500;
  else if (hayLabel.includes(query)) score = 320;
  else if (`${hayLabel} ${haySub}`.includes(query)) score = 220;

  if (!score) {
    // every word has to appear somewhere ("whitening austin", "austin implants")
    const hay = `${hayLabel} ${haySub}`;
    if (!tokens.every((t) => hay.includes(t))) return 0;
    score = 160 - (hay.length - query.length) * 0.02;
    for (const t of tokens) {
      if (hayLabel.startsWith(t) || hayLabel.includes(` ${t}`)) score += 15;
    }
  }

  // shorter labels are the more general (and usually more useful) pages
  score -= Math.min(entry.label.length, 80) * 0.25;
  score += KIND_BONUS[entry.kind];
  // popularity as a tiebreaker only, so it never outranks a better text match
  score += entry.kind === 'd' ? entry.count * 2 : Math.min(Math.log10(entry.count + 1) * 6, 18);
  return score;
}

/**
 * Fallback for cross-category queries ("whitening chicago") where no single page
 * covers every word — the treatment and the city live in different entries. Any
 * entry matching at least one whole word still scores, ranked by how many words
 * it covers, so the user gets both halves of what they asked for.
 */
function scoreLoose(entry: Indexed, tokens: string[]): number {
  let matched = 0;
  let score = 0;
  for (const t of tokens) {
    if (t.length < 2) continue;
    const { hayLabel, haySub } = entry;
    if (hayLabel.startsWith(t)) score += 60;
    else if (hayLabel.includes(` ${t}`)) score += 45;
    else if (hayLabel.includes(t)) score += 25;
    else if (haySub.startsWith(t) || haySub.includes(` ${t}`)) score += 18;
    else continue;
    matched += 1;
  }
  if (!matched) return 0;
  score += matched * 25;
  score -= Math.min(entry.label.length, 80) * 0.25;
  score += KIND_BONUS[entry.kind];
  score += entry.kind === 'd' ? entry.count * 2 : Math.min(Math.log10(entry.count + 1) * 6, 18);
  return score;
}

export interface SearchGroup {
  kind: SearchKind;
  label: string;
  items: SearchEntry[];
}

export interface SearchResult {
  /** flat, in display order — index positions line up with keyboard navigation */
  items: SearchEntry[];
  groups: SearchGroup[];
  total: number;
}

const EMPTY: SearchResult = { items: [], groups: [], total: 0 };

/**
 * Ranks the index against `raw`, then keeps a per-kind quota so one crowded
 * category (there are far more practices than treatments) cannot fill the list.
 */
export function searchIndex(
  entries: Indexed[],
  raw: string,
  perKind: Partial<Record<SearchKind, number>> = { s: 5, c: 4, d: 5 },
): SearchResult {
  const query = normalize(raw);
  if (query.length < 2) return EMPTY;
  const tokens = query.split(' ').filter(Boolean);

  const scored: Array<{ entry: Indexed; score: number }> = [];
  for (const entry of entries) {
    const score = scoreOne(entry, query, tokens);
    if (score > 0) scored.push({ entry, score });
  }

  if (!scored.length && tokens.length > 1) {
    for (const entry of entries) {
      const score = scoreLoose(entry, tokens);
      if (score > 0) scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const groups: SearchGroup[] = [];
  const items: SearchEntry[] = [];
  for (const kind of KIND_ORDER) {
    const limit = perKind[kind] ?? 5;
    const picked = scored
      .filter((s) => s.entry.kind === kind)
      .slice(0, limit)
      .map((s) => s.entry as SearchEntry);
    if (!picked.length) continue;
    groups.push({ kind, label: KIND_LABEL[kind], items: picked });
    items.push(...picked);
  }

  return { items, groups, total: scored.length };
}
