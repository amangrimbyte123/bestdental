import Link from 'next/link';

export default function Pager({ base, page, pages }: { base: string; page: number; pages: number }) {
  if (pages < 2) return null;
  const href = (p: number) => (p === 1 ? base : `${base}/page/${p}`);
  return (
    <nav className="pager" aria-label="Pagination">
      {page > 1 && <Link href={href(page - 1)} rel="prev">Previous</Link>}
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        p === page ? <span key={p} className="cur" aria-current="page">{p}</span> : <Link key={p} href={href(p)}>{p}</Link>
      ))}
      {page < pages && <Link href={href(page + 1)} rel="next">Next</Link>}
    </nav>
  );
}
