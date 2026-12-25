'use client';
import { useState } from 'react';
import { shell, type PartKey } from '@/shell.config';
import type { System } from '@/lib/types';
import { saveSystem } from '@/app/office/actions';
import { Act } from './act';
import { Thing, tone } from './object';
export function HomeFile({ homeId, systems, last }: { homeId: string; systems: Partial<Record<PartKey, System>>; last: Partial<Record<PartKey, string>> }) {
  const [key, setKey] = useState<PartKey>(shell.services.find((s) => systems[s.key]?.watch)?.key ?? shell.services[0].key);
  const cur = systems[key], label = shell.services.find((s) => s.key === key)?.label;
  return (
    <section aria-label="The house" className="overflow-hidden rounded-box bg-white">
      <div className="grid grid-cols-[1fr_auto] items-center gap-4 px-6 py-3 transition-colors duration-300" style={{ ...tone(key), background: 'var(--c)', color: 'var(--i)' }}><div><p className="font-semibold">{label}</p><p className="wide mt-1 text-[30px] leading-[0.95] sm:text-[44px]">{cur?.what || 'Nothing on file yet'}</p></div><Thing key={key} of={key} className="settle size-32 sm:size-52" /></div>
      <div className="p-3 sm:px-5">{shell.services.map((s) => { const on = s.key === key, sys = systems[s.key]; return (
        <button key={s.key} type="button" aria-pressed={on} onClick={() => setKey(s.key)} className={`grid w-full grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 rounded-ctl px-3 py-3.5 text-left items-center sm:grid-cols-[170px_1fr_auto] ${on ? 'bg-paper font-semibold' : 'hover:bg-paper'}`}><strong className="flex items-center gap-2.5"><Thing of={s.key} small className="size-8 object-contain" />{s.label}</strong><span className="max-sm:order-3 max-sm:col-span-2">{sys?.what || 'Nothing on file yet'}</span><span className="text-soft">{last[s.key] ?? 'No visits'}</span></button>); })}</div>
      <details className="border-t border-line px-6 py-4"><summary className="py-1 font-semibold">Update {label?.toLowerCase()}</summary>
        <Act key={key} action={saveSystem} className="mt-3 flex flex-col gap-4"><input type="hidden" name="homeId" value={homeId} /><input type="hidden" name="service" value={key} /><label className="lab">What&rsquo;s there and how old<input name="what" className="field" defaultValue={cur?.what} maxLength={120} /></label><label className="lab">Anything to watch? Shows as the headline<input name="watch" className="field" defaultValue={cur?.watch} maxLength={80} /></label><button className="btn btn-ink self-start">Save</button></Act></details>
    </section>
  );
}
