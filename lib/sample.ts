import type { Db } from './types.ts';
import { closed } from './slots.ts';
import { addDays } from './time.ts';
/** Made-up customers so the office has something in it. Dates are set around the day you first run it. */
export function sampleDb(t: string): Db {
  const workday = (n: number) => { let d = t; while (n > 0) { d = addDays(d, 1); if (!closed(d)) n--; } return d; };
  const h = (id: string, name: string, address: string, since: string, systems: Db['homes'][0]['systems'], notes = '') => ({ id, name, phone: `555-01${String(50 + Number(id.slice(1))).padStart(2, '0')}`, email: `${name.split(' ')[0].toLowerCase()}@example.com`, address, zip: '00501', since, notes, systems });
  const j = (id: string, homeId: string, service: Db['jobs'][0]['service'], title: string, date: string, start: number, end: number, crewId: string | null, status: Db['jobs'][0]['status'], price: number) => ({ id, homeId, service, title, date, start, end, crewId, status, price, notes: '' });
  return {
    homes: [
      h('h1', 'Maria Alvarez', '418 Birch Lane', addDays(t, -900), { plumbing: { what: 'Water heater, 13 years old', watch: 'The water heater is due.' }, air: { what: 'Gas furnace, 6 years old' }, electrical: { what: '200 amp panel, 2019' }, roof: { what: 'Shingle, about 9 years old' }, yard: { what: 'Front and back, 0.2 acres' } }, 'Side gate sticks. Dog is friendly.'),
      h('h2', 'Sam Brooks', '77 Mill Road', addDays(t, -400), { plumbing: { what: 'Copper pipes, original' } }),
      h('h3', 'Tina Whitfield', '9 Orchard Court', addDays(t, -120), { plumbing: { what: 'Two baths, one shutoff valve seized', watch: 'A shutoff valve is stuck.' } }),
      h('h4', 'Kevin Nguyen', '230 Harbor Street', addDays(t, -30), { electrical: { what: 'Panel upgraded for a car charger' } }),
      h('h5', 'Ruth Kaplan', '15 Quarry Hill', addDays(t, -700), { air: { what: 'Heat pump, 2 years old' } }),
      h('h6', 'Owen Dunn', '602 Fern Avenue', addDays(t, -60), { yard: { what: 'Corner lot, gate needs work' } }),
      h('h7', 'Isabel Reyes', '31 Station Road', addDays(t, -10), { air: { what: 'Furnace, 17 years old', watch: 'The furnace is on borrowed time.' } }),
    ],
    requests: [
      { id: 'r1', name: 'June Harper', phone: '555-0171', email: 'june@example.com', address: '88 Linden Way', zip: '00501', service: 'roof', note: 'Brown stain on the bedroom ceiling after the rain.', date: workday(1), window: 'early', status: 'new', at: new Date(Date.now() - 14 * 60000).toISOString() },
      { id: 'r2', name: 'Ken Sato', phone: '555-0172', email: 'ken@example.com', address: '5 Tanner Place', zip: '00544', service: 'electrical', note: 'One dead outlet in the kitchen.', date: workday(2), window: 'early', status: 'new', at: new Date(Date.now() - 3 * 3600000).toISOString() },
    ],
    jobs: [
      j('j1', 'h2', 'plumbing', 'Leaking faucet', t, 8, 10, 'devon', 'done', 14500),
      j('j2', 'h1', 'plumbing', 'Water heater', t, 10, 12, 'devon', 'working', 48000),
      j('j3', 'h3', 'plumbing', 'Toilet and shutoff valve', t, 13, 16, 'devon', 'scheduled', 21000),
      j('j4', 'h4', 'electrical', 'Car charger install', t, 9, 13, 'priya', 'working', 95000),
      j('j5', 'h5', 'air', 'Furnace tune-up', t, 8, 11, 'marcus', 'done', 8900),
      j('j6', 'h7', 'air', 'No heat', t, 12, 14, 'marcus', 'scheduled', 18000),
      j('j7', 'h6', 'yard', 'Fence gate and cleanup', t, 13, 16, 'lena', 'scheduled', 16000),
      j('j8', 'h1', 'roof', 'Gutter and flashing repair', addDays(t, -110), 9, 12, 'lena', 'done', 31000),
      j('j9', 'h1', 'air', 'Heat tune-up and filter', addDays(t, -290), 10, 11, 'marcus', 'done', 8900),
      j('j10', 'h1', 'electrical', 'Kitchen outlets replaced', addDays(t, -345), 13, 15, 'priya', 'done', 22000),
      j('j11', 'h5', 'air', 'Thermostat swap', workday(1), 10, 12, 'marcus', 'scheduled', 16500),
    ],
    quotes: [
      { id: 'q1', homeId: 'h1', service: 'plumbing', title: 'Replace the water heater', lines: [{ label: '50 gallon heater', amount: 98000 }, { label: 'Install and haul away', amount: 62000 }], status: 'sent', at: addDays(t, -1) },
      { id: 'q2', homeId: 'h7', service: 'air', title: 'New furnace', lines: [{ label: 'Furnace', amount: 310000 }, { label: 'Labor', amount: 120000 }], status: 'draft', at: t },
    ],
    invoices: [
      { id: 'i1', homeId: 'h2', jobId: 'j1', title: 'Leaking faucet', amount: 14500, status: 'paid', at: t, paidAt: t },
      { id: 'i2', homeId: 'h5', jobId: 'j5', title: 'Furnace tune-up', amount: 8900, status: 'open', at: t },
      { id: 'i3', homeId: 'h6', jobId: null, title: 'Spring cleanup', amount: 12000, status: 'open', at: addDays(t, -21) },
      { id: 'i4', homeId: 'h1', jobId: 'j8', title: 'Gutter and flashing repair', amount: 31000, status: 'paid', at: addDays(t, -110), paidAt: addDays(t, -108) },
    ],
  };
}
export const emptyDb = (): Db => ({ homes: [], requests: [], jobs: [], quotes: [], invoices: [] });
