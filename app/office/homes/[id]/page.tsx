import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { shell, type PartKey } from '@/shell.config';
import { requireOffice } from '@/lib/auth';
import { load } from '@/lib/store';
import { clock, longDay, money, monthYear, shortDate, today } from '@/lib/time';
import { Act } from '@/components/act';
import { JobFields } from '@/components/fields';
import { HomeFields } from '@/components/home-fields';
import { HomeFile } from '@/components/home-file';
import { Office } from '@/components/office';
import { saveHome, saveJob } from '../../actions';
export const metadata: Metadata = { title: 'Home', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireOffice();
  const { id } = await params, db = await load(), h = db.homes.find((x) => x.id === id), t = today(); if (!h) notFound();
  const jobs = db.jobs.filter((j) => j.homeId === id), done = jobs.filter((j) => j.status === 'done').sort((a, b) => b.date.localeCompare(a.date)), next = jobs.filter((j) => j.status !== 'done' && j.date >= t).sort((a, b) => Number(!a.crewId) - Number(!b.crewId) || a.date.localeCompare(b.date) || a.start - b.start)[0];
  const owed = db.invoices.filter((i) => i.homeId === id && i.status === 'open').reduce((a, i) => a + i.amount, 0), last: Partial<Record<PartKey, string>> = {};
  for (const j of done) last[j.service] ??= monthYear(j.date);
  return (
    <Office title={Object.values(h.systems).find((s) => s?.watch)?.watch ?? `The ${h.name.split(' ').at(-1)} home is in good shape.`} sub={<>{h.name}, {h.address}. With you since {monthYear(h.since)}.</>} action={<a className="btn btn-line" href={`tel:${h.phone}`}>Call {h.phone}</a>}>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
        <div className="flex min-w-0 flex-col gap-6"><HomeFile homeId={h.id} systems={h.systems} last={last} /><details className="rounded-box bg-white px-6 py-4"><summary className="py-1 font-semibold">Edit contact details</summary><Act action={saveHome} className="mt-4 flex flex-col gap-4"><HomeFields h={h} /><button className="btn btn-night self-start">Save</button></Act></details></div>
        <div className="flex flex-col gap-7">
          <section className="dark flex flex-col gap-3 rounded-box bg-night p-6 text-white">{next ? <><p className="text-mist">{next.status === 'working' ? 'Happening now' : 'Next visit'}</p><h2 className="text-[28px]">{next.date === t ? 'Today' : longDay(next.date)}, {clock(next.start)} to {clock(next.end)}</h2><p className="leading-relaxed text-mist">{next.title}. {next.crewId ? `${shell.crew.find((c) => c.id === next.crewId)?.name} has it.` : 'Nobody is on it yet.'}</p><Link className="btn btn-glow self-start" href={`/office/jobs/${next.id}`}>Open the job</Link></> : <><h2 className="text-[28px]">No visit booked.</h2><p className="text-mist">Add one below.</p></>}</section>
          {h.notes && <section><h2 className="mb-2 text-xl">Good to know</h2><p className="leading-relaxed">{h.notes}</p></section>}
          <section><h2 className="mb-2 text-xl">What we&rsquo;ve done here</h2>{done.length ? <ul>{done.map((j) => <li key={j.id} className="flex justify-between gap-4 border-b border-[#a9b7c3] py-3"><span>{j.title}</span><span className="whitespace-nowrap">{money(j.price)}, {shortDate(j.date)}</span></li>)}</ul> : <p className="text-soft">First visit is still ahead.</p>}<p className="mt-3 text-soft">{owed ? `They owe ${money(owed)}.` : 'Nothing owed.'}</p></section>
          <details className="rounded-box bg-white px-6 py-4"><summary className="py-1 font-semibold">Add a visit</summary><Act action={saveJob} className="mt-4 flex flex-col gap-4"><JobFields homeId={h.id} date={t} /><button className="btn btn-night self-start">Add it</button></Act></details>
        </div>
      </div>
    </Office>
  );
}
