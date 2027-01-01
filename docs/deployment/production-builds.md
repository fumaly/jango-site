# Production builds

## Build

```bash
jango build
```

produces:

```
dist/
├── client/
│   ├── chunks/        # per-page entries + shared chunks, content-hashed
│   │   └── *.css      # page CSS
│   ├── assets/        # imported images/fonts, content-hashed
│   ├── manifest.json  # route -> entry/css/assets mapping
│   └── ...            # public/ files copied in
└── server/
    ├── entry.js       # self-contained server bundle
    ├── entry.js.map
    ├── handler.js     # platform-neutral fetch handler used by the adapters
    ├── handler.js.map
    └── manifest.json  # route table
```

Key properties:

- **No dev dependencies at runtime.** `dist/server/entry.js` bundles the app, its modules and the Jango server runtime. Run it with plain `node`.
- **Content-hashed client output** served with `Cache-Control: public, max-age=31536000, immutable`.
- **Server-only code excluded from the browser**: API routes, `jango-web/server` and Node builtins fail the build when imported from client-reachable code.
- **Source maps** for client and server (toggle with `build.sourcemap`).
- **Minification** on by default (`build.minify`).

## Run

```bash
jango start                    # port from config
jango start --port 8080         # override
JANGO_PORT=8080 jango start       # override via environment
```

or directly:

```bash
node dist/server/entry.js
```

The server handles SIGINT/SIGTERM with a graceful shutdown: it stops accepting connections, closes open sockets and exits.

## Self-hosting

The production server is a plain Node process, so it runs anywhere Node 22+ runs:

```bash
# systemd unit example
[Service]
WorkingDirectory=/srv/my-app
ExecStart=/usr/bin/node dist/server/entry.js
Environment=JANGO_PORT=3000
Environment=JANGO_HOST=0.0.0.0
Restart=on-failure
```

Because `dist/server/entry.js` is self-contained, container images can be minimal:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY dist ./dist
EXPOSE 3000
CMD ["node", "dist/server/entry.js"]
```

(Build the image with a multi-stage stage that runs `jango build` first.)

## Deployment targets

The build output above is complete on its own for a Node.js host. For other platforms, `jango build
--target <platform>` reuses the same build and adds the platform artifacts:

| Target               | Adds                                                |
| -------------------- | --------------------------------------------------- |
| `node`               | nothing (validates `dist/server/entry.js`)          |
| `static`             | prerendered HTML in `dist/deploy/static`            |
| `vercel`             | `.vercel/output` (Build Output API v3)              |
| `netlify`            | `netlify/functions/ssr.mjs`, `netlify.toml`         |
| `cloudflare-workers` | `dist/deploy/cloudflare/worker.js`, `wrangler.toml` |
| `cloudflare-pages`   | `dist/deploy/cloudflare-pages`                      |

See [deployment adapters](./adapters.md) for the full comparison and platform guides.

On Vercel, `jango build` adds `.vercel/output` without a flag: Vercel sets `VERCEL=1` and runs the
project's build command, then reads that directory. See [Deploying to Vercel](./vercel.md).

## Platform notes

- Bind `JANGO_HOST=0.0.0.0` behind a reverse proxy, and proxy `X-Forwarded-*` headers at your proxy
  if needed (`server.trustProxy: true`).
- The generated server entry shuts down gracefully on SIGINT/SIGTERM: it stops accepting
  connections, lets in-flight requests finish (10 s cap) and exits.
