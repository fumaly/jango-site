# Deployment adapters

`jango build` produces a complete production build: hashed client assets in `dist/client`, the
self-contained server bundle in `dist/server` and a platform-neutral fetch handler in
`dist/server/handler.js`. Deployment adapters wrap that build for a hosting platform. They never
re-run the compiler or the bundler: each adapter copies the client build and bundles the existing
handler with the platform's entry signature.

```bash
jango build --target vercel     # build + emit .vercel/output
jango deploy --target netlify   # build + emit netlify/functions + netlify.toml
jango preview                   # build + serve the production output on port 4173
```

## Targets

| Target               | Output                                              | Server rendering | Deploy command                                       |
| -------------------- | --------------------------------------------------- | ---------------- | ---------------------------------------------------- |
| `node`               | `dist/server/entry.js` (already built)              | yes              | run `node dist/server/entry.js`                      |
| `static`             | `dist/deploy/static`                                | prerendered only | upload the directory                                 |
| `vercel`             | `.vercel/output` (Build Output API v3)              | yes              | `vercel deploy --prebuilt`                           |
| `netlify`            | `netlify/functions/ssr.mjs`, `netlify.toml`         | yes              | `netlify deploy --prod`                              |
| `cloudflare-workers` | `dist/deploy/cloudflare/worker.js`, `wrangler.toml` | yes              | `wrangler deploy`                                    |
| `cloudflare-pages`   | `dist/deploy/cloudflare-pages`                      | yes              | `wrangler pages deploy dist/deploy/cloudflare-pages` |

Guides: [Vercel](./vercel.md), [Netlify](./netlify.md),
[Cloudflare Workers](./cloudflare-workers.md), [Cloudflare Pages](./cloudflare-pages.md),
[Node.js hosting](./self-hosting.md), [static hosting](./static-hosting.md).

## Choosing a target

The target is resolved in this order:

1. `--target <name>` on `jango build` or `jango deploy`.
2. `deploy.target` in `jango.config.ts`.
3. CI environment variables. `jango build` detects Vercel (`VERCEL=1`); `jango deploy` detects every
   platform:

| Variable               | Target               |
| ---------------------- | -------------------- |
| `VERCEL=1`             | `vercel`             |
| `NETLIFY=true`         | `netlify`            |
| `CF_PAGES=1`           | `cloudflare-pages`   |
| `CLOUDFLARE_WORKERS=1` | `cloudflare-workers` |
| `WORKERS_CI=1`         | `cloudflare-workers` |

Vercel is the only platform whose adapter runs during a plain `jango build`: Vercel executes the
project's build command without flags and then reads `.vercel/output`, so the build has to emit it
when `VERCEL=1` is set. The other adapters stay explicit because they write files their platform
reads (`netlify.toml`, `wrangler.toml`).

Without a target, `jango build` only writes `dist/` and `jango deploy` fails with a message that
lists the valid targets. A `jango build` on Vercel with a different target prints a warning, because
Vercel would serve `.vercel/output` only.

## Configuration

```ts
// jango.config.ts
import { defineConfig } from 'jango-web';

export default defineConfig({
  deploy: {
    target: 'cloudflare-workers',
    projectName: 'my-jango-app',
    compatibilityDate: '2024-09-23',
  },
  server: {
    streaming: true,
  },
});
```

| Option                     | Default        | Description                                                  |
| -------------------------- | -------------- | ------------------------------------------------------------ |
| `deploy.target`            | `null`         | Default target for `jango build` and `jango deploy`          |
| `deploy.projectName`       | `package.json` | Worker/project name for Cloudflare                           |
| `deploy.compatibilityDate` | `2024-09-23`   | `compatibility_date` written to `wrangler.toml`              |
| `server.streaming`         | `false`        | Stream page HTML instead of buffering the document           |
| `server.trustProxy`        | `false`        | Honour `X-Forwarded-Host`/`X-Forwarded-Proto` behind a proxy |

Adapters respect `build.outDir`, `build.minify` and `build.sourcemap`.

## What every adapter keeps

- The same request handler as `jango start`, so routing, loaders, actions, middleware, cookies and
  error boundaries behave identically.
- Absolute, hashed asset URLs (`/chunks/*`, `/assets/*`) with immutable cache headers.
- Public files copied from `public/` into the client build.
- Server-only code stripped from the client build.

## Platform differences

| Capability                         | Node | Vercel                       | Netlify | Cloudflare Workers/Pages    | Static          |
| ---------------------------------- | ---- | ---------------------------- | ------- | --------------------------- | --------------- |
| SSR pages and dynamic routes       | yes  | yes                          | yes     | yes                         | no              |
| API routes                         | yes  | yes                          | yes     | yes                         | no              |
| Server actions and forms           | yes  | yes                          | yes     | yes                         | no              |
| Middleware                         | yes  | yes                          | yes     | yes                         | no              |
| Sessions (`node:crypto` HMAC)      | yes  | yes                          | yes     | yes (needs `nodejs_compat`) | no              |
| Streamed HTML (`server.streaming`) | yes  | yes                          | yes     | yes                         | no              |
| Filesystem access (`node:fs`)      | yes  | yes                          | yes     | no (stubbed)                | build time only |
| Long-running background work       | yes  | limited by function duration | limited | limited by CPU/wall time    | no              |
| WebSockets                         | no   | no                           | no      | no                          | no              |

Static hosting has no server, so only routes without dynamic parameters can be prerendered. Dynamic
routes, API routes and server actions are reported as warnings by the static adapter.

## Diagnostics

Every adapter prints what it wrote and where:

```
[jango] Preparing Vercel output...
6 deployment file(s) written to .vercel/output
  Deploy with: vercel deploy --prebuilt (or npx vercel deploy --prebuilt).
  ...
Next: vercel deploy --prebuilt
```

A build fails, rather than reporting success, when a required artifact is missing: the server entry,
the serverless handler bundle, the client manifest, a page chunk or a page stylesheet. Use
`jango inspect` to see the resolved configuration and `JANGO_DEBUG=1` for full stack traces.

## Troubleshooting

- **`No deploy target selected`**: pass `--target` or set `deploy.target`.
- **Platform shows 404 for every route**: the platform is serving the static directory without the
  function. Check that the generated configuration (`config.json`, `netlify.toml`, `wrangler.toml`)
  is deployed and that the function/worker file exists.
- **`Cannot find module 'jango-web/server'` at runtime**: the function bundle was not used. Re-run
  `jango build --target <platform>`; adapters produce self-contained bundles.
- **Environment variables are `undefined`**: set them in the platform dashboard. Only `JANGO_*` and
  `NODE_ENV` values are read by the framework; app variables are read through `process.env` at
  runtime.
