import type { ReactNode } from 'react';
import Link from 'next/link';
import { getServices } from './lib/database';
import { getSiteUrl } from './lib/site';
import { computeStats } from './lib/stats';
import { guides } from './lib/guides';
import JsonLd from './components/JsonLd';
import HomeSearch from './components/bd/HomeSearch';
import ShowMore from '@/app/components/bd/ShowMore';

export const revalidate = false;

const FAQ: [string, string][] = [
  ['How do I find a good dentist near me?', 'To find a good dentist near you, compare the Google rating and review count of the offices closest to you. Check they do the work you need and take your insurance, then call to confirm they are accepting new patients.'],
  ['How much does a dentist visit cost without insurance?', 'A dentist visit without insurance usually costs $75 to $250 for a checkup and cleaning in California, more if you need X-rays or treatment. Many offices offer a new-patient price or membership plan to bring the cost down.'],
  ['How often should I see a dentist?', 'Most people should see a dentist every six months for a checkup and cleaning. Those with gum disease or other ongoing issues may need to go more often.'],
  ['What should I look for when choosing a dentist?', 'When choosing a dentist, look at the rating and review count, the treatments offered, the location and hours, and whether they take your insurance. A few recent reviews also show how the office treats patients.'],
  ["Can I see a dentist if I don't have insurance?", 'Yes, you can see a dentist without insurance, and many offices quote a price up front for patients paying out of pocket. Ask about new-patient offers, membership plans or financing to spread the cost.'],
  ['How do I find an emergency dentist?', 'To find an emergency dentist, look for offices listing same-day, after-hours or 24 hour care and call first so they can triage you. For a knocked-out or badly broken tooth, the sooner you are seen the better.'],
  ['Does Medi-Cal (Denti-Cal) cover the dentist?', 'Yes, Denti-Cal, the dental side of Medi-Cal, covers many routine and emergency services for those who qualify. Not every office takes it, so confirm a practice accepts Denti-Cal before you book.'],
  ['Is Best Dental free to use?', 'Yes. Browsing, comparing and contacting practices costs nothing. We are a directory, not a dental practice or an insurer.'],
  ['Can I book an appointment here?', 'Not yet. Call a practice from its page, or use "Get matched with a dentist" on a city page and up to three practices in your area will contact you.'],
  ['How are practices ranked?', 'By Google rating, adjusted for the number of reviews behind it. No practice can pay to rank higher. The methodology page has the details.'],
  ['Does a practice accept my insurance?', 'We do not list accepted insurance plans yet. Call the practice and ask before you book.'],
];

