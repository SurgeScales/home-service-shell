'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { shell, type PartKey } from '@/shell.config';
import { requireOffice, signIn, signOut } from '@/lib/auth';
import { change, newId } from '@/lib/store';
import { crewFree } from '@/lib/slots';
import { ask, AiError, hasKey } from '@/lib/ai';
import { buildPrompt, fromAi, spend, template } from '@/lib/draft';
import { cents, isDate, today } from '@/lib/time';
import type { Db, Request } from '@/lib/types';

export type State = { error?: string; ok?: string };
const text = (f: FormData, k: string, max = 200) => String(f.get(k) ?? '').trim().slice(0, max);
const isService = (v: string): v is PartKey => shell.services.some((s) => s.key === v);
const fresh = () => revalidatePath('/', 'layout');
const name = (id: string | null) => shell.crew.find((c) => c.id === id)?.name ?? 'That person';
/** Every change goes through here, so nothing in the office can be changed without being signed in. */
async function save(fn: (db: Db) => string | void, ok: string): Promise<State> {
  await requireOffice();
  const error = await change(fn);
  fresh();
  return error ? { error } : { ok };
}

export async function login(_: State, f: FormData): Promise<State> {
  if (!(await signIn(text(f, 'password')))) { await new Promise((r) => setTimeout(r, 800)); return { error: 'That password is wrong.' }; }
  redirect('/office');
}
export async function logout() { await signOut(); redirect('/office/login'); }

export async function takeRequest(_: State, f: FormData): Promise<State> {
  const id = text(f, 'id'), crewId = text(f, 'crewId');
  return save((db) => {
    const r = db.requests.find((x) => x.id === id && x.status === 'new'); if (!r) return 'This request was already handled.';
    const w = shell.windows.find((x) => x.id === r.window); if (!w) return 'That arrival window is no longer in your settings.';
    if (!shell.crew.some((c) => c.id === crewId)) return 'Pick who is going.';
    if (!crewFree(db, crewId, r.date, w.start, w.end)) return `${name(crewId)} is busy then. Pick someone else.`;
    const digits = (s: string) => s.replace(/\D/g, '');
    let h = db.homes.find((x) => digits(x.phone) === digits(r.phone) && x.address.toLowerCase() === r.address.toLowerCase());
    if (!h) { h = { id: newId('h'), name: r.name, phone: r.phone, email: r.email, address: r.address, zip: r.zip, since: today(), notes: '', systems: {} }; db.homes.unshift(h); }
    const s = shell.services.find((x) => x.key === r.service);
    db.jobs.push({ id: newId('j'), homeId: h.id, service: r.service, title: s?.label ?? 'Visit', date: r.date, start: w.start, end: w.end, crewId, status: 'scheduled', price: s?.from ?? 0, notes: r.note });
    r.status = 'booked';
  }, `Booked. ${name(crewId)} has it.`);
}
export async function declineRequest(_: State, f: FormData): Promise<State> {
  return save((db) => { const r = db.requests.find((x) => x.id === text(f, 'id') && x.status === 'new'); if (!r) return 'This request was already handled.'; r.status = 'declined'; }, 'Declined. The time is open again.');
}

