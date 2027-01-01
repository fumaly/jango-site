# Deploying to Cloudflare Pages

The `cloudflare-pages` target emits a Pages output directory with an advanced-mode `_worker.js`, a
`_routes.json` and a copy of the client build.

## Requirements

- Node.js 20 or newer for the build.
- Wrangler (`npm i -g wrangler`) or a Pages project connected to a Git repository.
- The `nodejs_compat` compatibility flag enabled for the Pages project.

## Build and deploy

```bash
npm install
npx jango build --target cloudflare-pages
wrangler pages deploy dist/deploy/cloudflare-pages
```

For a Git-connected project, use this as the build command and output directory:

| Setting       | Value                                       |
| ------------- | ------------------------------------------- |
| Build command | `npx jango build --target cloudflare-pages` |
| Build output  | `dist/deploy/cloudflare-pages`              |

Enable `nodejs_compat` in Settings → Functions → Compatibility flags (add a `nodejs_compat` entry
with the compatibility date you target). Without it the Worker cannot import `node:crypto`.

## Output layout

```
dist/deploy/cloudflare-pages/
  _worker.js        self-contained Worker (advanced mode)
  _routes.json      include/exclude rules for the Worker
  chunks/*.js       client chunks
  chunks/*.css      stylesheets
  manifest.json     client manifest
  ...               public/ files
```

`_routes.json` includes `/*` and excludes every emitted static file:

```json
{
  "version": 1,
  "include": ["/*"],
  "exclude": ["/chunks/*", "/hello.txt"]
}
```

Pages serves excluded paths as static files and sends everything else to `_worker.js`, which calls
the Jango handler.

## Routing

- Static assets are served by Pages; SSR pages, dynamic routes, API routes and server actions run in
  the Worker.
- The Worker receives the original URL, so `/blog/[slug]` and query strings work unchanged.
- Unknown routes return the rendered not-found page with status `404`.

## Environment variables

Set variables in the Pages project (Settings → Environment variables) or with
`wrangler pages secret put SESSION_SECRET --project-name <name>`. They are read through
`process.env` inside the Worker. `CF_PAGES=1` is set during Pages builds, so `jango deploy` detects
the platform automatically.

## SSR and streaming

`server.streaming: true` streams page HTML from the Worker.

## Limits

- `_routes.json` accepts at most 100 rules. The adapter emits one `include` plus up to 99
  `exclude` patterns and warns when it has to drop some. Keep `public/` small, or group files under a
  single top-level directory so one `/dir/*` rule covers them.
- `nodejs_compat` is required (`node:crypto`, `node:path`, `node:stream` imports).
- `node:fs` is unavailable; static files are served by Pages.
- Worker CPU time and memory limits apply.

## Troubleshooting

| Symptom                          | Cause and fix                                                                             |
| -------------------------------- | ----------------------------------------------------------------------------------------- |
| Build succeeds, every route 404s | Output directory must be `dist/deploy/cloudflare-pages` (it contains `_worker.js`).       |
| `nodejs_compat` error at runtime | Enable the flag in the Pages project settings and redeploy.                               |
| Public files hit the Worker      | More than 99 static rules; group public files under one directory.                        |
| Old asset served after deploy    | Hashed files change names; make sure `_worker.js` and `chunks/` come from the same build. |
