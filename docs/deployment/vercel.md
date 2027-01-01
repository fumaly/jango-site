# Deploying to Vercel

Jango emits a [Vercel Build Output API](https://vercel.com/docs/build-output-api/v3) directory, so a
Vercel deployment needs no framework preset, no `vercel.json` and no custom build command.

## Requirements

- Node.js 20 or newer for the build (the function runs on `nodejs22.x`).
- The Vercel CLI (`npm i -g vercel`) or a Git repository connected to a Vercel project.
- No extra dependencies: the generated function is self-contained.

## Build and deploy

```bash
npm install
npm run build                 # or: npx jango build --target vercel
vercel link                   # once, links the directory to a Vercel project
vercel deploy --prebuilt      # uploads the prebuilt output
vercel deploy --prebuilt --prod
```

`jango build --target vercel` writes `.vercel/output`. `jango build` without `--target` writes only
`dist/`, so use the flag (or `deploy.target: 'vercel'` in `jango.config.ts`) before deploying.

The build never deletes `.vercel/project.json`, so the CLI link survives rebuilds.

## Output layout

```
.vercel/output/
  config.json                  Build Output API v3 routing and cache headers
  static/                      client chunks, assets, CSS and public files
    chunks/*.js, *.css
    manifest.json
    ...                        (public/ files, e.g. favicon.ico)
  functions/
    index.func/
      index.mjs                Node serverless entry (self-contained)
      .vc-config.json          runtime, launcher and streaming configuration
```

`config.json`:

```json
{
  "version": 3,
  "routes": [
    {
      "src": "/chunks/(.*)",
      "headers": { "cache-control": "public, max-age=31536000, immutable" }
    },
    {
      "src": "/assets/(.*)",
      "headers": { "cache-control": "public, max-age=31536000, immutable" }
    },
    { "handle": "filesystem" },
    { "src": "/(.*)", "dest": "/index" }
  ]
}
```

Static files are served by Vercel's CDN. Every other request (pages, dynamic routes, API routes,
server actions, `/_jango/data`) reaches the single function, which runs the same handler as
`jango start`.

## Routing

- `/` and static pages are server-rendered on each request; there is no prerender step.
- `/blog/[slug]`-style dynamic routes work because the function receives the original URL.
- API routes under `src/pages/api/` are served by the same function.
- Redirects returned by loaders and `redirect()` in actions become `3xx` responses from the function.
- `404.tsx` / `not-found.tsx` boundaries return a `404` with the rendered page.

No `rewrites` are needed: the catch-all route forwards everything to the function.

## Environment variables

Set variables in the Vercel project (Settings → Environment Variables) or with `vercel env add`.
They are available at runtime through `process.env`. Pass a session secret from the environment
(for example `SESSION_SECRET`, at least 32 characters) to `loadSession` so signatures stay valid
across deploys.

`VERCEL=1` is set inside Vercel builds, so `jango deploy` in a Vercel build command detects the
platform automatically.

## SSR and streaming

The function uses `toNodeHandler(handler, { trustProxy: true })`, so Vercel's forwarded host and
protocol headers are honoured (correct absolute URLs, secure cookies).

`server.streaming: true` in `jango.config.ts` streams the document as it renders.
`.vc-config.json` sets `supportsResponseStreaming: true`, and the Node launcher pipes the streamed
body to the client. Without the option the response is buffered, which is the safer default for
crawlers and error handling.

## Limits

- One Node function (`maxDuration: 30`) runs all server rendering; there is no edge runtime build.
- Vercel's request/response body limits apply (4.5 MB per function invocation).
- Incremental static regeneration, ISR caches and image optimization are not generated; Jango always
  renders on demand.
- `vercel dev` does not run prebuilt Build Output; use `jango dev` while developing and
  `jango preview` to test the production build locally.

## Troubleshooting

| Symptom                                 | Cause and fix                                                                                                |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `vercel deploy` uploads `dist/` only    | Run `jango build --target vercel`; the output must be in `.vercel/output`.                                   |
| Every route returns 404                 | The function was not uploaded. Confirm `.vercel/output/functions/index.func` exists before deploying.        |
| Assets 404, pages work                  | `static/` was not uploaded; re-run the build and deploy `--prebuilt`.                                        |
| Actions fail with a CSRF error          | The request host differs from the deployment host. Use the deployment URL, not a proxy that rewrites `Host`. |
| Sessions fail or reset between requests | The session secret is missing or changes between deploys; pass a stable 32+ character secret.                |
| Function times out                      | Long loader or action work exceeds the 30 s limit. Move it to a background job.                              |

`jango preview` runs the same production build locally:

```bash
npx jango preview            # http://localhost:4173
```
