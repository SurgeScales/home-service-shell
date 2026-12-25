import type { Metadata } from 'next';
import Link from 'next/link';
import { shell } from '@/shell.config';
import { requireOffice } from '@/lib/auth';
import { load } from '@/lib/store';
import { addDays, clock, dayName, hourNow, isDate, longDay, money, today } from '@/lib/time';
import type { Job } from '@/lib/types';
import { tone } from '@/components/object';
import { Office } from '@/components/office';
export const metadata: Metadata = { title: 'Day board', robots: { index: false } };
/** Jobs take their service's color. Finished ones step back, and the one happening now gets an outline. */
const TONE = { done: 'bg-white text-soft', working: 'bg-(--c) text-(--i) outline-3 outline-ink', scheduled: 'bg-(--c) text-(--i)' };
const SAY = (j: Job) => (j.status === 'done' ? `Done, ${money(j.price)}` : j.status === 'working' ? 'Working now' : `${clock(j.start)} to ${clock(j.end)}`);
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireOffice();
  const q = await searchParams, db = await load(), t = today(), day = isDate(q.day) ? q.day : t;
  const jobs = db.jobs.filter((j) => j.date === day).sort((a, b) => a.start - b.start), home = (id: string) => db.homes.find((h) => h.id === id);
  const loose = jobs.filter((j) => !j.crewId), waiting = db.requests.filter((r) => r.status === 'new');
  const lo = Math.floor(Math.min(8, ...jobs.map((j) => j.start))), hi = Math.ceil(Math.max(17, ...jobs.map((j) => j.end))), cols = (hi - lo) * 2;
  const now = hourNow(), showNow = day === t && now > lo && now < hi, left = `calc(104px + (100% - 104px) * ${(now - lo) / (hi - lo)})`;
  const title = jobs.length === 0 ? `Nothing booked ${day === t ? 'today' : dayName(day)}.` : `${many(jobs.length, 'job')}, ${loose.length ? `${loose.length} without a crew.` : 'everyone has a crew.'}`;
  const paid = jobs.filter((j) => j.status === 'done').reduce((a, j) => a + j.price, 0), all = jobs.reduce((a, j) => a + j.price, 0);
  const card = (j: Job) => <><strong className="block truncate">{home(j.homeId)?.name.split(' ').at(-1) ?? 'Unknown'}</strong><span className="block truncate">{j.title}</span><span className="block truncate">{SAY(j)}</span></>;
  return (
    <Office title={title} sub={longDay(day)} action={<div className="flex gap-2"><Link className="btn btn-line" href={`/office?day=${addDays(day, -1)}`}>Day before</Link>{day !== t && <Link className="btn btn-line" href="/office">Today</Link>}<Link className="btn btn-line" href={`/office?day=${addDays(day, 1)}`}>Next day</Link></div>}>
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
        <section aria-label="Crew schedule" className="min-w-0">
          <div className="hidden md:block"><div className="relative">
            <div className="grid pb-2 text-soft" style={{ gridTemplateColumns: `104px repeat(${hi - lo}, minmax(0, 1fr))` }}><span>Crew</span>{Array.from({ length: hi - lo }, (_, i) => <span key={i}>{clock(lo + i)}</span>)}</div>
            {Array.from({ length: hi - lo }, (_, i) => <div key={i} aria-hidden="true" className="absolute bottom-0 top-8 w-px bg-[#dcdce2]" style={{ left: `calc(104px + (100% - 104px) * ${i / (hi - lo)})` }} />)}
            {shell.crew.map((c) => { const mine = jobs.filter((j) => j.crewId === c.id), gap = [lo, ...mine.map((j) => j.end)].map((s, i) => ({ s, e: mine[i]?.start ?? hi })).find((g) => g.e - g.s >= 3); return (
              <div key={c.id} className="relative grid min-h-[116px] border-t border-line py-2.5" style={{ gridTemplateColumns: `104px repeat(${cols}, minmax(0, 1fr))` }}>
                <div className="row-start-1 pt-2" style={{ gridColumn: 1 }}><strong>{c.name}</strong><span className="block pr-2 text-sm leading-snug text-soft">{c.does.map((d) => shell.services.find((s) => s.key === d)?.label).filter(Boolean).join(', ')}</span></div>
                {mine.map((j) => <Link key={j.id} href={`/office/jobs/${j.id}`} className={`row-start-1 mr-1.5 min-w-0 rounded-ctl px-3 py-2.5 leading-snug hover:outline-2 hover:outline-ink ${TONE[j.status]}`} style={{ ...tone(j.service), gridColumn: `${2 + Math.round((j.start - lo) * 2)} / ${2 + Math.round((j.end - lo) * 2)}` }}>{card(j)}</Link>)}
                {gap && <p className="row-start-1 mr-1.5 flex items-center rounded-ctl border border-dashed border-edge bg-paper px-3 text-soft" style={{ gridColumn: `${2 + Math.round((gap.s - lo) * 2)} / ${2 + Math.round((gap.e - lo) * 2)}` }}>Open, {clock(gap.s)} to {clock(gap.e)}</p>}
              </div>); })}
            {showNow && <><div aria-hidden="true" className="absolute bottom-0 top-7 w-0.5 bg-warn" style={{ left }} /><p className="absolute -top-1 ml-1.5 rounded bg-warn px-1.5 py-0.5 text-sm font-semibold text-white" style={{ left }}>{clock(now)}</p></>}
          </div></div>
          <div className="flex flex-col gap-6 md:hidden">{shell.crew.map((c) => { const mine = jobs.filter((j) => j.crewId === c.id); return <div key={c.id}><h2 className="mb-2 text-xl">{c.name}</h2>{mine.length ? <div className="flex flex-col gap-2">{mine.map((j) => <Link key={j.id} href={`/office/jobs/${j.id}`} style={tone(j.service)} className={`rounded-ctl px-4 py-3 leading-snug ${TONE[j.status]}`}>{card(j)}</Link>)}</div> : <p className="text-soft">Open all day.</p>}</div>; })}</div>
        </section>
        <aside className="flex flex-col gap-7">
          {loose.length > 0 && <div><h2 className="mb-3 text-xl">Needs a crew</h2>{loose.map((j) => <Link key={j.id} href={`/office/jobs/${j.id}`} className="block border-t border-line py-3 hover:underline"><strong>{home(j.homeId)?.name}</strong><span className="block">{j.title}</span></Link>)}</div>}
          <div><h2 className="mb-3 text-xl">{waiting.length ? 'Waiting on you' : 'No new requests'}</h2>{waiting.slice(0, 4).map((r) => <Link key={r.id} href="/office/requests" className="block border-t border-line py-3 hover:underline"><strong>{r.name}</strong><span className="block">{shell.services.find((s) => s.key === r.service)?.label}, {dayName(r.date)} {shell.windows.find((w) => w.id === r.window)?.label}</span></Link>)}{!waiting.length && <p className="text-soft">Bookings from the website land here.</p>}</div>
          {jobs.length > 0 && <p className="border-t-2 border-ink pt-4 leading-relaxed"><strong className="text-3xl tracking-[-0.03em]">{money(all)}</strong><br />booked, {money(paid)} of it finished</p>}
        </aside>
      </div>
    </Office>
  );
}
