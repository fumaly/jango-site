# Deploying to Vercel

Jango emits a [Vercel Build Output API](https://vercel.com/docs/build-output-api/v3) directory, so a
Vercel deployment needs no framework preset, no `vercel.json` and no custom build command.

## Requirements

- Node.js 22 or newer for the build; the function runs on `nodejs22.x`.
- The Vercel CLI (`npm i -g vercel`) or a Git repository connected to a Vercel project.
- No extra dependencies: the generated function is self-contained.

## Deploy a Git-connected project

Connect the repository to a Vercel project and push. Vercel runs `npm run build`, which runs
`jango build`. Vercel sets `VERCEL=1` during the build, so Jango detects the platform and writes
`.vercel/output` in the same step:

```
[jango] Building production bundle (minified)...
[jango] Detected vercel from VERCEL=1.
[jango] Preparing Vercel output...
[jango] 27 deployment file(s) written to .vercel/output
Next: vercel deploy --prebuilt
```

No dashboard configuration is required. If the project settings have a Framework Preset, keep
"Other"; the Output Directory setting is ignored when `.vercel/output` exists.

### Projects on jango-web 0.4.1 or earlier

Older versions only emit `.vercel/output` for an explicit target, so a plain `jango build` leaves the
deployment without routing. Either upgrade to 0.4.2 or point the build command at the adapter:

```json
{
  "buildCommand": "npx jango build --target vercel"
}
```

The emitted output is identical; the upgrade only removes the extra flag.

## Deploy prebuilt output

Build locally or in CI, then upload the emitted directory:

```bash
npm install
npx jango build --target vercel   # writes .vercel/output
vercel link                       # once, links the directory to a Vercel project
vercel deploy --prebuilt          # or: vercel deploy --prebuilt --prod
```

`jango build --target vercel` and `jango build` with `VERCEL=1` produce the same output. The build
never deletes `.vercel/project.json`, so the CLI link survives rebuilds.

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

`VERCEL=1` is set inside Vercel builds, so `jango build` and `jango deploy` detect the platform
automatically.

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

### Every route returns `404: NOT_FOUND`

This is a deployment-level 404: Vercel serves an output directory without an `index.html`, so no
request ever reaches the Jango function. It happens when `.vercel/output` was not produced and
Vercel fell back to the "Other" preset, whose output directory is `public/` when that directory
exists (Jango apps keep `public/` for `favicon.ico` and similar files).

Check the build log for `Detected vercel from VERCEL=1` and `Preparing Vercel output`. If those lines
are missing:

| Cause                                                  | Fix                                                                                         |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| The build command does not run `jango build`           | Use `npm run build`, or set `buildCommand` to `npx jango build --target vercel`.            |
| `deploy.target` or `--target` selects another platform | Remove it, or set it to `vercel`. Jango warns when a Vercel build targets another platform. |
| An older `jango-web` (0.4.1 or earlier)                | Upgrade to 0.4.2, or set `buildCommand` to `npx jango build --target vercel`.               |
| `vercel.json` sets `framework` or `builds`             | Remove them; the Build Output API replaces both. Jango warns about these keys.              |

Confirm the build produced the function before deploying:

```bash
ls .vercel/output/functions/index.func/index.mjs
ls .vercel/output/static/manifest.json
```

### `vercel deploy` uploads `dist/` only

The output must be in `.vercel/output`. Run `npx jango build --target vercel` before
`vercel deploy --prebuilt`.

### Assets 404, pages work

`static/` was not uploaded; re-run the build and deploy with `--prebuilt`.

### Actions fail with a CSRF error

The request host differs from the deployment host. Use the deployment URL, not a proxy that
rewrites `Host`.

### Sessions fail or reset between requests

The session secret is missing or changes between deploys; pass a stable 32+ character secret.

### Function times out

Long loader or action work exceeds the 30 s limit. Move it to a background job.

`jango preview` runs the same production build locally:

```bash
npx jango preview            # http://localhost:4173
```
