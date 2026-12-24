# CleanBattle API

NestJS, Prisma and PostgreSQL.

## Run it

```bash
cp .env.example .env    # set the database, JWT_SECRET and admin login
npm install
npm run db:deploy       # creates the database and its tables
npm run db:admin        # creates the admin login from .env
npm run db:seed         # optional: sample data and the admin login
npm run start:dev       # http://localhost:6300
```

After changing `prisma/schema.prisma`, run `npm run db:migrate -- --name what_changed`.

## Login

Every route needs a login, except those marked `@Public()`. There is no sign up:
the first admin comes from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`. After
that, the name, email and password are changed on the profile page. A new
password logs out every other browser.

Forgot the password? Put the login email and a new password in `.env` and run
`npm run db:admin`. With an email that does not exist yet, it adds a new admin.

When it goes online, set `NODE_ENV=production` (the login cookie then needs
HTTPS) and serve the frontend and the API from the same domain, such as
`app.example.com` and `api.example.com`.

## Website requests and notifications

`POST /quote-request` is public. It saves the visitor as a customer and creates
a notification. The admin panel asks `GET /notifications` for new ones every
15 seconds.

## Tests

The tests write to the database, so give them their own one:

```bash
export TEST_DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/cleanbattle_test?schema=public"
DATABASE_URL="$TEST_DATABASE_URL" npm run db:deploy
npm run test:e2e
```
