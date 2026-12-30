# Syntaxfield

A developer blog built with Nuxt 4, Nuxt UI (Tailwind CSS v4), NuxtHub (Drizzle + Blob), `nuxt-auth-utils` (GitHub OAuth) and `@nuxtjs/mdc`, with a comic-book look in a light ("hero") and dark ("villain") mode.

## Screenshots

The homepage shows published posts; the posts in the other screenshots are sample content.

### Site

| Hero (light) | Villain (dark) |
|---|---|
| ![Homepage in light mode](docs/screenshots/home-light.png) | ![Homepage in dark mode](docs/screenshots/home-dark.png) |
| ![Post page in light mode](docs/screenshots/post-light.png) | ![Post page in dark mode](docs/screenshots/post-dark.png) |

### Mobile menu and cookie banner

| Mobile menu (light) | Mobile menu (dark) | Cookie banner |
|---|---|---|
| ![Mobile drawer menu in light mode](docs/screenshots/mobile-light.png) | ![Mobile drawer menu in dark mode](docs/screenshots/mobile-dark.png) | ![Cookie banner on the blog page](docs/screenshots/cookie-banner-light.png) |

### Admin

| Hero (light) | Villain (dark) |
|---|---|
| ![Admin dashboard in light mode](docs/screenshots/dashboard-light.png) | ![Admin dashboard in dark mode](docs/screenshots/dashboard-dark.png) |
| ![Admin posts list in light mode](docs/screenshots/posts-light.png) | ![Admin posts list in dark mode](docs/screenshots/posts-dark.png) |
| ![Post editor in light mode](docs/screenshots/post-edit-light.png) | ![Post editor in dark mode](docs/screenshots/post-edit-dark.png) |
| ![Categories overview in light mode](docs/screenshots/categories-light.png) | ![Categories overview in dark mode](docs/screenshots/categories-dark.png) |
| ![Category edit page in light mode](docs/screenshots/category-edit-light.png) | ![Category edit page in dark mode](docs/screenshots/category-edit-dark.png) |
| ![Tags overview in light mode](docs/screenshots/tags-light.png) | ![Tags overview in dark mode](docs/screenshots/tags-dark.png) |
| ![Images overview in light mode](docs/screenshots/images-light.png) | ![Images overview in dark mode](docs/screenshots/images-dark.png) |
| ![Confirmation before deleting an image, in light mode](docs/screenshots/confirm-light.png) | ![Confirmation before deleting an image, in dark mode](docs/screenshots/confirm-dark.png) |

| Sign in | Social preview image |
|---|---|
| ![Sign-in page](docs/screenshots/login-light.png) | ![Generated social preview card for a post](docs/screenshots/og-image.png) |

## Running locally

```bash
npm install
cp .env.example .env   # fill in your GitHub OAuth credentials
npm run dev
```

- The local database (PGlite) and uploaded files live in `.data/` (not committed).
- Add the starter categories: with the dev server running, `curl -X POST http://localhost:3000/_nitro/tasks/seed`
- After changing the schema: run `npx nuxt db generate` and commit `server/db/migrations`.
- Before opening a pull request: `npm run typecheck` and `npm run build`. CI (`.github/workflows/ci.yml`) runs both on every pull request to `main`, and fails if a schema change has no migration.

## Writing posts

- Posts are written in Markdown under **Admin → Posts**, with a **Preview** tab next to the text.
- **Images in a post:** use **Add images** (several at once), or paste or drop them in the text. They are placed at the cursor. PNG, JPG, WebP or GIF, up to 4 MB each.
- The text between the `[ ]` of an image is its alt text. It starts as the file name, so change it to a real description.
- Removing or replacing an image or cover deletes the uploaded file when you save, and deleting a post deletes its images. A file that another post still uses is kept.
- **Admin → Images** shows every uploaded image and which posts use it. Images uploaded in an editor you leave without saving end up there as **Unused**, where you can delete them.
- Deleting anything in the admin asks for confirmation first and can't be undone.

## Environment variables

| Variable | Description |
|---|---|
| `NUXT_APP_SECRET` | `openssl rand -base64 32` (replaces the old `NUXT_SESSION_PASSWORD`) |
| `NUXT_OAUTH_GITHUB_CLIENT_ID` / `_SECRET` | GitHub OAuth app, callback `http://localhost:3000/auth/github` |
| `NUXT_ADMIN_GITHUB_LOGIN` | The only GitHub user allowed to sign in |
| `NUXT_SITE_URL` | The live address (e.g. `https://syntaxfield.dev`), used for canonical links, the sitemap, RSS and social preview images |
| `NUXT_PUBLIC_LEGAL_*` | Details for the privacy and cookie policies (controller, email, data protection authority, log retention, optional address). Kept out of the code on purpose; until they're set the policies show a "Draft" notice. |

On Vercel, `DATABASE_URL` (Neon) and `BLOB_READ_WRITE_TOKEN` (Blob) are added automatically when you connect the storage.

## Deploying to Vercel

1. Import the GitHub repository in Vercel (framework preset: Nuxt). Every merge to `main` then deploys to production.
2. In the project's **Storage** tab, connect a **Neon** Postgres database and a **Blob** store with **public** access (cover images and images in posts are served from it).
3. Create a second GitHub OAuth app for the live site, with callback `https://<your-domain>/auth/github`.
4. Add the environment variables from the table above, with `NUXT_SITE_URL` set to the live address and a new `NUXT_APP_SECRET`.
5. Redeploy. Database migrations run during the build, so the tables are created on the first deploy that can reach the database.
6. Sign in at `/login` and add the categories under **Admin → Categories** (the seed task only runs in development).
7. In the project's **Analytics** tab, enable **Web Analytics**. It only counts visitors who switch on Statistics in the cookie settings (`app/plugins/analytics.client.ts`).

## SEO

- Every public page sets its title, description, canonical link, Open Graph and X/Twitter tags through `usePageSeo()` (`app/composables/usePageSeo.ts`).
- Social preview images are generated per page and post from `app/components/OgImage/Comic.takumi.vue` (nuxt-og-image with Takumi).
- `/sitemap.xml` lists the static pages plus published posts, categories and tags (`server/api/__sitemap__/urls.ts`); `/robots.txt` keeps crawlers out of `/admin` and `/auth`, and links the sitemap.
- Posts carry `BlogPosting` and breadcrumb structured data (nuxt-schema-org).
- `/rss.xml` is an RSS 2.0 feed of the 20 newest posts.
- `/search` (Postgres full-text search, `server/api/search.get.ts`) is marked noindex and left out of the sitemap, since its results depend on the query.
- In the editor, each post has an optional search title, search description and cover alt text, with a live search preview.
