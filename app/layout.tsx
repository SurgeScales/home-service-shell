import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';
import './globals.css';
import { shell } from '@/shell.config';

export const metadata: Metadata = {
  title: { default: `${shell.name}, home repairs in ${shell.city}`, template: `%s, ${shell.name}` },
  description: `${shell.services.map((s) => s.label.toLowerCase()).join(', ')} in ${shell.city}. See a starting price and book an open time online.`,
};
export const viewport: Viewport = { themeColor: shell.colors.night };

export default function Layout({ children }: { children: React.ReactNode }) {
  const c = shell.colors;
  const vars = { '--night': c.night, '--dusk': c.dusk, '--horizon': c.horizon, '--glow': c.glow, '--active': c.active, '--paper': c.paper } as React.CSSProperties;
  return <html lang="en" style={vars}><body>{children}</body></html>;
}
