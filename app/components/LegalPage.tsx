import Link from 'next/link';

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bd bd-page">
      <div className="w n">
        <div className="crumb"><Link href="/">Home</Link> / {title}</div>
        <h1>{title}</h1>
        <div className="prose">{children}</div>
      </div>
    </div>
  );
}
