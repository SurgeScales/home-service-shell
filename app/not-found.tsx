import Link from 'next/link';
import { SiteHeader } from '@/components/chrome';
import { Thing, tone } from '@/components/object';
import { shell } from '@/shell.config';
export default function NotFound() { const k = shell.services.at(-1)!.key; return <div className="min-h-dvh" style={{ ...tone(k), background: 'var(--c)', color: 'var(--i)' }}><SiteHeader /><main className="grid items-center gap-8 px-[18px] py-12 md:px-8 lg:grid-cols-2"><div className="flex flex-col items-start gap-6"><h1 className="wide text-[64px] leading-[0.85] md:text-[130px]">This page broke.</h1><p className="text-lg font-medium">It doesn&rsquo;t exist, or it moved. The rest of the site works.</p><Link className="btn btn-ink" href="/">Go to the front page</Link></div><Thing of={k} className="mx-auto w-full max-w-[560px]" /></main></div>; }