const Icon = ({ children, size = 20 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

const STEPS: { title: string; text: string; icon: ReactNode }[] = [
  { title: 'Search', text: 'Look by city, treatment or practice name to see who is near you.', icon: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></> },
  { title: 'Compare', text: 'Check real Google ratings, review counts, opening hours and services side by side.', icon: <><path d="M12 3 5 5.5V11c0 4.6 2.9 8.2 7 10 4.1-1.8 7-5.4 7-10V5.5Z" /><path d="m9 11.5 2 2 4-4" /></> },
  { title: 'Call', text: 'Phone the practice directly, or ask us to match you with up to three that fit.', icon: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" /> },
];

/** Shorter card copy for the home page. Guides without an entry fall back to their own title and summary. */
const GUIDE_CARDS: Record<string, { title: string; text: string; icon: ReactNode }> = {
  'how-to-choose-a-dentist': { title: 'How to choose a dentist', text: 'What matters, what to skip, and the green flags to look for.', icon: <path d="m5 12 5 5L20 7" /> },
  'questions-to-ask-before-booking': { title: 'Questions to ask before you book', text: 'The handful of questions that tell you a lot in one call.', icon: <><path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4" /><path d="M12 18h.01" /></> },
  'what-to-expect-emergency-dental-visit': { title: 'What to expect at an emergency visit', text: "Sudden pain or a broken tooth? Here's how same-day care works.", icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5h.01" /></> },
  'dental-insurance-vs-medi-cal': { title: 'Dental insurance and Medi-Cal', text: 'The basic differences, and what each one usually covers.', icon: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /></> },
};

export default async function Home() {
  const [s, services, siteUrl] = await Promise.all([computeStats(), getServices(), getSiteUrl()]);
  const chips = s.rows.slice(0, 6);
  return (
    <div className="bd bd-page">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Best Dental', url: `${siteUrl}/` }} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
      <div className="w">
        <h1>Find a dentist in California</h1>
        <p className="lede">Compare {s.n} dental practices in {s.citiesWithPractices} California cities by rating, reviews, opening hours and services.</p>
        <HomeSearch />
        <div className="pills">{chips.map((c) => <Link key={c.slug} href={`/cities/${c.slug}`}>{c.name}</Link>)}</div>

        <div className="chips">
          <div className="chip"><b>{s.n}</b><span>Practices</span></div>
          <div className="chip"><b>{s.citiesWithPractices}</b><span>Cities covered</span></div>
          <div className="chip"><b>{s.reviews.toLocaleString('en-US')}</b><span>Google reviews</span></div>
          <div className="chip"><b>{s.avg.toFixed(1)}</b><span>Avg Google rating</span></div>
        </div>

        <section className="sec">
          <h2>Find a dentist by treatment</h2>
          <div className="idx">
            {services.map((x) => <Link key={x.slug} href={`/services/${x.slug}`}>{x.name}<span>{x.listingCount} {x.listingCount === 1 ? 'practice' : 'practices'}</span></Link>)}
          </div>
        </section>

        <section className="sec">
          <h2>Find a dentist by city</h2>
          <ShowMore as="links" className="idx" step={12} label="Load more cities" items={s.rows.map((c) => <Link key={c.slug} href={`/cities/${c.slug}`}>{c.name}<span>{c.n} {c.n === 1 ? 'practice' : 'practices'}</span></Link>)} />
          <p className="fine"><Link href="/cities">Browse all {s.citiesTotal} California cities</Link>. We are adding practices to more of them.</p>
        </section>

        <section className="sec">
          <h2>Most reviewed practices</h2>
          <div className="box">
            <table>
              <thead><tr><th>Practice</th><th>City</th><th className="num">Rating</th><th className="num">Google reviews</th></tr></thead>
              <tbody>
                {s.mostReviewed.slice(0, 6).map((l) => (
                  <tr key={l.slug}>
                    <td><Link href={`/dentist/${l.slug}`}>{l.title}</Link></td>
                    <td>{l.city}</td>
                    <td className="num">{l.rating ? l.rating.toFixed(1) : ''}</td>
                    <td className="num">{(l.ratingCount || 0).toLocaleString('en-US')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="sec hs">
          <div className="hs-head"><h2>How it works</h2><p>Three steps from searching to sitting in the chair.</p></div>
          <ol className="hs-steps">
            {STEPS.map((x, i) => (
              <li key={x.title}>
                <span className="hs-num" aria-hidden="true">{i + 1}</span>
                <span className="hs-ico"><Icon size={26}>{x.icon}</Icon></span>
                <h3>{x.title}</h3>
                <p>{x.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="sec hs">
          <div className="hs-head"><h2>Dental guides</h2><p>Plain-language help before you book.</p></div>
          <div className="hs-guides">
            {guides.map((g) => {
              const c = GUIDE_CARDS[g.slug];
              return (
                <Link key={g.slug} href={`/guides/${g.slug}`}>
                  <span className="hs-badge"><Icon>{c?.icon ?? <path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7" />}</Icon></span>
                  <span className="hs-txt"><b>{c?.title ?? g.title}</b><span>{c?.text ?? g.summary}</span></span>
                  <span className="hs-arrow"><Icon><path d="M5 12h14M13 6l6 6-6 6" /></Icon></span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="sec hs">
          <div className="hs-head"><h2>Frequently Asked Questions</h2><p>The things people search for most when they&apos;re looking for a dentist.</p></div>
          <div className="hs-faq">
            {FAQ.map(([q, a], i) => <details className="faq" key={q} open={i === 0}><summary><h3>{q}</h3></summary><p>{a}</p></details>)}
          </div>
        </section>

        <div className="claimbar">
          <div><b>Run a dental practice?</b><br /><span style={{ fontSize: 14 }}>Owners and licensed dentists can confirm their details here, free.</span></div>
          <Link className="btn o" href="/update-listing">Update your listing</Link>
        </div>
      </div>
    </div>
  );
}
