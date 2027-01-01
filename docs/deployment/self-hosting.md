# Deploying to Node.js hosting

Jango apps are ordinary Node.js processes. This page collects what you need beyond the build itself.
The `node` deploy target validates the build and prints the run instructions:

```bash
npx jango build --target node
npx jango deploy --target node
```

## 1. Build once, run anywhere

```bash
npm ci
npm run build      # dist/server/entry.js + dist/client
npm start          # or: node dist/server/entry.js
```

The production bundle does not need the `jango` CLI, TypeScript or esbuild at runtime, only the app's own runtime dependencies (if any).

## 2. Environment variables

| Variable              | Effect                                                      |
| --------------------- | ----------------------------------------------------------- |
| `JANGO_PORT` / `PORT` | Listen port (default 3000)                                  |
| `JANGO_HOST` / `HOST` | Bind host (default localhost; use `0.0.0.0` behind a proxy) |
| `NODE_ENV`            | Optional; production is implied by the built bundle         |

## 3. Reverse proxy

Point your proxy at the Jango port:

```nginx
server {
  listen 80;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
  }
}
```

Hashed assets (`/chunks/*`, `/assets/*`) already send immutable cache headers, so you need no extra caching rules for them.

## 4. Process management

Use systemd, PM2, Docker or any supervisor:

```bash
pm2 start dist/server/entry.js --name my-app
```

The server shuts down gracefully on SIGTERM/SIGINT (stops accepting, closes sockets).

## 5. Security

- Keep request bodies within the 1 MiB default unless you need more (`server.bodyLimit` in `jango.config.ts`).
- Serve only the built `dist/client` directory; production never serves source files.
- Production error responses never leak stack traces: check the server logs for the details.
- State-changing requests are checked against the request host via `Origin`/`Referer`. Do not enable `security.allowNoOrigin` unless a trusted non-browser client requires it.
- Server actions are POST-only, require a same-origin request and use a double-submit CSRF token for browser calls. Action implementations are stripped from client bundles.
- Sessions use HMAC-signed cookies. Use a secret of at least 32 random characters from the environment; never commit it.
- Cookies default to `HttpOnly`, `SameSite=Lax` and `Secure` on HTTPS. Use `CookieJar`/`serializeCookie` for explicit control.
- Loaders, actions and API handlers can read the active request with `getRequestContext()`; treat its authorization data as server-owned.
- Static file resolution rejects path traversal and symlinks outside the served root.
- Set a Content-Security-Policy with `security.csp: true` if your app can run without inline event attributes; Jango emits a per-request nonce for its own scripts.

## 6. Streaming

Set `server.streaming: true` in `jango.config.ts` to stream page HTML as it renders. The Node server
pipes the stream to the socket; without the option the document is buffered before it is sent.

## 7. Not included

- Edge runtimes: use the [Cloudflare Workers](./cloudflare-workers.md) or
  [Cloudflare Pages](./cloudflare-pages.md) adapters, which bundle the handler for `workerd`.
- Progressive hydration of streamed responses.
- Database, secret management or deployment orchestration built into Jango.
