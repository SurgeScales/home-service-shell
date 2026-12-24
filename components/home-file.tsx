'use client';
import { useState } from 'react';
import { shell, type PartKey } from '@/shell.config';
import type { System } from '@/lib/types';
import { saveSystem } from '@/app/office/actions';
import { Act } from './act';
import { House } from './house';
export function HomeFile({ homeId, systems, last }: { homeId: string; systems: Partial<Record<PartKey, System>>; last: Partial<Record<PartKey, string>> }) {
  const [key, setKey] = useState<PartKey>(shell.services.find((s) => systems[s.key]?.watch)?.key ?? shell.services[0].key);
  const cur = systems[key], label = shell.services.find((s) => s.key === key)?.label;
  return (
    <section aria-label="The house" className="overflow-hidden rounded-box bg-white">
      <div className="px-6 pt-4" style={{ background: 'linear-gradient(180deg, #cfdbe5, #eef2f5)' }}><div className="mx-auto max-w-[520px]"><House picked={key} look="day" /></div></div>
      <div className="p-3 sm:px-5">{shell.services.map((s) => { const on = s.key === key, sys = systems[s.key]; return (
        <button key={s.key} type="button" aria-pressed={on} onClick={() => setKey(s.key)} className={`grid w-full grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 rounded-ctl px-3 py-3.5 text-left sm:grid-cols-[130px_1fr_auto] ${on ? 'bg-[#fff0e2]' : 'hover:bg-paper'}`}><strong>{s.label}</strong><span className="max-sm:order-3 max-sm:col-span-2">{sys?.what || 'Nothing on file yet'}</span><span className="text-soft">{last[s.key] ?? 'No visits'}</span></button>); })}</div>
      <details className="border-t border-line px-6 py-4"><summary className="py-1 font-semibold">Update {label?.toLowerCase()}</summary>
        <Act key={key} action={saveSystem} className="mt-3 flex flex-col gap-4"><input type="hidden" name="homeId" value={homeId} /><input type="hidden" name="service" value={key} /><label className="lab">What&rsquo;s there and how old<input name="what" className="field" defaultValue={cur?.what} maxLength={120} /></label><label className="lab">Anything to watch? Shows as the headline<input name="watch" className="field" defaultValue={cur?.watch} maxLength={80} /></label><button className="btn btn-night self-start">Save</button></Act></details>
    </section>
  );
}
