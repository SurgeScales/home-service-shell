import Link from 'next/link';
import { shell } from '@/shell.config';
import { load } from '@/lib/store';
import { firstOpen, nextDays } from '@/lib/slots';
import { money, today } from '@/lib/time';
import { House } from '@/components/house';
import { TapHouse, type Opening } from '@/components/tap-house';
import { SiteFooter, SiteHeader } from '@/components/chrome';

export const dynamic = 'force-dynamic';
export default async function Page() {
  const db = await load(), t = today();
  const openings = Object.fromEntries(shell.services.map((s) => [s.key, firstOpen(nextDays(db, s.key, t))])) as Record<string, Opening>;
  return (
    <>
      <SiteHeader />
      <main>
        <section className="dark overflow-hidden text-white" style={{ background: 'linear-gradient(180deg, var(--night) 0%, var(--dusk) 56%, #54667a 80%, var(--horizon) 100%)' }}><TapHouse openings={openings} /></section>

        <section id="services" className="mx-auto grid max-w-[1440px] grid-cols-1 gap-x-16 gap-y-8 px-5 py-16 sm:px-8 lg:grid-cols-[2fr_3fr] lg:px-12 lg:py-28">
          <div className="flex flex-col gap-4 lg:sticky lg:top-10 lg:self-start"><h2 className="text-4xl lg:text-[56px]">One crew for the whole house.</h2><p className="max-w-[26em] text-lg leading-relaxed text-soft">These are starting prices. You get the full price in writing before we pick up a tool.</p></div>
          <ul>
            {shell.services.map((s) => (
              <li key={s.key} className="border-t border-line last:border-b"><Link href={`/book?service=${s.key}`} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 lg:py-7"><span className="font-display text-2xl font-bold tracking-[-0.03em] group-hover:text-[#a8480f] lg:text-3xl">{s.label}</span><span className="font-semibold">from {money(s.from)}</span><span className="text-soft">{s.covers.map((x, i) => (i ? x.toLowerCase() : x)).join(', ')}</span><span className="link">Pick a time</span></Link></li>
            ))}
          </ul>
        </section>

        <section className="dark bg-night text-white">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-x-16 gap-y-12 px-5 py-16 sm:px-8 lg:grid-cols-[6fr_5fr] lg:px-12 lg:py-28">
            <figure className="lg:order-1"><div className="relative overflow-hidden rounded-box" style={{ background: 'linear-gradient(180deg, #cfdbe5, #eef2f5)' }}><House picked="plumbing" look="day" />
              <p className="absolute left-[44%] top-[84%] rounded-ctl bg-active px-3 py-2 text-sm font-semibold text-night sm:text-base">Water heater, 13 years</p><p className="absolute left-[30%] top-[20%] rounded-ctl bg-white px-3 py-2 text-sm font-semibold text-night sm:text-base">Roof, 9 years</p><p className="absolute left-[2%] top-[73%] rounded-ctl bg-white px-3 py-2 text-sm font-semibold text-night sm:text-base">Furnace, 6 years</p></div>
              <figcaption className="mt-3 text-sm text-mist">An example of the file we keep on your home.</figcaption></figure>
            <div className="flex flex-col gap-8 lg:order-2"><h2 className="text-4xl lg:text-[56px]">We remember your house, so you don&rsquo;t have to.</h2>
              <p className="max-w-[30em] text-lg leading-relaxed text-mist">What we fixed, when, and what it cost. How old your heater, roof and panel are, so a replacement is never a surprise. Whoever shows up next already knows.</p></div>
          </div>
        </section>

        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-x-20 gap-y-16 px-5 py-16 sm:px-8 lg:grid-cols-[2fr_3fr] lg:px-12 lg:py-28">
          <section id="area" className="flex flex-col items-start gap-4"><h2 className="text-4xl">Where we work</h2><p className="max-w-[28em] text-lg leading-relaxed text-soft">{shell.city} and nearby.{shell.zips.length > 0 && ` ZIP codes ${shell.zips.join(', ')}.`} Not sure? Call and ask.</p><a className="btn btn-night" href={`tel:${shell.phone}`}>Call {shell.phone}</a></section>
          <section id="questions"><h2 className="mb-6 text-4xl">Before you book</h2>
            {shell.questions.map((x) => <details key={x.q} name="faq" className="border-t border-line last:border-b"><summary className="py-5 text-lg font-semibold">{x.q}</summary><p className="max-w-[62ch] pb-6 leading-relaxed text-soft">{x.a}</p></details>)}</section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
