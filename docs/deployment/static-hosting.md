# Deploying to static hosting

The `static` target prerenders every page route that has no dynamic parameters and writes a
self-contained directory you can upload to any static host (S3, GitHub Pages, nginx, a CDN).

## Build

```bash
npm install
npx jango build --target static
```

Output:

```
dist/deploy/static/
  index.html          prerendered /
  about/index.html    prerendered /about
  404.html            rendered not-found page
  chunks/*.js         client chunks
  chunks/*.css        stylesheets
  manifest.json       client manifest
  ...                 public/ files
```

Pages are rendered by the real production handler during the build, so the HTML matches SSR output:
same inline state, same hydration script, same asset URLs.

## What is prerendered

- Page routes without dynamic parameters (`/`, `/about`, `/pricing`).
- A `404.html` built from your not-found page.

The adapter warns about everything it cannot support:

```
[jango] Skipped dynamic route /blog/:slug: static hosting cannot prerender parameterised pages.
[jango] API routes and server actions are not available on static hosting; they are omitted from the output.
```

Pages that read request data (cookies, headers, query strings) during the build still render, but
their output is frozen at build time.

## Deploy

Upload the directory as-is:

```bash
# S3
aws s3 sync dist/deploy/static s3://my-bucket --delete

# GitHub Pages (with a base path, see below)
npx gh-pages -d dist/deploy/static
```

Configure the host to:

- serve `index.html` for directory requests (`/about` → `/about/index.html`);
- serve `404.html` for unknown paths;
- send `cache-control: public, max-age=31536000, immutable` for `/chunks/*` and `/assets/*`.

## Limits

- No SSR, no API routes, no server actions, no middleware and no cookies/sessions.
- Dynamic routes (`[slug]`, `[...slug]`) are skipped.
- Asset URLs are absolute (`/chunks/...`). Hosting under a sub-path (`https://example.com/app/`)
  requires a reverse proxy or a host that rewrites the root; Jango does not emit a base-path build.

## Troubleshooting

| Symptom                     | Cause and fix                                                                     |
| --------------------------- | --------------------------------------------------------------------------------- |
| `/about` returns 404        | The host does not do directory indexes; configure `/about` → `/about/index.html`. |
| Hydration mismatch warnings | The HTML and `chunks/` come from different builds; redeploy the whole directory.  |
| Links to dynamic routes 404 | Expected: dynamic routes are not prerendered. Use SSR or a serverless target.     |
| Styles missing              | `chunks/*.css` was not uploaded; upload the entire output directory.              |
