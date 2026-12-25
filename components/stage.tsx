'use client';
import { useState } from 'react';
import Link from 'next/link';
import { shell, type PartKey } from '@/shell.config';
import { dayName, money } from '@/lib/time';
import { Thing, tone } from './object';
import { SiteHeader } from './chrome';

export type Opening = { date: string; window: string; label: string } | null;
/** The first screen. Pick what broke, and the room, the price and the next open time change with it. */
export function Stage({ openings }: { openings: Partial<Record<PartKey, Opening>> }) {
  const [key, setKey] = useState<PartKey>(shell.services[0].key);
  const s = shell.services.find((x) => x.key === key)!, next = openings[key];
  return (
    <section className="stage" style={tone(key)}>
      <SiteHeader plain />
      <h1 className="wide">What <br />broke?</h1>
      <div className="objects"><div className="glow" data-on={key === 'electrical'} />{shell.services.map((x) => <span key={x.key}><StageThing of={x.key} on={x.key === key} /></span>)}</div>
      <div className="info" aria-live="polite">
        <div key={key} className="settle max-w-[21rem]"><h2 className="text-[28px] md:text-[44px]">{s.label}</h2><p className="mt-2 text-[15px] font-medium leading-snug md:mt-3 md:text-lg">{s.covers.map((x, i) => (i ? x.toLowerCase() : x)).join(', ')}.</p>{shell.sample && <p className="mt-2 text-[13px] md:text-sm">Sample business and prices.</p>}</div>
        <p key={`${key}p`} className="settle text-right font-bold"><span className="mb-2 block text-[15px] md:text-lg">from</span><span className="wide price block">{money(s.from)}</span></p>
      </div>
      <div className="pick" role="group" aria-label="What broke?">{shell.services.map((x) => <button key={x.key} type="button" aria-pressed={x.key === key} onClick={() => setKey(x.key)}><Thing of={x.key} small /><span className="sr-only lg:not-sr-only">{x.label}</span></button>)}</div>
      {next ? <Link className="btn go" href={`/book?service=${key}&date=${next.date}&window=${next.window}`}>Book {dayName(next.date)}, {next.label}</Link> : <a className="btn go" href={`tel:${shell.phone}`}>Call for a time</a>}
    </section>
  );
}
function StageThing({ of, on }: { of: PartKey; on: boolean }) { return <img src={`/objects/${of}.webp`} alt="" width={1000} height={1000} data-on={on} fetchPriority={on ? 'high' : 'low'} />; }
