import type { PartKey } from '../shell.config.ts';
export type System = { what: string; watch?: string };
export type Home = { id: string; name: string; phone: string; email: string; address: string; zip: string; since: string; notes: string; systems: Partial<Record<PartKey, System>> };
/** A first reply for the owner to read. `from` says who wrote it. */
export type Draft = { text: string; flag: string; from: string; at: string };
export type Request = { id: string; name: string; phone: string; email: string; address: string; zip: string; service: PartKey; note: string; date: string; window: string; status: 'new' | 'booked' | 'declined'; at: string; draft?: Draft; drafting?: number };
export type Job = { id: string; homeId: string; service: PartKey; title: string; date: string; start: number; end: number; crewId: string | null; status: 'scheduled' | 'working' | 'done'; price: number; notes: string };
export type Quote = { id: string; homeId: string; service: PartKey; title: string; lines: { label: string; amount: number }[]; status: 'draft' | 'sent' | 'accepted' | 'declined'; at: string };
export type Invoice = { id: string; homeId: string; jobId: string | null; title: string; amount: number; status: 'open' | 'paid'; at: string; paidAt?: string };
export type Db = { homes: Home[]; requests: Request[]; jobs: Job[]; quotes: Quote[]; invoices: Invoice[]; drafts?: { day: string; used: number } };
