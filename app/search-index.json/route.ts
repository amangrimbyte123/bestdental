import { getSearchIndex } from '@/app/lib/database';

/**
 * The suggest box's data source: one static JSON file, built at compile time so
 * the no-database setup stays intact (nothing runs per request). The homepage
 * fetches it lazily on first interaction with the search field, not on load.
 */
export const dynamic = 'force-static';

export async function GET() {
  const rows = await getSearchIndex();
  return new Response(JSON.stringify(rows), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      // the path is stable across deploys, so let browsers revalidate and the CDN hold the copy
      'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
