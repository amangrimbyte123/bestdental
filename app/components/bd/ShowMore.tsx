'use client';

import { useRef, useState, type ReactNode } from 'react';

/** Reveals server-rendered items `step` at a time. Hidden items stay in the HTML, so their links remain crawlable. */
export default function ShowMore({ items, step = 10, label }: { items: ReactNode[]; step?: number; label: string }) {
  const [shown, setShown] = useState(step);
  const top = useRef<HTMLDivElement>(null);
  const left = items.length - shown;
  return (
    <div ref={top} className="more">
      {items.map((item, i) => <div key={i} hidden={i >= shown}>{item}</div>)}
      {items.length > step && (
        <p className="morebtn">
          {left > 0
            ? <button type="button" className="btn o" onClick={() => setShown(shown + step)}>{label} ({left} more)</button>
            : <button type="button" className="btn o" onClick={() => { setShown(step); top.current?.scrollIntoView({ block: 'start' }); }}>Show less</button>}
        </p>
      )}
    </div>
  );
}
