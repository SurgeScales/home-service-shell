import 'server-only';
import { createHmac, timingSafeEqual, createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const NAME = 'office';
const WEEK = 7 * 86400;
const live = process.env.NODE_ENV === 'production';
const secret = () => process.env.SESSION_SECRET || '';
const sign = (v: string) => createHmac('sha256', secret() + (process.env.OFFICE_PASSWORD || '')).update(v).digest('hex');
const same = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

/** open: no password needed (your own computer only). locked: needs one. unset: live site without its settings. */
export function officeMode(): 'open' | 'locked' | 'unset' {
  if (process.env.OFFICE_PASSWORD && secret().length >= 32) return 'locked';
  return live ? 'unset' : 'open';
}
export async function isIn() {
  const mode = officeMode();
  if (mode !== 'locked') return mode === 'open';
  const [exp, mac] = ((await cookies()).get(NAME)?.value ?? '').split('.');
  return !!exp && !!mac && same(mac, sign(exp)) && Number(exp) > Date.now() / 1000;
}
export async function requireOffice() { if (!(await isIn())) redirect('/office/login'); }
export async function signIn(password: string) {
  if (officeMode() !== 'locked' || !same(password, process.env.OFFICE_PASSWORD!)) return false;
  const exp = String(Math.floor(Date.now() / 1000) + WEEK);
  (await cookies()).set(NAME, `${exp}.${sign(exp)}`, { httpOnly: true, sameSite: 'lax', secure: live, path: '/', maxAge: WEEK });
  return true;
}
export async function signOut() { (await cookies()).delete(NAME); }
