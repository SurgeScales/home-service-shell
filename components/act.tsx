'use client';
import { useActionState } from 'react';
import type { State } from '@/app/office/actions';
/** A form that says what happened, in words, right where you pressed the button. */
export function Act({ action, children, className }: { action: (s: State, f: FormData) => Promise<State>; children: React.ReactNode; className?: string }) {
  const [s, run, busy] = useActionState<State, FormData>(action, {});
  return <form action={run} className={className}><fieldset disabled={busy} className="contents">{children}</fieldset>{(s.error || s.ok) && <p role={s.error ? 'alert' : 'status'} className={`w-full text-[15px] font-semibold ${s.error ? 'text-warn' : 'text-soft'}`}>{s.error ?? s.ok}</p>}</form>;
}
