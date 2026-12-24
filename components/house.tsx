import type { PartKey } from '@/shell.config';

const OFF = {
  night: { roof: '#3d5468', air: '#b4c0ca', plumbing: '#7f97aa', electrical: '#93a3b0', yard: '#3f6350', heater: '#eef2f5', lawn: '#31503f', room: '#ffe2a6', room2: '#ffd27d', wall: '#f4f6f8', attic: '#dfe5ea', base: '#8fa0ae' },
  day: { roof: '#3d5468', air: '#b4c0ca', plumbing: '#9fb0be', electrical: '#9fb0be', yard: '#6f9a7f', heater: '#c9d3db', lawn: '#a9bfb1', room: '#e6ecf0', room2: '#dbe3e9', wall: '#ffffff', attic: '#f4f6f8', base: '#cbd5dd' },
};
/** At night only the rooms with the problem stay lit. */
const LIT: Record<PartKey, string[]> = { plumbing: ['bath', 'kitchen'], air: ['bed', 'bath'], electrical: ['bed', 'bath', 'kitchen', 'hall'], roof: [], yard: [] };
/** The house. One drawing for the website at night and the office by day. The picked part takes the active color. */
export function House({ picked, look }: { picked: PartKey | null; look: 'night' | 'day' }) {
  const p = OFF[look];
  const c = (k: PartKey, off: string) => (k === picked ? 'var(--active)' : off);
  const room = (id: string) => (look === 'day' ? (id === 'hall' ? p.room2 : p.room) : !picked || LIT[picked].includes(id) ? 'url(#lamp)' : '#2a4058');
  const run = picked === 'plumbing' ? 'run' : undefined;
  return (
    <svg viewBox="40 60 800 660" className="house block h-auto w-full" aria-hidden="true">
      <defs><linearGradient id="lamp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffedc4" /><stop offset="1" stopColor="#f7be5e" /></linearGradient><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26" /></filter></defs>
      {look === 'night' && <><circle cx="716" cy="128" r="32" fill="#f3ead8" /><g fill="#23384a"><path d="M742 604V470" stroke="#23384a" strokeWidth="12" /><circle cx="742" cy="430" r="66" /><circle cx="790" cy="470" r="44" /><circle cx="700" cy="472" r="40" /></g></>}
      <path d={look === 'night' ? 'M40 720C80 646 140 612 240 612L860 600V720Z' : 'M40 720C80 646 140 612 240 612L660 606C760 606 810 660 840 720Z'} fill={picked === 'yard' ? c('yard', p.lawn) : p.lawn} />
      <rect x="150" y="616" width="470" height="80" fill={p.base} />
      {look === 'night' && picked && LIT[picked].length > 0 && <ellipse cx="385" cy="450" rx="290" ry="180" fill="#ffb347" opacity="0.32" filter="url(#soft)" />}
      <rect x="150" y="286" width="470" height="330" fill={p.wall} />
      <path d="M112 294L385 96L658 294Z" fill={look === 'night' && picked === 'roof' ? 'url(#lamp)' : p.attic} />
      <path d="M96 300L385 86L674 300" fill="none" stroke={c('roof', p.roof)} strokeWidth="24" strokeLinejoin="round" strokeLinecap="round" />
      <rect x="500" y="128" width="40" height="80" fill="#a9543f" />
      <rect x="168" y="304" width="208" height="140" fill={room('bed')} /><rect x="394" y="304" width="208" height="140" fill={room('bath')} /><rect x="168" y="462" width="262" height="140" fill={room('kitchen')} /><rect x="448" y="462" width="154" height="140" fill={room('hall')} />
      <g fill="#14263a" opacity={look === 'night' ? 0.16 : 0.05}><rect x="168" y="304" width="208" height="9" /><rect x="394" y="304" width="208" height="9" /><rect x="168" y="462" width="262" height="9" /><rect x="448" y="462" width="154" height="9" /></g>
      <g fill={look === 'night' ? '#c99a5b' : '#c3cdd6'}><rect x="190" y="396" width="110" height="34" rx="6" /><rect x="190" y="376" width="16" height="60" /><rect x="190" y="544" width="96" height="58" /><rect x="292" y="560" width="58" height="42" /></g>
      <g fill="#fff" stroke={look === 'day' ? '#b4c0ca' : 'none'} strokeWidth="2"><path d="M414 398H528C528 430 512 440 494 440H448C430 440 414 430 414 398Z" /><rect x="552" y="392" width="34" height="48" rx="6" /></g>
      <rect x="486" y="490" width="72" height="112" fill="var(--dusk)" /><circle cx="545" cy="548" r="5" fill="var(--glow)" />
      <rect x="196" y="628" width="56" height="62" rx="4" fill={c('air', '#5b6b78')} /><rect x="286" y="624" width="42" height="68" rx="18" fill={c('plumbing', p.heater)} />
      <g fill="none" strokeWidth="16" strokeLinejoin="round" stroke={c('air', p.air)}><path d="M224 628V606H440V270H214V304" /><path d="M440 270H574V304" /></g>
      <g fill="none" strokeWidth="7" strokeLinejoin="round" stroke={c('plumbing', p.plumbing)}><path className={run} d="M307 624V612H386V454H470V440" /><path className={run} d="M386 454H569V440" /><path d="M386 544H350" /></g>
      <g fill="none" strokeWidth="5" stroke={c('electrical', p.electrical)}><path d="M612 660V294H272V326" /><path d="M498 294V326" /><path d="M612 454H300V484" /></g>
      <g fill={c('electrical', look === 'night' ? '#fff' : p.electrical)}><circle cx="272" cy="334" r="11" /><circle cx="498" cy="334" r="11" /><circle cx="300" cy="492" r="11" /></g>
      <rect x="598" y="640" width="28" height="42" rx="3" fill={c('electrical', p.electrical)} />
      <g fill={picked === 'yard' ? '#4d7a5f' : p.yard}><circle cx="70" cy="606" r="30" /><circle cx="110" cy="616" r="24" /><circle cx="662" cy="606" r="22" /></g>
    </svg>
  );
}
