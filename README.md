# Syntaxfield

A developer blog built with Nuxt 4, Nuxt UI (Tailwind CSS v4), NuxtHub (Drizzle + Blob), `nuxt-auth-utils` (GitHub OAuth) and `@nuxtjs/mdc`, with a comic-book look in a light ("hero") and dark ("villain") mode.

## Running locally

```bash
npm install
cp .env.example .env   # fill in your GitHub OAuth credentials
npm run dev
```

- The local database (PGlite) and uploaded files live in `.data/` (not committed).
- Add the starter categories: with the dev server running, `curl -X POST http://localhost:3000/_nitro/tasks/seed`
- After changing the schema: run `npx nuxt db generate` and commit `server/db/migrations`.

## Environment variables

| Variable | Description |
|---|---|
| `NUXT_APP_SECRET` | `openssl rand -base64 32` (replaces the old `NUXT_SESSION_PASSWORD`) |
| `NUXT_OAUTH_GITHUB_CLIENT_ID` / `_SECRET` | GitHub OAuth app, callback `http://localhost:3000/auth/github` |
| `NUXT_ADMIN_GITHUB_LOGIN` | The only GitHub user allowed to sign in |

On Vercel, `DATABASE_URL` (Neon) and `BLOB_READ_WRITE_TOKEN` (Blob) are added automatically when you connect the storage.
