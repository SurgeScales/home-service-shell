import Link from 'next/link';
import { shell } from '@/shell.config';
/** plain: takes the colors of the section it sits in. */
export function SiteHeader({ plain }: { plain?: boolean }) {
  return (
    <header className={`relative z-10 flex flex-wrap items-center gap-x-8 py-4 md:py-5 ${plain ? '' : 'px-[18px] md:px-8'}`}>
      <Link href="/" className="mr-auto text-[21px] font-[850] tracking-[-0.035em] [font-stretch:115%] md:text-2xl">{shell.name}</Link>
      <nav aria-label="Main" className="hidden gap-7 font-semibold lg:flex"><Link className="py-2 hover:underline" href="/#services">Prices</Link><Link className="py-2 hover:underline" href="/#area">Where we work</Link><Link className="py-2 hover:underline" href="/#questions">Questions</Link></nav>
      <a href={`tel:${shell.phone}`} className="py-2.5 font-bold hover:underline">Call {shell.phone}</a>
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="overflow-hidden bg-main px-[18px] pt-10 text-ink md:px-8 md:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6 font-semibold"><p className="flex flex-col gap-2 text-lg"><a className="link self-start" href={`tel:${shell.phone}`}>{shell.phone}</a><a className="link self-start" href={`mailto:${shell.email}`}>{shell.email}</a></p><p className="text-sm">&copy; {new Date().getFullYear()} {shell.legalName}</p></div>
      <p aria-hidden="true" className="wide -mb-[0.16em] mt-10 whitespace-nowrap leading-[0.95]" style={{ fontSize: `min(${(148 / shell.name.length).toFixed(1)}vw, 260px)` }}>{shell.name}</p>
    </footer>
  );
}
