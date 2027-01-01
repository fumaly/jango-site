# Deploying to Netlify

Jango emits a Netlify Functions 2.0 handler plus a `netlify.toml`, so Netlify serves your client
build as static files and runs SSR, API routes and server actions in one function.

## Requirements

- Node.js 20 or newer for the build.
- The Netlify CLI (`npm i -g netlify-cli`) or a Git repository connected to a Netlify site.
- No Netlify plugin or framework preset.

## Build and deploy

```bash
npm install
npx jango build --target netlify   # writes dist/, netlify/functions and netlify.toml
netlify deploy --prod              # uploads dist/client and netlify/functions
```

With a connected repository, Netlify runs the build command from `netlify.toml`:

```toml
[build]
  command = "npx jango build --target netlify"
  publish = "dist/client"

[functions]
  directory = "netlify/functions"
  node_bundler = "esbuild"

[[headers]]
  for = "/chunks/*"
  [headers.values]
    cache-control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/assets/*"
  [headers.values]
    cache-control = "public, max-age=31536000, immutable"
```

The adapter writes `netlify.toml` only when the file does not exist. If you already have one, it is
left untouched and the adapter prints a warning with the two settings it needs.

## Output layout

```
dist/client/                  publish directory (chunks, assets, CSS, public files)
netlify/functions/ssr.mjs     self-contained SSR function
netlify.toml                  publish + functions + cache headers
```

The function uses the Functions 2.0 web signature and declares:

```js
export const config = { path: '/*', preferStatic: true };
```

`preferStatic` lets Netlify answer requests that match a file in `dist/client` without invoking the
function. Everything else reaches the Jango handler.

## Routing

- Static assets and public files are served from the CDN.
- Pages, dynamic routes, API routes, server actions and `/_jango/data` are handled by `ssr.mjs`.
- Loader redirects and `redirect()` return `3xx` responses from the function.
- Unknown routes return the rendered `404` page with status `404`.

## Environment variables

Set variables in Site configuration → Environment variables. They are available at runtime through
`process.env` in the function. `NETLIFY=true` is set inside Netlify builds, so `jango deploy` detects
the platform automatically.

## SSR and streaming

The function calls the same handler as `jango start`. With `server.streaming: true` the response is a
`ReadableStream`, which Netlify Functions 2.0 forwards to the client; without it the document is
buffered first.

## Limits

- Netlify's function timeout and payload limits apply; long loader work should move to a background
  function or an external job.
- There is no filesystem access to the deployment bundle at runtime beyond the bundled function;
  write to Netlify Blobs or an external store instead.
- Netlify's own redirect/rewrite rules are not generated. Add them to your `netlify.toml` if you need
  extra routes; keep the SSR function as the catch-all.

## Troubleshooting

| Symptom                               | Cause and fix                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------------ |
| Function not found on deploy          | `netlify/functions/ssr.mjs` is missing; run `jango build --target netlify`.    |
| Every page returns 404                | `publish` or `functions.directory` differ from the generated values above.     |
| Assets served but pages 404           | The function directory was not uploaded; check the deploy log.                 |
| `netlify.toml already exists` warning | Add `publish = "dist/client"` and `functions.directory = "netlify/functions"`. |
