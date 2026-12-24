import type { Metadata } from 'next';
import Link from 'next/link';
import { requireOffice } from '@/lib/auth';
import { load } from '@/lib/store';
import { addDays, money, shortDate, today } from '@/lib/time';
import type { Invoice } from '@/lib/types';
import { Act } from '@/components/act';
import { Empty, Office } from '@/components/office';
import { markPaid } from '../actions';
export const metadata: Metadata = { title: 'Money', robots: { index: false } };
const sum = (l: Invoice[]) => l.reduce((a, i) => a + i.amount, 0);
export default async function Page() {
  await requireOffice();
  const db = await load(), t = today(), open = db.invoices.filter((i) => i.status === 'open').sort((a, b) => a.at.localeCompare(b.at)), paid = db.invoices.filter((i) => i.status === 'paid').sort((a, b) => (b.paidAt ?? '').localeCompare(a.paidAt ?? '')), month = paid.filter((i) => (i.paidAt ?? '') > addDays(t, -30));
  const who = (i: Invoice) => <Link className="hover:text-[#a8480f]" href={`/office/homes/${i.homeId}`}><strong className="block text-lg">{db.homes.find((h) => h.id === i.homeId)?.name}</strong>{i.title}</Link>;
  const age = (d: string) => { const n = Math.round((Date.parse(t) - Date.parse(d)) / 86400000); return n < 1 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; };
  return (
    <Office title={open.length ? `You're owed ${money(sum(open))}.` : 'Everyone is paid up.'} sub={`${money(sum(month))} came in over the last 30 days.`}>
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
        <section>{open.length ? <ul className="rounded-box bg-white px-5 py-2">{open.map((i) => <li key={i.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line py-4 last:border-0"><div className="mr-auto">{who(i)}</div><p className="text-right"><strong className="block text-lg">{money(i.amount)}</strong><span className="text-soft">Sent {age(i.at)}</span></p><Act action={markPaid}><input type="hidden" name="id" value={i.id} /><button className="btn btn-line">Mark paid</button></Act></li>)}</ul> : <Empty title="Nothing open" body="Finish a job and its invoice shows up here." />}<p className="mt-4 text-soft">Card payments aren&rsquo;t connected. Take payment your usual way, then mark it paid.</p></section>
        <section><h2 className="mb-2 text-xl">Paid</h2>{paid.length ? <ul>{paid.slice(0, 20).map((i) => <li key={i.id} className="flex justify-between gap-4 border-b border-[#a9b7c3] py-3"><div>{who(i)}</div><p className="whitespace-nowrap text-right">{money(i.amount)}<span className="block text-soft">{shortDate(i.paidAt!)}</span></p></li>)}</ul> : <p className="text-soft">Nothing yet.</p>}</section>
      </div>
    </Office>
  );
}
