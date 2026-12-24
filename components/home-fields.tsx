import type { Home } from '@/lib/types';
export const HomeFields = ({ h }: { h?: Home }) => (<>
  {h && <input type="hidden" name="id" value={h.id} />}
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><label className="lab">Name<input name="name" className="field" defaultValue={h?.name} required /></label><label className="lab">Phone<input name="phone" type="tel" className="field" defaultValue={h?.phone} required /></label></div>
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_120px]"><label className="lab">Address<input name="address" className="field" defaultValue={h?.address} required /></label><label className="lab">ZIP<input name="zip" inputMode="numeric" maxLength={5} className="field" defaultValue={h?.zip} /></label></div>
  <label className="lab">Email<input name="email" type="email" className="field" defaultValue={h?.email} /></label>
  <label className="lab">Good to know before a visit<textarea name="notes" className="field" defaultValue={h?.notes} /></label>
</>);
