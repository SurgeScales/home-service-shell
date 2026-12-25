import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/standard.css';
import './globals.css';
import { shell } from '@/shell.config';

export const metadata: Metadata = {
  title: { default: `${shell.name}, home repairs in ${shell.city}`, template: `%s, ${shell.name}` },
  description: `${shell.services.map((s) => s.label.toLowerCase()).join(', ')} in ${shell.city}. See a starting price and book an open time online.`,
};
export const viewport: Viewport = { themeColor: shell.services[0].color };

export default function Layout({ children }: { children: React.ReactNode }) {
  const c = shell.colors;
  return <html lang="en" data-scroll-behavior="smooth" style={{ '--ink': c.ink, '--main': c.main, '--paper': c.paper } as React.CSSProperties}><body>{children}</body></html>;
}
