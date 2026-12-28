# Supabase + Next.js CRUD

A simple student task manager built with **Next.js App Router**, **TypeScript**, and **Supabase**. It demonstrates all four CRUD operations. The static frontend is configured for GitHub Pages.

- **Create** a task
- **Read** the task list
- **Update** a task's title, description, and completion status
- **Delete** a task

## Live demo

[Open the GitHub Pages site](https://saidkhujalucky-hub.github.io/supabase/). The first deployment runs from the GitHub Actions workflow after Pages is configured for **GitHub Actions** in repository Settings → Pages.

## 1. Requirements

- Node.js 20.9 or newer
- A free Supabase account and project

## 2. Install

```bash
npm install
```

## 3. Configure Supabase

Create a project at [supabase.com](https://supabase.com), then open **Project Settings → API** and copy the Project URL and anon/public key.

Create a file named `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Never put a service-role key in a browser application or commit real credentials.

## 4. Create the database table

Open **SQL Editor** in Supabase and run the SQL from [supabase/schema.sql](supabase/schema.sql).

The script creates the `tasks` table and enables Row Level Security. This classroom demo uses a public-read/write policy so CRUD works immediately without authentication. Do not use that policy for private or production data; replace it with authenticated-user policies before publishing real user data.

## 5. Deploy to GitHub Pages

The repository includes `.github/workflows/deploy.yml` and a Next.js static-export configuration. In GitHub, open **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**, then push to `main` (or run the workflow manually under Actions). The workflow builds the site and publishes the `out` folder.

GitHub Pages hosts only the static frontend. Supabase remains the database/API and must be configured with the URL and anon key at build time if you choose to provide them as GitHub Actions repository variables named `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Never use a service-role key in the frontend.

## 6. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## CRUD demonstration

1. Enter a title and optional description, then click **Add task** (Create).
2. The task list loads from Supabase (Read).
3. Use **Edit** to change a task, or its checkbox to change its completion state (Update).
4. Use **Delete** to remove a task (Delete).

## Project structure

```
app/
  globals.css
  layout.tsx
  page.tsx
lib/
  supabase.ts
supabase/
  schema.sql
.env.example
```

## Technologies

- Next.js App Router
- React
- TypeScript
- Supabase JavaScript client
- Plain CSS

## Troubleshooting

- If the page says Supabase is not configured, check that `.env.local` exists and the two environment variable names are exact.
- Restart the dev server after changing environment variables.
- If database requests fail, run `supabase/schema.sql` in the correct Supabase project and check the table name and RLS policies.
