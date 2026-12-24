'use client';
import { useState } from 'react';
import Link from 'next/link';
import { shell, type PartKey } from '@/shell.config';
import { dayName, money } from '@/lib/time';
import { House } from './house';

export type Opening = { date: string; window: string; label: string } | null;
const SPOT: Record<PartKey, { left: string; top: string }> = {
  roof: { left: '22%', top: '19%' }, air: { left: '48%', top: '45%' }, plumbing: { left: '22%', top: '69%' }, electrical: { left: '66%', top: '62%' }, yard: { left: '1%', top: '83%' },
};
export function TapHouse({ openings }: { openings: Partial<Record<PartKey, Opening>> }) {
  const [key, setKey] = useState<PartKey>(shell.services[0].key);
  const s = shell.services.find((x) => x.key === key)!;
  const next = openings[key];
  const to = (q = '') => `/book?service=${key}${q}`;
  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-6">
      <div className="flex flex-col gap-5 px-5 pt-8 sm:px-8 lg:pt-16 lg:pb-14 lg:pl-12">
        <h1 className="text-[clamp(3.25rem,6vw,5.5rem)] leading-[0.94] tracking-[-0.045em]">Tap what&rsquo;s broken.</h1>
        <p className="max-w-[27em] text-lg leading-relaxed text-mist">Pick the part of your home that needs work. You&rsquo;ll see where the price starts and the next open time before you give us your name.</p>
      </div>
      <div className="relative self-end lg:row-span-2">
        <House picked={key} look="night" />
        {shell.services.map((x) => (
          <button key={x.key} type="button" aria-pressed={x.key === key} onClick={() => setKey(x.key)} style={SPOT[x.key]}
            className={`absolute min-h-11 rounded-ctl px-3 text-sm font-semibold text-night shadow-[0_6px_18px_rgb(12_24_38/0.28)] transition-colors sm:px-4 sm:text-base ${x.key === key ? 'bg-active' : 'bg-white hover:bg-mist'}`}>{x.label}</button>
        ))}
      </div>
      <div className="relative z-10 -mt-px bg-night px-5 pb-8 pt-6 sm:px-8 lg:bg-transparent lg:pb-16 lg:pl-12 lg:pr-0 lg:pt-0">
        <section aria-live="polite" className="lg:max-w-[480px] lg:border-t lg:border-white/25 lg:pt-6">
          <div key={key} className="settle flex flex-col gap-4">
            <div className="flex items-end justify-between gap-4"><h2 className="text-[28px]">{s.label}</h2><p className="whitespace-nowrap font-semibold text-mist">from <span className="font-display text-5xl font-bold tracking-[-0.04em] text-glow">{money(s.from)}</span></p></div>
            <p className="leading-relaxed text-mist lg:min-h-12">{s.detail}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              {next ? <><Link className="btn btn-glow max-sm:w-full" href={to(`&date=${next.date}&window=${next.window}`)}>Book {dayName(next.date)}, {next.label}</Link><Link className="link py-2" href={to()}>See other times</Link></>
                : <a className="btn btn-glow" href={`tel:${shell.phone}`}>Call {shell.phone} for a time</a>}
            </div>
          </div>
        </section>
        {shell.sample && <p className="mt-4 text-sm text-mist">Sample business, prices and times.</p>}
      </div>
    </div>
  );
}
