'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export function OfficeNav({ waiting }: { waiting: number }) {
  const path = usePathname();
  const items = [['/office', 'Day board'], ['/office/requests', 'Requests'], ['/office/homes', 'Homes'], ['/office/quotes', 'Quotes'], ['/office/money', 'Money']];
  return <nav aria-label="Office" className="flex gap-1 overflow-x-auto lg:flex-col">{items.map(([href, label]) => { const on = href === '/office' ? path === href || path.startsWith('/office/jobs') : path.startsWith(href); return <Link key={href} href={href} aria-current={on ? 'page' : undefined} className={`flex min-h-11 items-center justify-between gap-3 whitespace-nowrap rounded-ctl px-3 ${on ? 'bg-glow font-semibold text-night' : 'text-mist hover:text-white'}`}>{label}{href === '/office/requests' && waiting > 0 && <span>{waiting}</span>}</Link>; })}</nav>;
}
