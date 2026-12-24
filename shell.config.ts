/**
 * Everything you change to make this yours.
 * Name, colors, services, prices, crew, hours and service area all live here.
 */
export type PartKey = 'roof' | 'air' | 'plumbing' | 'electrical' | 'yard';

export type Service = {
  key: PartKey; // the part of the house it lights up
  label: string; // short name on the house
  from: number; // starting price in cents
  detail: string;
  covers: string[];
};

export const shell = {
  name: 'Hollis Home',
  legalName: 'Hollis Home Services LLC',
  phone: '555-0142',
  email: 'hello@example.com',
  city: 'Maple Falls',
  timezone: 'America/New_York',

  /** Shows "sample business" notes on the site and loads sample customers. Set to false when it's really yours. */
  sample: true,

  colors: {
    night: '#14263a', // dark surfaces and text
    dusk: '#1f3d59',
    horizon: '#b98a68',
    glow: '#ffc764', // main buttons
    active: '#ff8a3d', // the part of the house that's picked
    paper: '#e9edf0', // office background
  },

  /** ZIP codes you serve. Leave the list empty to accept any. */
  zips: ['00501', '00544', '06390'],
  /** 0 is Sunday, 6 is Saturday. */
  closedDays: [0],
  /** Holidays and days off, as YYYY-MM-DD. */
  closedDates: ['2026-12-25', '2027-01-01'] as string[],
  /** Arrival windows customers can pick, in 24-hour time. */
  windows: [
    { id: 'early', label: '8 to 10', start: 8, end: 10 },
    { id: 'morning', label: '10 to 12', start: 10, end: 12 },
    { id: 'afternoon', label: '1 to 3', start: 13, end: 15 },
    { id: 'late', label: '3 to 5', start: 15, end: 17 },
  ],

  /** Remove a service and its part of the house stops being tappable. */
  services: [
    { key: 'plumbing', label: 'Plumbing', from: 12000, detail: 'Leaks, clogs, water heaters and fixtures. The visit fee comes off the repair.', covers: ['Leaks and clogs', 'Water heaters', 'Faucets and toilets'] },
    { key: 'air', label: 'Heat and air', from: 8900, detail: 'No heat, weak airflow or a yearly tune-up.', covers: ['No heat or cooling', 'Tune-ups', 'Thermostats'] },
    { key: 'electrical', label: 'Electrical', from: 14000, detail: 'Dead outlets, panels, lights and car chargers.', covers: ['Outlets and switches', 'Panels', 'Car chargers'] },
    { key: 'roof', label: 'Roof', from: 24000, detail: 'Leaks, lifted shingles and flashing. You get photos before any work starts.', covers: ['Leaks', 'Shingles', 'Gutters and flashing'] },
    { key: 'yard', label: 'Yard', from: 5500, detail: 'Mowing, cleanup and planting, one time or every week.', covers: ['Mowing', 'Cleanup', 'Planting'] },
  ] satisfies Service[] as Service[],

  /** Who does the work, and which services each person can take. */
  crew: [
    { id: 'devon', name: 'Devon', does: ['plumbing'] },
    { id: 'priya', name: 'Priya', does: ['electrical'] },
    { id: 'marcus', name: 'Marcus', does: ['air', 'plumbing'] },
    { id: 'lena', name: 'Lena', does: ['roof', 'yard'] },
  ] as { id: string; name: string; does: PartKey[] }[],

  questions: [
    { q: 'Is the price on the house the final price?', a: 'It is where that kind of job starts. You get the full price in writing before any work begins.' },
    { q: 'What happens after I book?', a: 'We check the details and call or text you to confirm. Your time is held until then.' },
    { q: 'Can I change my time?', a: 'Yes. Call us and we will move it.' },
  ],
};
export type Shell = typeof shell;
