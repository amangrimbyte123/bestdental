import type { ServiceContent } from '@/app/lib/serviceContent';
import JsonLd from '@/app/components/JsonLd';

/** Editorial blocks below the practice list on a service page: types, cost, procedure, fit, FAQ, questions to ask. */
export default function ServiceSections({ c }: { c: ServiceContent }) {
  return (
    <>
      <div className="box">
        <h2>{c.types.heading}</h2>
        <div className="cols">
          {c.types.items.map((t) => <div className="opt" key={t.name}><b>{t.name}</b><span>{t.text}</span></div>)}
        </div>
      </div>

      <div className="box">
        <h2>{c.cost.heading}</h2>
        <table>
          <thead><tr>{c.cost.columns.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>
            {c.cost.rows.map((r) => (
              <tr key={r.option}>
                <td>{r.option}</td>
                {r.prices.map((p, i) => <td key={i}><b>{p.price}</b>{p.unit ? ` ${p.unit}` : ''}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="fine">{c.cost.note}</p>
      </div>

      <div className="box">
        <h2>{c.steps.heading}</h2>
        <ol className="proc">
          {c.steps.items.map((s) => <li key={s.name}><b>{s.name}</b>{s.text}</li>)}
        </ol>
      </div>

      <div className="box">
        <h2>{c.fit.heading}</h2>
        <div className="cols">
          <div><h3>{c.fit.goodHeading}</h3><ul className="ticks">{c.fit.good.map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div><h3>{c.fit.altHeading}</h3><ul className="ticks no">{c.fit.alt.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
      </div>

      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
      <div className="box">
        <h2>{c.faq.heading}</h2>
        {c.faq.items.map(({ q, a }, i) => <details className="faq" key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
      </div>

      <div className="box">
        <h2>{c.ask.heading}</h2>
        <ul className="ticks">{c.ask.items.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
    </>
  );
}
