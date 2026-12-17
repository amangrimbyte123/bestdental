import { computeStats } from '@/app/lib/stats';

export const dynamic = 'force-static';

const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

export async function GET() {
  const s = await computeStats();
  const lines = ['city,state,practices,average_google_rating,google_reviews,open_saturday,verified_details'];
  for (const r of s.rows) lines.push([q(r.name), 'CA', r.n, r.avg.toFixed(2), r.reviews, r.sat, r.verified].join(','));
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="california-dental-statistics.csv"' },
  });
}
