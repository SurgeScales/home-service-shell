import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { shell } from '@/shell.config';
import { isIn, officeMode } from '@/lib/auth';
import { Act } from '@/components/act';
import { login } from '../actions';
export const metadata: Metadata = { title: 'Office', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default async function Page() {
  if (await isIn()) redirect('/office');
  const unset = officeMode() === 'unset';
  return <main className="grid min-h-dvh place-items-center bg-paper p-5"><div className="flex w-full max-w-[400px] flex-col gap-6 rounded-box bg-white p-8"><h1 className="text-4xl">{shell.name} office</h1>
    {unset ? <p className="leading-relaxed">The office is locked because this site has no password yet. Set OFFICE_PASSWORD and SESSION_SECRET (at least 32 characters), then restart it.</p>
      : <Act action={login} className="flex flex-col gap-4"><label className="lab">Password<input name="password" type="password" autoComplete="current-password" required className="field" /></label><button className="btn btn-night">Sign in</button></Act>}</div></main>;
}
