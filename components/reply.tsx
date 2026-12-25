'use client';
import { useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { emailLink, textLink } from '@/lib/links';
import type { Draft } from '@/lib/types';
/** Goes inside the form that asks for a draft. The AI can take a few seconds, so it says it's working. */
export function DraftButton({ again }: { again: boolean }) {
  const { pending } = useFormStatus();
  return <button className={again ? 'link py-2' : 'btn btn-line'}>{pending ? 'Writing a draft' : again ? 'Replace with a new draft' : 'Draft a reply'}</button>;
}
/** The draft, ready to edit. Changes stay on this screen. Nothing here sends anything. */
export function Reply({ draft, phone, email, subject }: { draft: Draft; phone: string; email: string; subject: string }) {
  const [text, setText] = useState(draft.text), [said, setSaid] = useState(''), box = useRef<HTMLTextAreaElement>(null);
  const sms = textLink(phone, text), mail = emailLink(email, subject, text);
  async function copy() {
    try { await navigator.clipboard.writeText(text); setSaid('Copied.'); }
    catch { box.current?.select(); setSaid("Your browser won't let us copy. The text is selected, so copy it yourself."); }
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-lg">{draft.flag}</p>
      <label className="lab">Your reply<textarea ref={box} className="field field-sizing-content font-normal leading-relaxed" rows={7} value={text} onChange={(e) => { setText(e.target.value); setSaid(''); }} /></label>
      <p className="text-soft">{draft.from}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-line" onClick={copy}>Copy</button>
        {sms && <a className="btn btn-line" href={sms}>Open in texts</a>}
        {mail && <a className="btn btn-line" href={mail}>Open in email</a>}
        <p role="status" className="text-[15px] font-semibold text-soft">{said}</p>
      </div>
    </div>
  );
}
