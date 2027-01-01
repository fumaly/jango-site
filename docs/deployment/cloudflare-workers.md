# Deploying to Cloudflare Workers

The `cloudflare-workers` target emits a Worker module that runs the Jango handler and serves your
client build through Cloudflare's static assets binding.

## Requirements

- Node.js 20 or newer for the build.
- Wrangler (`npm i -g wrangler`) or a Workers Builds repository.
- A Cloudflare account. Static assets and `nodejs_compat` are available on the free plan.

## Build and deploy

```bash
npm install
npx jango build --target cloudflare-workers
wrangler deploy
```

`jango build --target cloudflare-workers` writes:

```
dist/deploy/cloudflare/worker.js    self-contained Worker (fetch export)
dist/client/                        static assets served by Cloudflare
wrangler.toml                       generated when absent
```

Generated `wrangler.toml`:

```toml
name = "my-app"
main = "dist/deploy/cloudflare/worker.js"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]

[assets]
directory = "./dist/client"
binding = "ASSETS"
not_found_handling = "none"
```

`name` comes from `deploy.projectName`, then `package.json`, then `jango-app`. If a `wrangler.toml`
already exists, the adapter leaves it untouched and prints a warning with the required `main` and
`[assets]` values, so your bindings, routes and vars are preserved.

Set `deploy.compatibilityDate` in `jango.config.ts` to control `compatibility_date`.

## Routing

Cloudflare serves files from `dist/client` before invoking the Worker. Requests that do not match a
file (pages, dynamic routes, API routes, server actions, `/_jango/data`) run the Worker, which calls
the Jango handler.

- `/blog/[slug]` routes work: the Worker receives the full URL.
- Public files (`public/favicon.ico`) are served by Cloudflare, not by the Worker.
- `404` responses come from the Worker with the rendered not-found page.

## Environment variables and secrets

Set runtime configuration with Wrangler:

```bash
wrangler secret put SESSION_SECRET
```

or in the `[vars]` table of `wrangler.toml` for non-secret values. Inside the Worker they are read
through `process.env` (provided by `nodejs_compat`).

## SSR and streaming

`server.streaming: true` streams page HTML through the Worker's `ReadableStream` response.

## Limits

- `nodejs_compat` is required: the bundle imports `node:crypto`, `node:path` and `node:stream`.
- `node:fs` is not available. The edge bundle replaces it with a stub that throws; Jango's edge
  adapter never configures filesystem static serving, so static files are served by Cloudflare.
- Worker CPU time and memory limits apply. Long loaders or actions should move to Durable Objects,
  Queues or an external service.
- Each deploy is a full Worker upload; there is no incremental asset upload through this adapter.

## Troubleshooting

| Symptom                                 | Cause and fix                                                           |
| --------------------------------------- | ----------------------------------------------------------------------- |
| `No such module "node:crypto"`          | Add `compatibility_flags = ["nodejs_compat"]` to `wrangler.toml`.       |
| `main` points at `dist/server/entry.js` | Point `main` at `dist/deploy/cloudflare/worker.js`.                     |
| Static files return the 404 page        | `[assets] directory` must be `./dist/client`; redeploy after the build. |
| `wrangler.toml already exists` warning  | Copy the printed `main` and `[assets]` values into your own config.     |
| Sessions fail                           | Set a 32+ character secret with `wrangler secret put SESSION_SECRET`.   |
