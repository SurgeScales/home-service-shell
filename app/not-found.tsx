import Link from 'next/link';
import { SiteHeader } from '@/components/chrome';
export default function NotFound() { return <><SiteHeader /><main className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-24 sm:px-8"><h1 className="text-5xl lg:text-7xl">Nobody lives here.</h1><p className="text-lg text-soft">That page doesn&rsquo;t exist, or it moved.</p><Link className="btn btn-night self-start" href="/">Go to the front door</Link></main></>; }
