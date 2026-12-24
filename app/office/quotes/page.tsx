import type { Metadata } from 'next';
import { requireOffice } from '@/lib/auth';
import { load } from '@/lib/store';
import { money, shortDate } from '@/lib/time';
import { Act } from '@/components/act';
import { ServicePick } from '@/components/fields';
import { Empty, Office } from '@/components/office';
import { moveQuote, saveQuote } from '../actions';
export const metadata: Metadata = { title: 'Quotes', robots: { index: false } };
const total = (l: { amount: number }[]) => l.reduce((a, x) => a + x.amount, 0);
const SAY = { draft: 'Draft', sent: 'Waiting on them', accepted: 'Accepted', declined: 'They passed' };
const Move = ({ id, to, label, look }: { id: string; to: string; label: string; look: string }) => <Act action={moveQuote}><input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={to} /><button className={`btn ${look}`}>{label}</button></Act>;
export default async function Page() {
  await requireOffice();
  const db = await load(), out = db.quotes.filter((q) => q.status === 'sent');
  return (
    <Office title={out.length ? `${money(out.reduce((a, q) => a + total(q.lines), 0))} is waiting on a yes.` : 'No quotes are out right now.'}>
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
        <div className="flex flex-col gap-4">{!db.quotes.length && <Empty title="No quotes yet" body="Write one and it stays here until they answer." />}
          {db.quotes.map((q) => <article key={q.id} className="flex flex-col gap-4 rounded-box bg-white p-6"><div className="flex flex-wrap items-baseline justify-between gap-x-6"><h2 className="text-2xl">{q.title}</h2><strong className="text-xl">{money(total(q.lines))}</strong></div><p className="text-soft">{db.homes.find((h) => h.id === q.homeId)?.name}, {shortDate(q.at)}. {SAY[q.status]}.</p>
            <ul>{q.lines.map((l, i) => <li key={i} className="flex justify-between gap-4 border-t border-line py-2.5"><span>{l.label}</span><span>{money(l.amount)}</span></li>)}</ul>
            <div className="flex flex-wrap gap-3">{q.status === 'draft' && <Move id={q.id} to="sent" label="Mark as sent" look="btn-night" />}{q.status === 'sent' && <><Move id={q.id} to="accepted" label="They said yes" look="btn-night" /><Move id={q.id} to="declined" label="They passed" look="btn-line" /></>}</div></article>)}</div>
        <section className="self-start rounded-box bg-white p-6"><h2 className="mb-5 text-2xl">Write a quote</h2>
          {db.homes.length ? <Act action={saveQuote} className="flex flex-col gap-4"><label className="lab">Customer<select name="homeId" className="field">{db.homes.map((h) => <option key={h.id} value={h.id}>{h.name}, {h.address}</option>)}</select></label><label className="lab">What&rsquo;s it for?<input name="title" className="field" maxLength={80} required /></label><label className="lab">Service<ServicePick /></label>
            <fieldset className="flex flex-col gap-2"><legend className="mb-2 text-[15px] font-semibold">Lines</legend>{[1, 2, 3, 4].map((n) => <div key={n} className="grid grid-cols-[1fr_110px] gap-2"><input name="label" className="field" aria-label={`Line ${n} name`} placeholder={n === 1 ? 'Parts' : n === 2 ? 'Labor' : ''} /><input name="amount" className="field" inputMode="decimal" aria-label={`Line ${n} price`} placeholder="$" /></div>)}</fieldset><button className="btn btn-night self-start">Save the draft</button></Act> : <p>Add a home first.</p>}</section>
      </div>
    </Office>
  );
}
