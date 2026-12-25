import Link from 'next/link';
import { shell, type PartKey } from '@/shell.config';
import { load } from '@/lib/store';
import { firstOpen, nextDays } from '@/lib/slots';
import { money, today } from '@/lib/time';
import { Stage, type Opening } from '@/components/stage';
import { Thing, tone } from '@/components/object';
import { SiteFooter } from '@/components/chrome';

export const dynamic = 'force-dynamic';
/** The example home file on the website. Made up, and labeled that way. */
const FILE: [PartKey, string, string][] = [['plumbing', 'Water heater', '13 years old. Plan for a new one'], ['air', 'Furnace', '6 years old. Tuned up in March'], ['electrical', 'Panel', '200 amps. Room for a car charger'], ['roof', 'Roof', '9 years old. Flashing fixed in September']];
export default async function Page() {
  const db = await load(), t = today();
  const openings = Object.fromEntries(shell.services.map((s) => [s.key, firstOpen(nextDays(db, s.key, t))])) as Record<string, Opening>;
  return (
    <>
      <main>
        <Stage openings={openings} />

        <section id="services" className="pt-20 lg:pt-32">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-16 gap-y-5 px-[18px] md:px-8 lg:mb-16"><h2 className="wide max-w-[9em] text-[52px] leading-[0.88] md:text-[88px] lg:text-[120px]">One crew. Whole house.</h2><p className="max-w-[25em] text-lg font-medium leading-snug">These are starting prices. You get the full price in writing before we pick up a tool.</p></div>
          <ul>{shell.services.map((s) => (
            <li key={s.key}><Link href={`/book?service=${s.key}`} style={tone(s.key)} className="svc grid grid-cols-[64px_1fr_auto] items-center gap-x-4 px-[18px] py-6 md:grid-cols-[150px_minmax(0,5fr)_minmax(0,4fr)_minmax(0,2.4fr)] md:gap-x-8 md:px-8 md:py-5"><Thing of={s.key} small className="size-16 object-contain md:size-[150px]" /><span className="text-[26px] font-[800] leading-none tracking-[-0.045em] md:text-[52px]">{s.label}</span><span className="text-[15px] font-medium leading-snug max-md:order-4 max-md:col-span-2 max-md:col-start-2 max-md:mt-1 md:text-lg">{s.covers.map((x, i) => (i ? x.toLowerCase() : x)).join(', ')}</span><span className="wide text-right text-[30px] md:text-[min(5.6vw,84px)]"><span className="sr-only">from </span>{money(s.from)}</span></Link></li>
          ))}</ul>
        </section>

        <section className="dark bg-ink px-[18px] py-20 text-white md:px-8 lg:py-32">
          <div className="grid grid-cols-1 gap-x-20 gap-y-14 lg:grid-cols-[6fr_5fr]">
            <div className="flex flex-col gap-7"><h2 className="wide text-[52px] leading-[0.88] md:text-[88px] lg:text-[min(8vw,120px)]">Your house has a file.</h2><p className="max-w-[27em] text-lg font-medium leading-snug text-mist lg:text-xl">What we fixed, when, and what it cost. How old the heater, the roof and the panel are, so a replacement is never a surprise. Whoever shows up next already knows.</p></div>
            <div className="self-end"><ul>{FILE.filter(([k]) => shell.services.some((s) => s.key === k)).map(([k, name, note]) => <li key={k} className="grid grid-cols-[72px_1fr] items-center gap-5 border-t border-white/30 py-4 last:border-b"><span className="grid size-[72px] place-items-center rounded-ctl" style={{ ...tone(k), background: 'var(--c)' }}><Thing of={k} small className="size-[58px] object-contain" /></span><span><strong className="block text-2xl font-[800] tracking-[-0.035em] md:text-[32px]">{name}</strong><span className="mt-1 block text-mist">{note}</span></span></li>)}</ul><p className="mt-4 text-sm text-mist">An example of the file we keep on your home.</p></div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-x-20 gap-y-20 px-[18px] py-20 md:px-8 lg:grid-cols-2 lg:py-32">
          <section id="area" className="flex flex-col items-start gap-6"><h2 className="wide text-[52px] leading-[0.96] md:text-[80px]">{shell.city} and nearby.</h2>{shell.zips.length > 0 && <p className="max-w-[24em] text-lg font-medium leading-snug">We come to {shell.zips.join(', ')}. Not sure about your street? Call and ask.</p>}<a className="btn btn-ink" href={`tel:${shell.phone}`}>Call {shell.phone}</a></section>
          <section id="questions"><h2 className="mb-6 text-4xl md:text-5xl">Before you book</h2>
            {shell.questions.map((x) => <details key={x.q} name="faq" className="border-t-[3px] border-ink last:border-b-[3px]"><summary className="faq flex items-center justify-between gap-6 py-5 text-xl font-bold tracking-[-0.02em]">{x.q}</summary><p className="max-w-[56ch] pb-6 text-lg leading-snug">{x.a}</p></details>)}</section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
