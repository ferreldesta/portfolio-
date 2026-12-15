# Portfolio

Personal site of Ferrel Destatiananda Edwardo: about, experience, TryHackMe writeups, projects and contact on one page, with full writeups under `/writeups`. Content is edited in Supabase from the admin dashboard at `/loginytta`; the public pages show the copy of it in this repo, so they keep working when Supabase is paused.

## Publish dashboard edits

```bash
npm run sync   # copies public content and writeup images from Supabase into the repo
```

Then commit and push. The command writes `src/data/content`, `content/writeups` and `public/writeup-images`; do not edit the first two by hand, because the next sync overwrites them. Rooms and projects that are not public are skipped.

## Run locally

```bash
npm ci
cp .env.example .env.local   # then fill in the values below
npm run dev
```

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `npm run sync` and the daily keepalive |
| `SUPABASE_SERVICE_ROLE_KEY` | Admin dashboard |
| `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET` | Admin login |
| `RESEND_API_KEY`, `CONTACT_EMAIL` | Contact form delivery |
| `CONTACT_FROM` (optional) | Sender address on a domain verified in Resend; defaults to `onboarding@resend.dev` |
| `HTB_PASSWORD` | Password for the private `/htb` page |

## Layout

- `src/app` routes. `/experience`, `/projects` and `/contact` redirect to sections of the home page (`next.config.mjs`). Public pages are static. `/api/keepalive` is called daily by Vercel Cron (`vercel.json`) so that Supabase sees some activity.
- `src/lib` reads the synced content: `profile.ts`, `experience.ts`, `projects.ts`, `writeups.ts` (paths, sections, rooms and solved counts).
- `src/components` shared UI. `RoomCells` draws the solved/unsolved board used on the home page and the writeups page.
- Design tokens are RGB channels in `src/app/globals.css`, mapped to Tailwind colours in `tailwind.config.ts`. Type: Instrument Sans for everything, IBM Plex Mono for dates and counts.
