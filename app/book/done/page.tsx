import type { Metadata } from 'next';
import Link from 'next/link';
import { shell } from '@/shell.config';
import { isDate, longDay } from '@/lib/time';
import { SiteHeader } from '@/components/chrome';
import { Thing, tone } from '@/components/object';
export const metadata: Metadata = { title: 'Your time is held', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams, w = shell.windows.find((x) => x.id === q.window), s = shell.services.find((x) => x.key === q.service) ?? shell.services[0];
  return (<div className="min-h-dvh" style={{ ...tone(s.key), background: 'var(--c)', color: 'var(--i)', '--focus': 'var(--i)' } as React.CSSProperties}><SiteHeader /><main className="grid grid-cols-1 items-center gap-10 px-[18px] pb-12 pt-6 md:px-8 lg:grid-cols-[7fr_5fr]">
    <div className="flex flex-col items-start gap-7"><h1 className="wide text-[56px] leading-[0.88] md:text-[min(9vw,132px)]">{isDate(q.date) && w ? `See you ${longDay(q.date)}, ${w.label}.` : 'We have your request.'}</h1>
      <p className="max-w-[30em] text-lg font-medium leading-snug">Your time is held. Someone from our office will check the details and contact you to confirm. To change anything, call {shell.phone}.</p><Link className="btn" style={{ background: 'var(--i)', color: 'var(--c)' }} href="/">Back to the front page</Link></div>
    <Thing of={s.key} className="settle mx-auto w-full max-w-[620px]" /></main></div>);
}
