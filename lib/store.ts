import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import postgres from 'postgres';
import { shell } from '@/shell.config';
import type { Db } from './types';
import { emptyDb, sampleDb } from './sample';
import { today } from './time';

/**
 * Where the data lives. With DATABASE_URL it's one row in Postgres, locked while it changes.
 * Without it, a file on this computer. That suits one small business.
 * If you outgrow it, this is the only file to replace.
 */
const FILE = path.join(process.cwd(), '.data', 'db.json');
const first = () => (shell.sample ? sampleDb(today()) : emptyDb());
const g = globalThis as unknown as { sql?: postgres.Sql; ready?: Promise<unknown>; queue?: Promise<unknown> };

async function sql() {
  g.sql ??= postgres(process.env.DATABASE_URL!, { max: 3, prepare: false });
  const s = g.sql;
  g.ready ??= (async () => {
    await s`create table if not exists shell_data (id int primary key, body jsonb not null)`;
    await s`insert into shell_data (id, body) values (1, ${s.json(first() as never)}) on conflict do nothing`;
  })().catch((e) => { g.ready = undefined; throw e; });
  await g.ready;
  return s;
}
function guard() {
  if (process.env.VERCEL && !process.env.DATABASE_URL) throw new Error('Set DATABASE_URL. A hosted site has no disk to keep bookings on.');
}
async function readFile(): Promise<Db> {
  try { return JSON.parse(await fs.readFile(FILE, 'utf8')); }
  catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
    const db = first(); await writeFile(db); return db;
  }
}
async function writeFile(db: Db) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db)); await fs.rename(tmp, FILE);
}
/** File reads and writes take turns, so two bookings can't overwrite each other. */
function turn<T>(fn: () => Promise<T>): Promise<T> {
  const run = (g.queue ?? Promise.resolve()).then(fn, fn);
  g.queue = run.catch(() => {});
  return run;
}
export async function load(): Promise<Db> {
  guard();
  if (!process.env.DATABASE_URL) return turn(readFile);
  const s = await sql();
  const [row] = await s<{ body: Db }[]>`select body from shell_data where id = 1`;
  return row.body;
}
/** Change the data. Return a string to stop without saving; it's the message the person sees. */
export async function change(fn: (db: Db) => string | void): Promise<string | null> {
  guard();
  if (!process.env.DATABASE_URL) return turn(async () => { const db = await readFile(); const stop = fn(db); if (stop) return stop; await writeFile(db); return null; });
  const s = await sql();
  return s.begin(async (t) => {
    const [row] = await t<{ body: Db }[]>`select body from shell_data where id = 1 for update`;
    const stop = fn(row.body); if (stop) return stop;
    await t`update shell_data set body = ${t.json(row.body as never)} where id = 1`;
    return null;
  }) as Promise<string | null>;
}
export const newId = (p: string) => p + crypto.randomUUID().slice(0, 13).replace('-', '');
