import type { Metadata } from 'next';
import Link from 'next/link';
import { shell } from '@/shell.config';
import { isDate, longDay } from '@/lib/time';
import { SiteHeader } from '@/components/chrome';
import { House } from '@/components/house';
export const metadata: Metadata = { title: 'Your time is held', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams, w = shell.windows.find((x) => x.id === q.window), s = shell.services.find((x) => x.key === q.service);
  return (<><SiteHeader /><main className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:py-24">
    <div className="flex flex-col gap-6"><h1 className="text-[42px] lg:text-6xl">{isDate(q.date) && w ? `We've got you down for ${longDay(q.date)}, ${w.label}.` : 'Thanks, we have your request.'}</h1>
      <p className="max-w-[34em] text-lg leading-relaxed text-soft">Someone from our office will check the details and contact you to confirm. If you need to change anything, call {shell.phone}.</p><Link className="btn btn-night self-start" href="/">Back to the house</Link></div>
    <House picked={s?.key ?? null} look="day" /></main></>);
}
