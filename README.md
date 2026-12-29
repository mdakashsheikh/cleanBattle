# CleanBattle

Website and admin panel for a cleaning service: water tanks, pipelines, sofas, carpets and whole homes.

![Landing page](docs/landing.png)

## What it does

**Website** (`/` in Bangla, `/en` in English)

- Shows the services and how the work is done.
- Has a form where visitors ask for a price.

**Admin panel** (`/admin`, needs a login)

- **Notifications:** a bell shows every new request from the website, and from midnight the customers with a follow up that day.
- **Dashboard:** revenue, money not yet given to the office, customers, follow ups that are due or late, and the next 7 days.
- **Customer Information:** all customers. Requests from the website are added here.
- **Manager Panel:** follow up dates, priority and feedback for each customer. Rows can have a color. A team can be sent from here too.
- **Team Work:** teams of 3 or 4 people, and which customer each team goes to on each day. Finished work sets the customer's last work date. The customer's status becomes "Team sent", and "Completed" when the work is done.
- **Payments:** money received by bKash, Nagad, Rocket, bank or cash, and the cash that is still with a worker. Payments are typed in; nothing is charged online. Every payment gets an invoice to send by WhatsApp or as a PDF. The phone and email on it come from `frontend/landing/contact.ts`.
- **Master Data:** data sources, data groups, types of work, zones and categories. The form on the website uses the active types of work, zones and categories.

## Built with

| Folder | Tools |
| --- | --- |
| [`frontend`](frontend) | Next.js, React, TypeScript, Tailwind CSS, PrimeReact |
| [`backend`](backend) | NestJS, Prisma, PostgreSQL |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer (24 is a good choice) and [PostgreSQL](https://www.postgresql.org/download/), with PostgreSQL running.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and fill in:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Your PostgreSQL user and password |
| `JWT_SECRET` | The output of `openssl rand -hex 32` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The admin login you want. The password needs at least 10 characters. |

Then create the tables and start the server:

```bash
npm run db:deploy    # creates the database and its tables
npm run db:seed      # creates the admin login and adds sample data
npm run start:dev    # http://localhost:6300
```

To add customers from the lead sheet, save it as CSV and run `npm run db:import-leads -- leads.csv`. It shows what would be added; `--apply` saves it. Phone numbers that are already in the system are skipped.

To start without sample data, run `npm run db:admin` instead of `npm run db:seed`.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

- Website: http://localhost:3000
- Admin panel: http://localhost:3000/admin

## Common changes

| To change | Do this |
| --- | --- |
| Phone, WhatsApp and email on the website | Edit `frontend/landing/contact.ts` |
| Texts on the website | Edit `frontend/landing/content.ts` |
| Address of the website, for Google and shared links | Set `SITE_URL` in `frontend/.env.local` or at your host, then build again |
| Picture shown when the website is shared | Replace `opengraph-image.png` in `frontend/app` (Bangla) and `frontend/app/en` (English) |
| Choices in the website form | Use Master Data in the admin panel |
| Admin name, email and password | Open the profile page in the admin panel |

## After pulling new code

```bash
cd backend && npm install && npm run db:deploy
cd ../frontend && npm install
```

## If something does not work

| Problem | Fix |
| --- | --- |
| `Configuration key "DATABASE_URL" does not exist` | `backend/.env` is missing. Copy it from `.env.example`. |
| "Cannot reach the server" in the browser | Start the server with `npm run start:dev` in `backend`. |
| Forgot the admin password | Put your login email and a new password in `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`, then run `npm run db:admin` in `backend`. |

More details: [backend/README.md](backend/README.md) (login, going online, tests) and [frontend/README.md](frontend/README.md) (folders, checks).

## Author

Akash Sheikh: [GitHub](https://github.com/mdakashsheikh) · [LinkedIn](https://www.linkedin.com/in/akash-sheikh-9ba365216/) · [Medium](https://medium.com/@nmakashsheikh)
