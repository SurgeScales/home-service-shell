'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { shell, type PartKey } from '@/shell.config';
import { change, newId } from '@/lib/store';
import { isOpen } from '@/lib/slots';
import { addDays, isDate, today } from '@/lib/time';

export type BookState = { error?: string; field?: string };
const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? '').trim().slice(0, max);

export async function book(_: BookState, f: FormData): Promise<BookState> {
  if (text(f, 'website', 50)) redirect('/book/done'); // hidden field that only bots fill in
  const service = text(f, 'service', 20) as PartKey, date = text(f, 'date', 10), window = text(f, 'window', 20);
  const name = text(f, 'name', 80), phone = text(f, 'phone', 30), email = text(f, 'email', 120), address = text(f, 'address', 160), zip = text(f, 'zip', 5), note = text(f, 'note', 1000);
  if (!shell.services.some((s) => s.key === service)) return { error: 'Pick what needs work.', field: 'service' };
  if (!isDate(date) || !shell.windows.some((w) => w.id === window)) return { error: 'Pick a time.', field: 'time' };
  if (!name) return { error: 'Add your name.', field: 'name' };
  if (phone.replace(/\D/g, '').length < 7) return { error: 'Add a phone number we can reach you on.', field: 'phone' };
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return { error: 'That email looks off. Check it or leave it blank.', field: 'email' };
  if (!address) return { error: 'Add the address for the visit.', field: 'address' };
  if (!/^\d{5}$/.test(zip)) return { error: 'Add a five-digit ZIP code.', field: 'zip' };
  if (shell.zips.length && !shell.zips.includes(zip)) return { error: `We don't cover ${zip} yet. Call ${shell.phone} and we'll see what we can do.`, field: 'zip' };
  const stop = await change((db) => {
    if (date > addDays(today(), 60) || !isOpen(db, service, date, window, addDays(today(), 1))) return 'Someone just took that time. Pick another one.';
    db.requests.unshift({ id: newId('r'), name, phone, email, address, zip, service, note, date, window, status: 'new', at: new Date().toISOString() });
  });
  if (stop) { revalidatePath('/book'); return { error: stop, field: 'time' }; }
  redirect(`/book/done?date=${date}&window=${window}&service=${service}`);
}
