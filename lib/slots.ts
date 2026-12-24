import { shell, type PartKey } from '../shell.config.ts';
import type { Db } from './types.ts';
import { addDays, weekday } from './time.ts';

const overlap = (a: number, b: number, c: number, d: number) => a < d && c < b;
export const closed = (d: string) => shell.closedDays.includes(weekday(d)) || shell.closedDates.includes(d);
const able = (s: PartKey) => shell.crew.filter((c) => c.does.includes(s));

export const crewFree = (db: Db, crewId: string, date: string, start: number, end: number, ignoreJob?: string) =>
  !db.jobs.some((j) => j.id !== ignoreJob && j.crewId === crewId && j.date === date && overlap(j.start, j.end, start, end));

/** A window is open when someone who does this work is free and not already promised to a waiting customer. */
export function isOpen(db: Db, service: PartKey, date: string, windowId: string, from: string) {
  const w = shell.windows.find((x) => x.id === windowId);
  if (!w || date < from || closed(date)) return false;
  const crew = able(service);
  const free = crew.filter((c) => crewFree(db, c.id, date, w.start, w.end)).length;
  const shares = (s: PartKey) => able(s).some((c) => crew.includes(c));
  const waiting =
    db.requests.filter((r) => { const rw = shell.windows.find((x) => x.id === r.window); return r.status === 'new' && r.date === date && rw && overlap(rw.start, rw.end, w.start, w.end) && shares(r.service); }).length +
    db.jobs.filter((j) => !j.crewId && j.status !== 'done' && j.date === date && overlap(j.start, j.end, w.start, w.end) && shares(j.service)).length;
  return free > waiting;
}

export type Day = { date: string; open: { id: string; label: string; free: boolean }[] };
/** The next few working days, starting tomorrow. */
export function nextDays(db: Db, service: PartKey, today: string, count = 6): Day[] {
  const out: Day[] = [];
  const first = addDays(today, 1);
  for (let i = 0; out.length < count && i < 30; i++) {
    const date = addDays(first, i);
    if (closed(date)) continue;
    out.push({ date, open: shell.windows.map((w) => ({ id: w.id, label: w.label, free: isOpen(db, service, date, w.id, first) })) });
  }
  return out;
}
export const firstOpen = (days: Day[]) => { for (const d of days) { const w = d.open.find((x) => x.free); if (w) return { date: d.date, window: w.id, label: w.label }; } return null; };
