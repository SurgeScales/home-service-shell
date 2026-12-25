'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { shell, type PartKey } from '@/shell.config';
import type { Day } from '@/lib/slots';
import { dayName, money, shortDate } from '@/lib/time';
import { Thing, tone } from '@/components/object';
import { book, type BookState } from './actions';

type Pick = { date: string; window: string } | null;
export function BookForm({ days, service: first, pick: start }: { days: Partial<Record<PartKey, Day[]>>; service: PartKey; pick: Pick }) {
  const [service, setService] = useState(first);
  const [pick, setPick] = useState<Pick>(start);
  const [state, act, busy] = useActionState<BookState, FormData>(book, {});
  const [v, setV] = useState({ name: '', phone: '', email: '', address: '', zip: '', note: '' });
  const err = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.error) err.current?.focus(); }, [state]);
  const list = days[service] ?? [], s = shell.services.find((x) => x.key === service)!;
  const slot = pick && list.find((d) => d.date === pick.date)?.open.find((o) => o.id === pick.window);
  const ok = !!slot?.free;
  const input = (k: keyof typeof v, label: string, o: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="lab">{label}<input name={k} className="field" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} aria-invalid={state.field === k || undefined} {...o} /></label>
  );
  return (
    <form action={act} className="grid grid-cols-1 gap-10 px-[18px] pb-16 pt-4 md:px-8 lg:grid-cols-[3fr_2fr] lg:gap-16 lg:pb-24">
      <input type="hidden" name="date" value={ok ? pick!.date : ''} /><input type="hidden" name="window" value={ok ? pick!.window : ''} />
      <div className="flex flex-col gap-10">
        <h1 className="wide text-[60px] leading-[0.88] md:text-[104px]">Pick a time.</h1>
        <fieldset><legend className="mb-3 text-lg font-semibold">What needs work?</legend>
          <div className="flex flex-wrap gap-2">{shell.services.map((x) => <label key={x.key} style={tone(x.key)} className="inline-flex min-h-14 items-center gap-2.5 rounded-ctl border-2 border-line py-1 pl-2 pr-4 font-bold transition-colors hover:border-ink has-checked:border-(--c) has-checked:bg-(--c) has-checked:text-(--i) has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"><input className="sr-only" type="radio" name="service" value={x.key} checked={service === x.key} onChange={() => setService(x.key)} /><Thing of={x.key} small className="size-11 object-contain" />{x.label}</label>)}</div>
        </fieldset>
        <section aria-label="Open times"><h2 className="mb-3 text-lg font-semibold tracking-normal [font-stretch:100%]">When should we come?</h2>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((d) => { const free = d.open.filter((o) => o.free); return (
            <div key={d.date} className="border-t-[3px] border-ink pb-6 pt-3"><p className="mb-2 flex justify-between"><strong>{dayName(d.date)}</strong><span className="text-soft">{shortDate(d.date)}</span></p>
              {free.length ? <div className="grid grid-cols-2 gap-2">{free.map((o) => { const on = pick?.date === d.date && pick.window === o.id; return <button key={o.id} type="button" aria-pressed={on} onClick={() => setPick({ date: d.date, window: o.id })} className={`min-h-11 rounded-ctl font-semibold transition-colors ${on ? 'bg-ink text-white' : 'bg-paper hover:bg-mist'}`}>{o.label}</button>; })}</div> : <p className="py-2 text-soft">Full</p>}
            </div>); })}</div>
          {!list.some((d) => d.open.some((o) => o.free)) && <p>No open times right now. Call {shell.phone} and we&rsquo;ll fit you in if we can.</p>}
        </section>
        <section className="flex flex-col gap-5" aria-label="Your details"><h2 className="text-3xl">Where are we going?</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1fr_140px]">{input('address', 'Street address', { autoComplete: 'street-address', required: true })}{input('zip', 'ZIP code', { inputMode: 'numeric', maxLength: 5, autoComplete: 'postal-code', required: true })}</div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">{input('name', 'Your name', { autoComplete: 'name', required: true })}{input('phone', 'Phone', { type: 'tel', autoComplete: 'tel', required: true })}</div>
          {input('email', 'Email (optional)', { type: 'email', autoComplete: 'email' })}
          <label className="lab">What&rsquo;s going on? (optional)<textarea name="note" className="field" value={v.note} maxLength={1000} onChange={(e) => setV({ ...v, note: e.target.value })} /></label>
          <label className="absolute -left-[9999px]" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </section>
      </div>
      <aside className="flex flex-col self-start overflow-hidden rounded-box transition-colors duration-400 lg:sticky lg:top-6" style={{ ...tone(service), background: 'var(--c)', color: 'var(--i)', '--focus': 'var(--i)' } as React.CSSProperties}>
        <div className="hidden justify-center overflow-hidden px-4 pt-2 lg:flex"><Thing key={service} of={service} className="settle h-[min(38vh,340px)] w-auto" /></div>
        <div className="flex flex-col gap-4 p-6">
          <div aria-live="polite"><p className="text-lg font-semibold">{s.label}, from {money(s.from)}</p><p className="wide mt-2 text-[40px] leading-[0.95] lg:text-[52px]">{ok ? <>{dayName(pick!.date)}, <span className="whitespace-nowrap">{slot!.label}</span></> : 'No time picked yet'}</p></div>
          {state.error && <p ref={err} tabIndex={-1} role="alert" className="rounded-ctl bg-white p-3 font-semibold text-warn">{state.error}</p>}
          <button className="btn min-h-14 text-lg" style={{ background: 'var(--i)', color: 'var(--c)' }} disabled={busy || !ok}>{busy ? 'Holding your time' : 'Hold this time'}</button>
          <p className="font-medium leading-snug">Nothing to pay now. We&rsquo;ll contact you to confirm.</p>
        </div>
      </aside>
    </form>
  );
}
