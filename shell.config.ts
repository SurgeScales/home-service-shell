/**
 * Everything you change to make this yours.
 * Name, colors, services, prices, crew, hours and service area all live here.
 */
/** Each one has a 3D object in public/objects with the same name. */
export type PartKey = 'roof' | 'air' | 'plumbing' | 'electrical' | 'yard';

export type Service = {
  key: PartKey; // picks the object from public/objects
  label: string;
  from: number; // starting price in cents
  detail: string;
  covers: string[];
  color: string; // the whole first screen turns this color
  ink: string; // text on that color. Dark or white, whichever is easy to read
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
    ink: '#14110a', // text, dark sections and dark buttons
    main: '#ffcf1f', // main buttons on dark, and the footer
    paper: '#f1f1f3', // office background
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

  /** Remove a service and it leaves the site and the booking form. */
  services: [
    { key: 'plumbing', label: 'Plumbing', from: 12000, detail: 'Leaks, clogs, water heaters and fixtures. The visit fee comes off the repair.', covers: ['Leaks and clogs', 'Water heaters', 'Faucets and toilets'], color: '#ffcf1f', ink: '#14110a' },
    { key: 'air', label: 'Heat and air', from: 8900, detail: 'No heat, weak airflow or a yearly tune-up.', covers: ['No heat or cooling', 'Tune-ups', 'Thermostats'], color: '#ffa9c4', ink: '#14110a' },
    { key: 'electrical', label: 'Electrical', from: 14000, detail: 'Dead outlets, panels, lights and car chargers.', covers: ['Outlets and switches', 'Panels', 'Car chargers'], color: '#2447ff', ink: '#ffffff' },
    { key: 'roof', label: 'Roof', from: 24000, detail: 'Leaks, missing tiles and flashing. You get photos before any work starts.', covers: ['Leaks', 'Tiles and shingles', 'Gutters and flashing'], color: '#9ad7ff', ink: '#14110a' },
    { key: 'yard', label: 'Yard', from: 5500, detail: 'Mowing, cleanup and planting, one time or every week.', covers: ['Mowing', 'Cleanup', 'Planting'], color: '#c9b8ff', ink: '#14110a' },
  ] satisfies Service[] as Service[],

  /** The office can draft a first reply to each request. This is the most AI drafts per day, so the bill can't run away. */
  drafts: { perDay: 50 },

  /** Who does the work, and which services each person can take. */
  crew: [
    { id: 'devon', name: 'Devon', does: ['plumbing'] },
    { id: 'priya', name: 'Priya', does: ['electrical'] },
    { id: 'marcus', name: 'Marcus', does: ['air', 'plumbing'] },
    { id: 'lena', name: 'Lena', does: ['roof', 'yard'] },
  ] as { id: string; name: string; does: PartKey[] }[],

  questions: [
    { q: 'Is the price on the first screen the final price?', a: 'It is where that kind of job starts. You get the full price in writing before any work begins.' },
    { q: 'What happens after I book?', a: 'We check the details and call or text you to confirm. Your time is held until then.' },
    { q: 'Can I change my time?', a: 'Yes. Call us and we will move it.' },
  ],
};
export type Shell = typeof shell;
