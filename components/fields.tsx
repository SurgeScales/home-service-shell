import { shell } from '@/shell.config';
import type { Job } from '@/lib/types';
import { clock } from '@/lib/time';
export const CrewPick = ({ value, service, none }: { value?: string | null; service?: string; none?: string }) => <select name="crewId" className="field" defaultValue={value ?? ''} aria-label="Who is going">{none !== undefined && <option value="">{none}</option>}{[...shell.crew].sort((a, b) => Number(b.does.includes(service as never)) - Number(a.does.includes(service as never))).map((c) => <option key={c.id} value={c.id}>{c.name}{service && !c.does.includes(service as never) ? ' (not their trade)' : ''}</option>)}</select>;
export const ServicePick = ({ value }: { value?: string }) => <select name="service" className="field" defaultValue={value}>{shell.services.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select>;
const hours = Array.from({ length: 29 }, (_, i) => 6 + i / 2);
const Hour = ({ name, value }: { name: string; value: number }) => <select name={name} className="field" defaultValue={value}>{hours.map((h) => <option key={h} value={h}>{clock(h)} {h < 12 ? 'am' : 'pm'}</option>)}</select>;
export function JobFields({ job, homeId, date }: { job?: Job; homeId: string; date: string }) {
  return (<>
    {job && <input type="hidden" name="id" value={job.id} />}<input type="hidden" name="homeId" value={homeId} />
    <label className="lab">What&rsquo;s the job?<input name="title" className="field" defaultValue={job?.title} maxLength={80} required /></label>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><label className="lab">Service<ServicePick value={job?.service} /></label><label className="lab">Price<input name="price" className="field" inputMode="decimal" defaultValue={job ? (job.price / 100).toFixed(job.price % 100 ? 2 : 0) : ''} required /></label></div>
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3"><label className="lab max-sm:col-span-2">Day<input name="date" type="date" className="field" defaultValue={job?.date ?? date} required /></label><label className="lab">From<Hour name="start" value={job?.start ?? 8} /></label><label className="lab">To<Hour name="end" value={job?.end ?? 10} /></label></div>
    <label className="lab">Who&rsquo;s going?<CrewPick value={job?.crewId} service={job?.service} none="Decide later" /></label>
    <label className="lab">Notes for the crew<textarea name="notes" className="field" defaultValue={job?.notes} maxLength={2000} /></label>
  </>);
}
