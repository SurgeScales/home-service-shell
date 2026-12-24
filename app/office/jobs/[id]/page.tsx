import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { shell } from '@/shell.config';
import { requireOffice } from '@/lib/auth';
import { load } from '@/lib/store';
import { clock, longDay, money } from '@/lib/time';
import { Act } from '@/components/act';
import { JobFields } from '@/components/fields';
import { Office } from '@/components/office';
import { finishJob, saveJob, startJob } from '../../actions';
export const metadata: Metadata = { title: 'Job', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireOffice();
  const { id } = await params, db = await load(), j = db.jobs.find((x) => x.id === id); if (!j) notFound();
  const h = db.homes.find((x) => x.id === j.homeId), who = shell.crew.find((c) => c.id === j.crewId)?.name;
  const inv = db.invoices.find((i) => i.jobId === j.id);
  return (
    <Office title={j.status === 'done' ? `${j.title} is finished.` : j.status === 'working' ? `${who} is on it now.` : who ? `${who} is going.` : 'This one needs a crew.'} sub={<Link className="link" href={`/office?day=${j.date}`}>{longDay(j.date)}, {clock(j.start)} to {clock(j.end)}</Link>}>
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
        {j.status === 'done' ? <section className="flex flex-col gap-3 self-start rounded-box bg-white p-6 leading-relaxed"><h2 className="text-2xl">{j.title}, {money(j.price)}</h2><p>{j.notes || 'No notes from this visit.'}</p><p>{inv ? inv.status === 'paid' ? 'Paid.' : <>The invoice is open. <Link className="link" href="/office/money">Go to Money</Link></> : 'No invoice for this job.'}</p></section>
          : <Act action={saveJob} className="flex flex-col gap-5 rounded-box bg-white p-6"><JobFields job={j} homeId={j.homeId} date={j.date} /><button className="btn btn-line self-start">Save changes</button></Act>}
        <aside className="flex flex-col gap-6">
          {h && <section className="flex flex-col gap-2 leading-relaxed"><h2 className="text-2xl"><Link className="hover:text-[#a8480f]" href={`/office/homes/${h.id}`}>{h.name}</Link></h2><p>{h.address}, {h.zip}</p><p><a className="link" href={`tel:${h.phone}`}>{h.phone}</a></p>{h.notes && <p className="text-soft">{h.notes}</p>}<p><Link className="link" href={`/office/homes/${h.id}`}>See the whole house</Link></p></section>}
          {j.status === 'scheduled' && <Act action={startJob} className="flex flex-col gap-3 border-t border-[#a9b7c3] pt-6"><input type="hidden" name="id" value={j.id} /><button className="btn btn-night">Start the job</button></Act>}
          {j.status !== 'done' && <Act action={finishJob} className="flex flex-col gap-3"><input type="hidden" name="id" value={j.id} /><button className={`btn ${j.status === 'working' ? 'btn-night' : 'btn-line'}`}>Finish and make the invoice</button><p className="text-sm text-soft">Uses the saved price, {money(j.price)}.</p></Act>}
        </aside>
      </div>
    </Office>
  );
}
