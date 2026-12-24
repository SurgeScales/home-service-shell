import type { Metadata } from 'next';
import Link from 'next/link';
import { requireOffice } from '@/lib/auth';
import { load } from '@/lib/store';
import { money } from '@/lib/time';
import { Act } from '@/components/act';
import { Empty, Office } from '@/components/office';
import { HomeFields } from '@/components/home-fields';
import { saveHome } from '../actions';
export const metadata: Metadata = { title: 'Homes', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireOffice();
  const { q } = await searchParams, find = typeof q === 'string' ? q.trim().toLowerCase() : '', db = await load();
  const list = db.homes.filter((h) => !find || `${h.name} ${h.address} ${h.phone}`.toLowerCase().includes(find)), watch = db.homes.filter((h) => Object.values(h.systems).some((s) => s?.watch)).length;
  return (
    <Office title={watch ? `${watch} ${watch === 1 ? 'home has' : 'homes have'} something coming due.` : `${db.homes.length} homes on file.`}>
      <form className="flex max-w-[520px] gap-2"><input name="q" type="search" className="field" defaultValue={find} aria-label="Find a customer" placeholder="Name, street or phone" /><button className="btn btn-line">Find</button></form>
      {list.length ? <ul className="rounded-box bg-white px-3 py-2 sm:px-5">{list.map((h) => { const due = db.invoices.filter((i) => i.homeId === h.id && i.status === 'open').reduce((a, i) => a + i.amount, 0), w = Object.values(h.systems).find((s) => s?.watch)?.watch; return (
        <li key={h.id} className="border-b border-line last:border-0"><Link href={`/office/homes/${h.id}`} className="grid grid-cols-1 gap-x-6 gap-y-0.5 px-2 py-4 hover:text-[#a8480f] md:grid-cols-[2fr_3fr_auto]"><span><strong className="block text-lg">{h.name}</strong>{h.address}</span><span className="self-center">{w ?? <span className="text-soft">Nothing to watch</span>}</span><span className="self-center">{due > 0 ? `Owes ${money(due)}` : <span className="text-soft">All paid</span>}</span></Link></li>); })}</ul>
        : <Empty title={find ? 'No match' : 'No homes yet'} body={find ? 'Try a last name or a street.' : 'They get added when you book a request, or you can add one below.'} />}
      <details className="max-w-[720px] rounded-box bg-white px-6 py-4"><summary className="py-1 font-semibold">Add a home</summary><Act action={saveHome} className="mt-4 flex flex-col gap-4"><HomeFields /><button className="btn btn-night self-start">Add it</button></Act></details>
    </Office>
  );
}
