import fs from 'fs';
import path from 'path';
import { getListingBySlug } from './database';

type Kind = 'text' | 'email' | 'phone' | 'slug' | 'listing' | 'check';
export interface Field { name: string; kind?: Kind; required?: boolean; max?: number; oneOf?: string[] }

const DIR = path.join(process.cwd(), 'data', 'submissions');
// ponytail: in-memory per-process limiter (resets on restart). Swap for Turnstile + a shared store before going live.
const hits = new Map<string, number[]>();
const LIMIT = 8;
const WINDOW_MS = 3600_000;

function limited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > LIMIT;
}

const go = (to: string) => new Response(null, { status: 303, headers: { Location: to } });

/**
 * Validates a plain HTML form post, appends one JSON line to data/submissions/<type>.jsonl, then 303s to /thanks/<x>.
 * TODO(before live): add Cloudflare Turnstile verification here. No email is sent from this code.
 */
export async function handleForm(req: Request, type: string, fields: Field[], opts: { thanks?: string; refuse?: (v: Record<string, string>) => string | null } = {}) {
  const len = Number(req.headers.get('content-length') || 0);
  if (len > 20_000) return go('/thanks/error');
  const ip = (req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim();
  let form: FormData;
  try { form = await req.formData(); } catch { return go('/thanks/error'); }

  const done = `/thanks/${opts.thanks || type}`;
  if (String(form.get('company_url') || '').trim()) return go(done); // honeypot: pretend it worked
  if (limited(`${type}:${ip}`)) return go('/thanks/error');

  const v: Record<string, string> = {};
  for (const f of fields) {
    const raw = String(form.get(f.name) ?? '').trim();
    const kind = f.kind || 'text';
    const value = kind === 'check' ? (form.get(f.name) ? 'yes' : '') : raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, f.max || 200);
    if (f.required && !value) return go('/thanks/error');
    if (!value) { v[f.name] = ''; continue; }
    if (kind === 'email' && !/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(value)) return go('/thanks/error');
    if (kind === 'phone' && value.replace(/\D/g, '').length < 10) return go('/thanks/error');
    if (kind === 'slug' && !/^[a-z0-9-]{1,100}$/.test(value)) return go('/thanks/error');
    if (kind === 'listing' && !(await getListingBySlug(value))) return go('/thanks/error');
    if (f.oneOf && !f.oneOf.includes(value)) return go('/thanks/error');
    v[f.name] = value;
  }

  const refuse = opts.refuse?.(v);
  if (refuse) return go(refuse);

  fs.mkdirSync(DIR, { recursive: true });
  fs.appendFileSync(path.join(DIR, `${type}.jsonl`), JSON.stringify({ at: new Date().toISOString(), ip, ...v }) + '\n');
  return go(done);
}