/** Writes a first reply for the owner to read. It never sends it. */
export async function draftReply(_: State, f: FormData): Promise<State> {
  await requireOffice();
  const id = text(f, 'id'), seen = text(f, 'seen'), at = new Date().toISOString();
  const fallback = (r: Request, from: string) => { r.draft = { ...template(r), from, at }; delete r.drafting; };
  // Step one holds the request, so a double click or a second screen can't pay for the same draft twice.
  const held: { r?: Request } = {};
  const first = await save((db) => {
    const x = db.requests.find((q) => q.id === id && q.status === 'new'); if (!x) return 'This request was already handled.';
    if ((x.draft?.at ?? '') !== seen) return 'This one already has a new draft. Here it is.';
    if (x.drafting && Date.now() - x.drafting < 30_000) return 'A draft is already being written. Give it a few seconds.';
    if (!hasKey()) return fallback(x, 'Written from a template. Add an AI key for a smarter draft.');
    if (!spend(db)) return fallback(x, `You've used all ${shell.drafts.perDay} AI drafts for today, so this one is from a template.`);
    x.drafting = Date.now(); held.r = structuredClone(x);
  }, '');
  if (!held.r) return first;
  // Step two asks the AI with nothing locked, so bookings keep coming in while it writes.
  const asked = held.r;
  let made: ReturnType<typeof fromAi>, why = '';
  try { made = fromAi(await ask(buildPrompt(asked)), asked); if ('why' in made) why = `The AI's draft ${made.why}, so this one is from a template.`; }
  catch (e) {
    const slow = e instanceof Error && e.name === 'TimeoutError', reason = slow ? 'timed out' : e instanceof AiError ? e.message : e instanceof Error ? e.name : 'unknown';
    console.error(`Reply draft failed: ${reason}`); // never the error itself, it could hold what the customer wrote
    why = `${slow ? 'The AI took too long' : /40[13]/.test(reason) ? "Your AI key didn't work" : "The AI didn't answer"}, so this one is from a template.`;
    made = { why };
  }
  return save((db) => {
    const x = db.requests.find((q) => q.id === id && q.status === 'new'); if (!x) return 'This request was already handled.';
    if ('why' in made) return fallback(x, why);
    x.draft = { ...made, from: 'Written by AI. Read it before you send it.', at }; delete x.drafting;
  }, '');
}

export async function saveJob(_: State, f: FormData): Promise<State> {
  const id = text(f, 'id'), homeId = text(f, 'homeId'), service = text(f, 'service'), title = text(f, 'title', 80), date = text(f, 'date');
  const start = Number(f.get('start')), end = Number(f.get('end')), crewId = text(f, 'crewId') || null, price = cents(text(f, 'price')), notes = text(f, 'notes', 2000);
  await requireOffice();
  if (!title) return { error: 'Say what the job is.' };
  if (!isDate(date)) return { error: 'Pick a day.' };
  if (!(start >= 6 && end <= 20 && end > start)) return { error: 'The end time has to be after the start time.' };
  if (price === null) return { error: 'Add a price, like 120 or 120.50.' };
  if (!isService(service)) return { error: 'Pick a service.' };
  const jobId = id || newId('j');
  const res = await save((db) => {
    if (!db.homes.some((h) => h.id === homeId)) return 'That customer is gone.';
    if (crewId && !shell.crew.some((c) => c.id === crewId)) return 'Pick who is going.';
    if (crewId && !crewFree(db, crewId, date, start, end, id)) return `${name(crewId)} already has a job then.`;
    const next = { homeId, service, title, date, start, end, crewId, price, notes };
    if (!id) { db.jobs.push({ id: jobId, status: 'scheduled', ...next }); return; }
    const j = db.jobs.find((x) => x.id === id); if (!j) return 'That job is gone.';
    if (j.status === 'done') return 'This job is finished. Change the invoice instead.';
    Object.assign(j, next);
  }, 'Saved.');
  if (!id && !res.error) redirect(`/office/jobs/${jobId}`);
  return res;
}
export async function startJob(_: State, f: FormData): Promise<State> {
  return save((db) => { const j = db.jobs.find((x) => x.id === text(f, 'id')); if (!j || j.status !== 'scheduled') return 'This job already started.'; if (!j.crewId) return 'Pick who is going first.'; j.status = 'working'; }, 'Started.');
}
export async function finishJob(_: State, f: FormData): Promise<State> {
  return save((db) => {
    const j = db.jobs.find((x) => x.id === text(f, 'id')); if (!j || j.status === 'done') return 'This job is already finished.';
    j.status = 'done';
    db.invoices.unshift({ id: newId('i'), homeId: j.homeId, jobId: j.id, title: j.title, amount: j.price, status: 'open', at: today() });
  }, 'Finished. The invoice is in Money.');
}
export async function markPaid(_: State, f: FormData): Promise<State> {
  return save((db) => { const i = db.invoices.find((x) => x.id === text(f, 'id')); if (!i || i.status === 'paid') return 'This invoice is already paid.'; i.status = 'paid'; i.paidAt = today(); }, 'Marked paid.');
}

