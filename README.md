# MarkUp

A small, dark-themed course site with a public catalogue, gated lessons and an admin panel.
Prices are in Bangladeshi Taka (৳). There is no payment gateway: **Purchase course** opens the
contact page, you arrange payment personally, then create the student's account in the admin
panel and enrol them.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Drizzle ORM and
PGlite/Neon Postgres. Uploads go to local disk in development and Vercel Blob in production.

## Local setup

Requires Node.js 20.9+ (Node 22 or 26 is fine) and npm.

```bash
npm install
cp .env.example .env.local
```

Generate a secret and put it in `.env.local` as `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then prepare the database and start the site:

```bash
npm run setup     # migrate + seed three demo courses and the first admin
npm run dev       # http://localhost:3000
```

With no `DATABASE_URL`, MarkUp uses an embedded PGlite database in `.data/pg` and stores uploaded
files in `.data/uploads`. Both folders are ignored by Git; delete them to start over, or use
`npm run db:reset` (destructive: drops the tables and re-seeds).

The seeded admin is `admin@markup.local` / `changeme123` unless you set different
`ADMIN_EMAIL` / `ADMIN_PASSWORD` values. Sign in at `/login`, then change the password under
**Admin → Settings**. The SECRET env vars are only used when there is no admin in the database,
so changing them later has no effect on the password.

## What's where

| Page | Purpose |
|---|---|
| `/`, `/courses`, `/courses/<slug>` | Public catalogue and course page |
| `/courses/<slug>/preview/<lessonId>` | Lessons marked as free previews, no login needed |
| `/contact?course=<slug>` | Purchase enquiries; saved in the admin inbox, optional email notification |
| `/login` | Student and admin sign-in |
| `/learn` | Student dashboard with progress |
| `/learn/<slug>/<lessonId>` | Lesson player, attachments, course files and completion |
| `/admin` | Dashboard, courses, curriculum, files, students, messages, settings |

In the admin panel, open a course to edit its details, build sections and lessons, upload
documents and add course-wide files. A lesson can have a YouTube video (paste a full URL or the
11-character video id — unlisted videos work), an uploaded file, or both. Tick **Free preview
lesson** to open it to everyone. **Recalculate runtime** adds up the lesson durations for the
course card.

To give someone access: **Admin → Students → Add student**, tick a course to enrol them, then
send them the email and password. Enrolments can also be changed on each student's card.

## Deploying to Vercel

1. Create a **Neon Postgres** database and copy its connection string. A free-tier database is
   enough. Use a pooled connection string if Neon offers one.
2. Create a **Vercel Blob** store and copy its read/write token.
3. Import the repository into Vercel. The framework preset is Next.js; no custom build command
   is needed.
4. Add these environment variables to the Vercel project:

   | Variable | Value |
   |---|---|
   | `AUTH_SECRET` | A fresh 32-byte hex string |
   | `ADMIN_EMAIL` | Your admin email |
   | `ADMIN_PASSWORD` | A strong initial password |
   | `DATABASE_URL` | Neon Postgres connection string |
   | `BLOB_READ_WRITE_TOKEN` | Vercel Blob token |
   | `BLOB_ACCESS` | `private` (recommended) or `public` |
   | `NEXT_PUBLIC_SITE_URL` | `https://your-domain` |
   | `CONTACT_TO_EMAIL` | Where contact notifications go |

   Optional SMTP notification settings (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`,
   `SMTP_PASS`, `SMTP_FROM`) are documented in `.env.example`. Without them, messages are still
   stored in **Admin → Messages**.
5. Run the migration once, from a machine that has `DATABASE_URL` in its environment:

   ```bash
   DATABASE_URL='postgres://…' npm run db:migrate
   ```

   Optionally add demo content with `npm run db:seed`, or skip it and create your first course in
   the admin panel. The first admin is created on first login from `ADMIN_EMAIL` /
   `ADMIN_PASSWORD` when the database has no admin yet.
6. Deploy, sign in and change the admin password.

`DATABASE_URL` is effectively required in production: Vercel's filesystem is read-only and
ephemeral, so the embedded PGlite database and local uploads cannot be used there. With a Blob
token present, uploads are stored in Blob and downloaded through `/api/files/<id>`, which checks
access before streaming the file. `BLOB_ACCESS=private` is the default and keeps course material
behind the login.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Production build and server |
| `npm run typecheck` | TypeScript check only |
| `npm run db:migrate` | Apply `drizzle/0000_init.sql` (safe to re-run) |
| `npm run db:seed` | Add the demo courses and first admin (skips what already exists) |
| `npm run db:reset` | Drop all tables and re-seed — destructive |
| `npm run setup` | Migrate then seed |

## Backups

- **Database:** with Neon, use its backups or `pg_dump "$DATABASE_URL" > backup.sql`. Locally,
  copy the `.data/pg` folder while the app is stopped.
- **Files:** Vercel Blob keeps its own copies; for local storage, back up `.data/uploads`.
- **Settings:** site text and social links live in the `settings` table and are editable in
  **Admin → Settings**.

To restore locally: put the database folder back (or import the dump), restore the uploads
folder, then `npm run dev`.
