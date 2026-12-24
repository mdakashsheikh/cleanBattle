# CleanBattle frontend

Next.js (App Router), TypeScript, Tailwind CSS and PrimeReact.

## Run it

```bash
cp .env.example .env.local   # address of the API
npm install
npm run dev
```

- http://localhost:3000: landing page in Bangla, `/en` in English
- http://localhost:3000/admin: admin panel, needs a login

The API in `../backend` has to be running too.

## Folders

- `landing/`: the public landing page. Texts are in `content.ts`, phone and email in `contact.ts`.
- `app/admin/(main)`: admin pages with the sidebar. `app/admin/(full-page)`: login and error pages.
- `components/`: shared parts. `MasterDataPage` is the screen behind every page in `app/admin/(main)/master`.
- `services/`: calls to the API.
- `layout/`, `styles/`: sidebar, topbar and global styles. Use Tailwind classes for everything else.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```
