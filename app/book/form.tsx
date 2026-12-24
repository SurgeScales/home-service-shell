'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { shell, type PartKey } from '@/shell.config';
import type { Day } from '@/lib/slots';
import { dayName, money, shortDate } from '@/lib/time';
import { House } from '@/components/house';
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
    <form action={act} className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[3fr_2fr] lg:gap-16 lg:py-16">
      <input type="hidden" name="date" value={ok ? pick!.date : ''} /><input type="hidden" name="window" value={ok ? pick!.window : ''} />
      <div className="flex flex-col gap-10">
        <h1 className="text-[42px] lg:text-6xl">Pick a time.</h1>
        <fieldset><legend className="mb-3 text-lg font-semibold">What needs work?</legend>
          <div className="flex flex-wrap gap-2">{shell.services.map((x) => <label key={x.key} className="inline-flex min-h-11 items-center rounded-ctl border border-[#8fa0ae] px-4 font-semibold has-checked:border-night has-checked:bg-night has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#a8480f]"><input className="sr-only" type="radio" name="service" value={x.key} checked={service === x.key} onChange={() => setService(x.key)} />{x.label}</label>)}</div>
        </fieldset>
        <section aria-label="Open times"><h2 className="mb-3 font-sans text-lg font-semibold tracking-normal">When should we come?</h2>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((d) => { const free = d.open.filter((o) => o.free); return (
            <div key={d.date} className="border-t-2 border-night pb-6 pt-3"><p className="mb-2 flex justify-between"><strong>{dayName(d.date)}</strong><span className="text-soft">{shortDate(d.date)}</span></p>
              {free.length ? <div className="grid grid-cols-2 gap-2">{free.map((o) => { const on = pick?.date === d.date && pick.window === o.id; return <button key={o.id} type="button" aria-pressed={on} onClick={() => setPick({ date: d.date, window: o.id })} className={`min-h-11 rounded-ctl font-semibold transition-colors ${on ? 'bg-night text-white' : 'bg-paper hover:bg-mist'}`}>{o.label}</button>; })}</div> : <p className="py-2 text-soft">Full</p>}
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
      <aside className="dark flex flex-col gap-4 self-start overflow-hidden rounded-box bg-night text-white lg:sticky lg:top-8">
        <div className="hidden px-6 pt-6 lg:block" style={{ background: 'linear-gradient(180deg, var(--night), var(--dusk))' }}><House picked={service} look="night" /></div>
        <div className="flex flex-col gap-4 p-6">
          <div aria-live="polite"><p className="text-mist">{s.label}, from {money(s.from)}</p><p className="mt-1 font-display text-3xl font-bold leading-tight tracking-[-0.03em]">{ok ? `${dayName(pick!.date)}, ${slot!.label}` : 'No time picked yet'}</p></div>
          {state.error && <p ref={err} tabIndex={-1} role="alert" className="rounded-ctl bg-white p-3 font-semibold text-warn">{state.error}</p>}
          <button className="btn btn-glow" disabled={busy || !ok}>{busy ? 'Holding your time' : 'Hold this time'}</button>
          <p className="text-sm leading-relaxed text-mist">Nothing to pay now. We&rsquo;ll contact you to confirm.</p>
        </div>
      </aside>
    </form>
  );
}
