import { shell, type PartKey } from '@/shell.config';
/** The 3D object for a service. It's decoration, so screen readers skip it. */
export function Thing({ of, small, className }: { of: PartKey; small?: boolean; className?: string }) {
  return <img src={`/objects/${of}${small ? '-small' : ''}.webp`} alt="" width={small ? 200 : 1000} height={small ? 200 : 1000} decoding="async" className={className} />;
}
/** Sets the service's color and the text color that goes on it. */
export const tone = (key: PartKey) => { const s = shell.services.find((x) => x.key === key); return { '--c': s?.color ?? shell.colors.main, '--i': s?.ink ?? shell.colors.ink } as React.CSSProperties; };
