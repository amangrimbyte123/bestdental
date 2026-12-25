'use client';

import { useRef, useState, type ReactNode } from 'react';

interface Props {
  items: ReactNode[];
  step?: number;
  /** How many each click reveals, for very long lists. Defaults to `step`. */
  more?: number;
  label?: string;
  /** cards: stacked blocks. links: inline links or grid cells inside `className`. rows: each item is the cells of one table row. */
  as?: 'cards' | 'links' | 'rows';
  className?: string;
  /** Table header, only used with as="rows". */
  head?: ReactNode;
}

/** Reveals server-rendered items `step` at a time. Hidden items stay in the HTML, so their links remain crawlable. */
export default function ShowMore({ items, step = 10, more = step, label = 'Load more', as = 'cards', className, head }: Props) {
  // Do not add a button just to hide one or two items.
  const first = items.length <= step + 2 ? items.length : step;
  const [shown, setShown] = useState(first);
  const top = useRef<HTMLDivElement>(null);
  const left = items.length - shown;
  return (
    <div ref={top} className="more">
      {as === 'cards' && items.map((item, i) => <div key={i} hidden={i >= shown}>{item}</div>)}
      {as === 'links' && <div className={className}>{items.map((item, i) => <span key={i} className="mi" hidden={i >= shown}>{item}</span>)}</div>}
      {as === 'rows' && <table>{head}<tbody>{items.map((item, i) => <tr key={i} hidden={i >= shown}>{item}</tr>)}</tbody></table>}
      {items.length > first && (
        <p className="morebtn">
          {left > 0
            ? <button type="button" className="btn o" onClick={() => setShown(shown + more)}>{label} ({left} more)</button>
            : <button type="button" className="btn o" onClick={() => { setShown(first); top.current?.scrollIntoView({ block: 'start' }); }}>Show less</button>}
        </p>
      )}
    </div>
  );
}
