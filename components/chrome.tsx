import Link from 'next/link';
import { shell } from '@/shell.config';
export function SiteHeader() {
  return (
    <header className="dark bg-night text-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-8 gap-y-1 px-5 py-4 sm:px-8 lg:px-12">
        <Link href="/" className="mr-auto font-display text-[23px] font-bold tracking-[-0.03em]">{shell.name}</Link>
        <nav aria-label="Main" className="hidden gap-7 md:flex"><Link className="py-2 hover:text-glow" href="/#services">Services</Link><Link className="py-2 hover:text-glow" href="/#area">Where we work</Link><Link className="py-2 hover:text-glow" href="/#questions">Questions</Link></nav>
        <a href={`tel:${shell.phone}`} className="inline-flex min-h-11 items-center rounded-ctl border border-white/40 px-4 font-semibold hover:border-white">Call {shell.phone}</a>
      </div>
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="dark bg-night text-mist">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-8 px-5 py-12 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-2"><p className="font-display text-3xl font-bold tracking-[-0.03em] text-white">{shell.name}</p><p><a className="link" href={`tel:${shell.phone}`}>{shell.phone}</a></p><p><a className="link" href={`mailto:${shell.email}`}>{shell.email}</a></p></div>
        <p className="text-sm">&copy; {new Date().getFullYear()} {shell.legalName}</p>
      </div>
    </footer>
  );
}