export async function saveSystem(_: State, f: FormData): Promise<State> {
  const service = text(f, 'service'), what = text(f, 'what', 120), watch = text(f, 'watch', 80);
  if (!isService(service)) return { error: 'Pick a part of the house.' };
  return save((db) => { const h = db.homes.find((x) => x.id === text(f, 'homeId')); if (!h) return 'That customer is gone.'; if (what || watch) h.systems[service] = { what, ...(watch ? { watch } : {}) }; else delete h.systems[service]; }, 'Saved.');
}
export async function saveHome(_: State, f: FormData): Promise<State> {
  const id = text(f, 'id'), n = text(f, 'name', 80), phone = text(f, 'phone', 30), address = text(f, 'address', 160);
  await requireOffice();
  if (!n || !phone || !address) return { error: 'A customer needs a name, phone and address.' };
  const next = { name: n, phone, address, email: text(f, 'email', 120), zip: text(f, 'zip', 5), notes: text(f, 'notes', 2000) }, homeId = id || newId('h');
  const res = await save((db) => {
    if (!id) { db.homes.unshift({ id: homeId, since: today(), systems: {}, ...next }); return; }
    const h = db.homes.find((x) => x.id === id); if (!h) return 'That customer is gone.'; Object.assign(h, next);
  }, 'Saved.');
  if (!id && !res.error) redirect(`/office/homes/${homeId}`);
  return res;
}

export async function saveQuote(_: State, f: FormData): Promise<State> {
  const homeId = text(f, 'homeId'), service = text(f, 'service'), title = text(f, 'title', 80);
  if (!title) return { error: 'Say what the quote is for.' };
  if (!isService(service)) return { error: 'Pick a service.' };
  const labels = f.getAll('label').map(String), amounts = f.getAll('amount').map(String), lines: { label: string; amount: number }[] = [];
  for (let i = 0; i < Math.min(labels.length, 20); i++) {
    const label = labels[i].trim().slice(0, 120), raw = (amounts[i] ?? '').trim(); if (!label && !raw) continue;
    const amount = cents(raw); if (!label || amount === null) return { error: `Line ${i + 1} needs a name and a price.` };
    lines.push({ label, amount });
  }
  if (!lines.length) return { error: 'Add at least one line.' };
  return save((db) => { if (!db.homes.some((h) => h.id === homeId)) return 'Pick a customer.'; db.quotes.unshift({ id: newId('q'), homeId, service, title, lines, status: 'draft', at: today() }); }, 'Quote saved as a draft.');
}
export async function moveQuote(_: State, f: FormData): Promise<State> {
  const to = text(f, 'to');
  return save((db) => {
    const q = db.quotes.find((x) => x.id === text(f, 'id')); if (!q) return 'That quote is gone.';
    if (to === 'sent' && q.status === 'draft') q.status = 'sent';
    else if (to === 'declined' && q.status === 'sent') q.status = 'declined';
    else if (to === 'accepted' && q.status === 'sent') {
      q.status = 'accepted';
      db.jobs.push({ id: newId('j'), homeId: q.homeId, service: q.service, title: q.title, date: today(), start: shell.windows[0].start, end: shell.windows[0].end, crewId: null, status: 'scheduled', price: q.lines.reduce((a, l) => a + l.amount, 0), notes: 'From an accepted quote. Pick a day and a crew.' });
    } else return 'That quote already moved on.';
  }, to === 'accepted' ? 'Accepted. It is on the day board, waiting for a crew.' : 'Updated.');
}
