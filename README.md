# BELIAPRO

Website for Kelab Belia Progresif Datuk Keramat. The public site is a static Astro build. Editors change the whole site from a visual admin at `/keystatic` — no code required.

- Production: [https://beliapro.org](https://beliapro.org) (also currently [https://beliapro.vercel.app](https://beliapro.vercel.app))
- Admin: [https://beliapro.org/keystatic](https://beliapro.org/keystatic)

## What you can edit

Open **Site settings**, **Pages**, or **News** in the admin.

| Area | What it controls |
| --- | --- |
| Site settings | Site name, canonical URL, default SEO description, logo, header button, navigation menu, footer text, footer columns, copyright, social links, news date language, article title suffix |
| Pages | Every page, built from sections you can add, remove, and reorder: hero, page header, image and text, feature grid, statistics, numbered principles, icon list, team, programme grid, call to action, contact form, contact details, news listing, gallery, testimonials, text, and downloads |
| Each page | SEO title, description, and social image (paste a path or upload) |
| Section images | Paste a URL or upload a file |
| News | Articles with title, date, category, excerpt, cover (URL or upload), featured flag, draft flag, the article body, inline images, and an attachments list |
| New pages | Create a page, keep its slug, and it is published at `/{slug}`. Add it to the menu under Site settings → Navigation |

The homepage file is `home`. It is always served at `/`. Leave that slug as `home`.

Slugs `keystatic` and `api` are reserved.

Draft news posts are hidden. One featured post is the large story on the news page.

The contact form still sends through [Web3Forms](https://web3forms.com). The access key is an environment variable, not content, because this repository is public.

## Local editing

```sh
npm install
npm run dev
```

Open [http://127.0.0.1:4321/keystatic](http://127.0.0.1:4321/keystatic).

Local mode writes straight into `src/content/`. Refresh the site to see the change. Commit the content files when you want them on the live site. You do not need the Keystatic GitHub variables for this.

Changing **Site URL** in settings is read when the dev server or production build starts. Restart `npm run dev` after changing it locally. A production save commits the file and Vercel rebuilds, which picks the new URL up.

## Production editing (GitHub)

On the deployed site, Keystatic uses GitHub storage.

- Sign in with GitHub.
- Only people with **write** access to `iaskeyz69/beliapro` can open the admin and save.
- Each save commits to the repository. Vercel rebuilds and redeploys.
- In the admin, choose the `main` branch before saving if that save should go live. A save on another branch stays off production until that branch is merged.

### 1. Add beliapro.org on Vercel

Do this before creating the GitHub App so the callback URL can use the real domain.

1. Open the Vercel project → **Settings** → **Domains**.
2. Add `beliapro.org`.
3. Add `www.beliapro.org` if you want it, and redirect it to `beliapro.org`.
4. At the domain registrar, create the DNS records Vercel shows. For an apex domain that is usually an **A** record to `76.76.21.21`. For `www`, it is a **CNAME** to `cname.vercel-dns.com`.
5. Wait until Vercel marks the domain as valid.

The site URL stored in Keystatic is already `https://beliapro.org`. Canonical links, Open Graph URLs, and the sitemap use that value. It stays editable under Site settings.

### 2. Create the Keystatic GitHub App

The app’s OAuth callback must be the production domain:

`https://beliapro.org/api/keystatic/github/oauth/callback`

Do not leave the only callback on `beliapro.vercel.app`. You can add the Vercel hostname as a second callback if you still need the admin there before DNS is ready.

One-time setup from this repo (the dev server can write the secrets into `.env`, which is gitignored):

```sh
PUBLIC_KEYSTATIC_STORAGE=github npm run dev
```

1. Open [http://127.0.0.1:4321/keystatic](http://127.0.0.1:4321/keystatic).
2. Choose **Create GitHub App**.
3. When asked for the deployed URL, enter `https://beliapro.org`.
4. Name the app (for example `BELIAPRO CMS`) and create it on the GitHub account that owns the repo.
5. Install the app and grant it access to the `beliapro` repository only.
6. Keystatic writes `.env` in the project root. Stop the dev server. Day-to-day local editing does not need `PUBLIC_KEYSTATIC_STORAGE`.

Then confirm the callback in GitHub:

1. Open [https://github.com/settings/apps](https://github.com/settings/apps) (or the organization’s app settings).
2. Open the app → **Callback URL**.
3. Make sure this URL is listed: `https://beliapro.org/api/keystatic/github/oauth/callback`
4. Add `http://127.0.0.1:4321/api/keystatic/github/oauth/callback` only if you also sign in from a local GitHub-mode server.
5. Save.

If GitHub later says the `redirect_uri` is not associated with the application, the callback above is missing for the hostname you used.

### 3. Add the environment variables on Vercel

Copy the values Keystatic wrote to `.env`. In Vercel → **Settings** → **Environment Variables**, add them for **Production** and **Preview**:

| Name | Notes |
| --- | --- |
| `KEYSTATIC_GITHUB_CLIENT_ID` | From the GitHub App |
| `KEYSTATIC_GITHUB_CLIENT_SECRET` | Secret. Never commit it |
| `KEYSTATIC_SECRET` | Secret generated by Keystatic. Never commit it |
| `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | App slug, for example `beliapro-cms` |
| `WEB3FORMS_ACCESS_KEY` | Existing contact-form key. `PUBLIC_WEB3FORMS_ACCESS_KEY` also works |

Redeploy after saving the variables (**Deployments** → **⋯** → **Redeploy**). The contact-form key is baked in at build time, and the Keystatic secrets are read by the admin routes.

`.env.example` lists the same names with empty values. Do not put real secrets in the repo.

### 4. Add editors

1. GitHub → `iaskeyz69/beliapro` → **Settings** → **Collaborators** (or team access).
2. Invite the person and give them the **Write** role. Read access can view the repo but cannot save in Keystatic.
3. They open [https://beliapro.org/keystatic](https://beliapro.org/keystatic) and sign in with GitHub.

## Uploads

Images, article pictures, news attachments, and page downloads are written into the repository (`public/images/uploads/`, `public/uploads/news/`, and `public/uploads/pages/`). A production save commits those files, and the next Vercel build serves them.

Keep each upload under about **20 MB**. GitHub rejects files over 100 MB, and large binaries make the repository slow to clone. News attachments are meant for PDFs, Word, Excel, PowerPoint, images, and zip files. In an article, use the image button in the editor to place a picture in the body.

## Commands

| Command | Action |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Local site and admin at `http://127.0.0.1:4321` |
| `npm run build` | Production build (static pages + Keystatic routes) |
| `npm run preview` | Preview the build |
| `npm run test:contact` | Check the Web3Forms key is embedded at build time |

Favicons stay in `public/images/favicon/`. Replace those files in the repo if the browser icon should change. The header and footer logo is the logo field in Site settings.
