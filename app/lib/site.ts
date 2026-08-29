import { getBasicInfo } from './database';

/** Absolute site origin, used for metadataBase, canonicals, sitemap and JSON-LD. */
export async function getSiteUrl(): Promise<string> {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  if (env) return env.replace(/\/$/, '');
  const info = await getBasicInfo();
  const domain = info?.domain || 'localhost:3000';
  const protocol = domain.startsWith('localhost') ? 'http' : 'https';
  return `${protocol}://${domain}`.replace(/\/$/, '');
}

export function abs(base: string, pathname: string): string {
  return `${base}${pathname.startsWith('/') ? '' : '/'}${pathname}`;
}
