import type { Metadata } from 'next';
import { shell, type PartKey } from '@/shell.config';
import { load } from '@/lib/store';
import { nextDays } from '@/lib/slots';
import { today } from '@/lib/time';
import { SiteFooter, SiteHeader } from '@/components/chrome';
import { BookForm } from './form';
export const metadata: Metadata = { title: 'Pick a time' };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams, db = await load(), t = today();
  const days = Object.fromEntries(shell.services.map((s) => [s.key, nextDays(db, s.key, t)]));
  const service = (shell.services.find((s) => s.key === q.service) ?? shell.services[0]).key as PartKey;
  const pick = typeof q.date === 'string' && typeof q.window === 'string' ? { date: q.date, window: q.window } : null;
  return <><SiteHeader /><main><BookForm days={days} service={service} pick={pick} /></main><SiteFooter /></>;
}
