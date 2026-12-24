import Link from 'next/link';
import { shell } from '@/shell.config';
import { load } from '@/lib/store';
import { officeMode, requireOffice } from '@/lib/auth';
import { logout } from '@/app/office/actions';
import { OfficeNav } from './office-nav';
/** Checks sign-in, then draws the frame every office screen sits in. */
export async function Office({ title, sub, action, children }: { title: string; sub?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  await requireOffice();
  const db = await load();
  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[216px_minmax(0,1fr)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-white focus:p-3">Skip to the page</a>
      <div className="dark flex flex-col gap-3 bg-night px-4 py-4 text-white lg:gap-6 lg:py-6">
        <Link href="/office" className="px-3 font-display text-xl font-bold tracking-[-0.03em]">{shell.name}</Link>
        <OfficeNav waiting={db.requests.filter((r) => r.status === 'new').length} />
        <div className="mt-auto hidden flex-col gap-3 px-3 text-sm leading-relaxed text-mist lg:flex">
          {shell.sample && <p>Sample customers. Turn them off in shell.config.ts.</p>}
          <Link className="link" href="/">See the website</Link>
          {officeMode() === 'locked' ? <form action={logout}><button className="link">Sign out</button></form> : <p>No password on this computer. A live site needs one.</p>}
        </div>
      </div>
      <main id="main" className="flex min-w-0 flex-col gap-6 px-4 py-6 sm:px-7 lg:px-8 lg:py-8">
        <header className="flex flex-wrap items-end gap-x-6 gap-y-4"><div className="mr-auto min-w-0">{sub && <div className="mb-1.5 text-[15px] text-soft">{sub}</div>}<h1 className="text-[32px] lg:text-[42px]">{title}</h1></div>{action}</header>
        {children}
      </main>
    </div>
  );
}
export function Empty({ title, body }: { title: string; body: string }) { return <div className="rounded-box bg-white p-8"><h2 className="text-2xl">{title}</h2><p className="mt-2 text-soft">{body}</p></div>; }
