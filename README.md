# Home service shell

A free website and light CRM for plumbers, electricians, HVAC, roofers, yard crews and handymen.

The first screen asks one thing: what broke? Pick it, and the whole page changes color and shows the starting price and the next open time. The office keeps a file on every customer's home.

![The website](docs/site.png)
![The day board](docs/office.png)

## Run it

You need [Node](https://nodejs.org) 22.13 or newer.

```bash
npm install
npm run dev
```

The website is at `localhost:3000` and the CRM is at `localhost:3000/office`. It starts with made-up customers, and you don't need any accounts or keys. `npm run reset` clears the data and starts over.

## Make it yours

Everything is in **`shell.config.ts`**: name, phone, services and their colors, prices, crew, hours, days off and ZIP codes. Remove a service and it leaves the site and the booking form.

The five 3D objects are in `public/objects`. To use your own, save a square image with a clear background over the one you want to replace, 1000px wide, plus a 200px `-small` one. You can use the ones here in any site you build with the shell.

Set `sample: false` when it's a real business, then run `npm run reset`. If you already connected a database, use a new empty one, or the sample customers will still be in it.

Using Claude? Open the folder in Claude Code and say what the business is. `AGENTS.md` tells it how the project works.

## What's in it

- **Website:** the "what broke?" screen, prices, the home file, service area and questions
- **Booking:** real open times based on who's working and what they're trained for. Two people can't take the same slot
- **Day board:** every crew member's day in the colors of the job, what's running now and who's free
- **Requests:** bookings from the website, waiting for you to assign someone
- **Homes:** each customer's house, how old things are, and every past visit
- **Quotes and money:** a yes on a quote becomes a job, and finishing a job makes the invoice

## Put it online

1. Put your copy on GitHub and import it into [Vercel](https://vercel.com)
2. Make a Postgres database ([Neon](https://neon.tech) works) and add its connection string as `DATABASE_URL`
3. Add `OFFICE_PASSWORD`, and `SESSION_SECRET` from `openssl rand -hex 32`

The office stays locked on a live site until both of those are set.

## What it doesn't do

- It doesn't send texts or emails. New bookings show up in the office, so check it or connect your own alerts
- It doesn't take cards. You mark invoices paid yourself
- The whole office shares one password
- There's no spam limit on the booking form beyond a hidden trap field. Add one before you run ads to it
- It keeps all its data in one record. That suits one small business, not a franchise

You're responsible for the business's own privacy policy, terms and licenses.

Made by [Surge](https://surgescales.com).
