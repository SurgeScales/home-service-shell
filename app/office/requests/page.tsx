import type { Metadata } from 'next';
import { shell } from '@/shell.config';
import { requireOffice } from '@/lib/auth';
import { load } from '@/lib/store';
import { longDay } from '@/lib/time';
import { Act } from '@/components/act';
import { CrewPick } from '@/components/fields';
import { Empty, Office } from '@/components/office';
import { DraftButton, Reply } from '@/components/reply';
import { declineRequest, draftReply, takeRequest } from '../actions';
export const metadata: Metadata = { title: 'Requests', robots: { index: false } };
/** Long enough for the AI to answer, on hosts that cut slow pages off. */
export const maxDuration = 30;
const ago = (iso: string) => { const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} days ago`; };
export default async function Page() {
  await requireOffice();
  const db = await load(), list = db.requests.filter((r) => r.status === 'new').sort((a, b) => a.date.localeCompare(b.date));
  return (
    <Office title={list.length ? `${list.length} ${list.length === 1 ? 'person is' : 'people are'} waiting to hear back.` : 'Nobody is waiting.'}>
      {!list.length && <Empty title="You're caught up" body="When someone books on the website, they show up here with the time they picked." />}
      <div className="flex max-w-[1000px] flex-col gap-4">{list.map((r) => (
        <article key={r.id} className="grid grid-cols-1 gap-x-10 gap-y-5 rounded-box bg-white p-6 md:grid-cols-[3fr_2fr]">
          <div className="flex flex-col gap-2 leading-relaxed"><p className="text-soft">{shell.services.find((s) => s.key === r.service)?.label}, asked {ago(r.at)}</p><h2 className="text-[26px]">{longDay(r.date)}, {shell.windows.find((w) => w.id === r.window)?.label}</h2>{r.note && <p className="text-lg">{r.note}</p>}<p>{r.name}, {r.address}, {r.zip}</p><p><a className="link" href={`tel:${r.phone}`}>{r.phone}</a>{r.email && <>, <a className="link" href={`mailto:${r.email}`}>{r.email}</a></>}</p></div>
          <div className="flex flex-col gap-3 md:border-l md:border-line md:pl-8"><Act action={takeRequest} className="flex flex-col gap-3"><input type="hidden" name="id" value={r.id} /><label className="lab">Who&rsquo;s going?<CrewPick service={r.service} value={shell.crew.find((c) => c.does.includes(r.service))?.id} /></label><button className="btn btn-ink">Book it</button></Act><Act action={declineRequest}><input type="hidden" name="id" value={r.id} /><button className="link py-2">Can&rsquo;t do this one</button></Act></div>
          <div className="flex flex-col gap-3 border-t border-line pt-5 md:col-span-2">
            {r.draft && <Reply key={r.draft.at} draft={r.draft} phone={r.phone} email={r.email} subject={`Your request to ${shell.name}`} />}
            <Act action={draftReply} className="flex flex-wrap items-center gap-x-4 gap-y-2"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="seen" value={r.draft?.at ?? ''} /><DraftButton again={!!r.draft} />{!r.draft && <p className="text-soft">You read it, change it and send it yourself.</p>}</Act>
          </div>
        </article>))}</div>
      {list.length > 0 && <p className="max-w-[60ch] text-soft">Booking it here doesn&rsquo;t text the customer. Call or email them to confirm.</p>}
    </Office>
  );
}
