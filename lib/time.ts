import { shell } from '../shell.config.ts';
const DAY = 86400000;
const at = (d: string) => new Date(`${d}T12:00:00Z`);
/** Today's date where the business is, as YYYY-MM-DD. */
export const today = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: shell.timezone }).format(now);
export const addDays = (d: string, n: number) => new Date(at(d).getTime() + n * DAY).toISOString().slice(0, 10);
export const weekday = (d: string) => at(d).getUTCDay();
const fmt = (o: Intl.DateTimeFormatOptions) => (d: string) => new Intl.DateTimeFormat('en-US', { ...o, timeZone: 'UTC' }).format(at(d));
export const longDay = fmt({ weekday: 'long', month: 'long', day: 'numeric' });
export const dayName = fmt({ weekday: 'long' });
export const shortDate = fmt({ month: 'short', day: 'numeric' });
export const monthYear = fmt({ month: 'short', year: 'numeric' });
export const isDate = (d: unknown): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(at(d).getTime()) && at(d).toISOString().slice(0, 10) === d;
/** Hours since midnight where the business is, 11:30 is 11.5. */
export const hourNow = (now = new Date()) => {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: shell.timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now).split(':').map(Number);
  return p[0] + p[1] / 60;
};
export const clock = (h: number) => { const m = Math.round((h % 1) * 60), x = Math.floor(h) % 12 || 12; return m ? `${x}:${String(m).padStart(2, '0')}` : String(x); };
export const money = (c: number) => (c / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: c % 100 ? 2 : 0 });
/** "120" or "$1,250.50" to cents. Returns null when it isn't a price. */
export const cents = (v: string) => { const s = v.replace(/[$,\s]/g, ''); return /^\d{1,7}(\.\d{1,2})?$/.test(s) ? Math.round(Number(s) * 100) : null; };
