# Architecture

Jango is a pnpm monorepo. The published `jango-web` package is built from these workspace packages; internal names never leak into published metadata because the release build bundles everything.

```
packages/
├── shared       VNode data structures, HTML/SVG tables, config schema, plugin types + validation
├── core         createElement/h, child normalization, component(), the reactive system
├── jsx-runtime  jsx/jsxs/jsxDEV/Fragment + the JSX type namespace
├── client       DOM renderer: instances, keyed diffing, patching, hydration, unmounting
├── server       SSR/streaming, HTTP pipeline, middleware, cookies, sessions, actions, Node<->web bridges
├── router       route discovery/matching, nested layouts, loaders, data client, forms, actions client
├── compiler     esbuild integration: transforms, virtual modules, server-only guards, watching
├── bundler      build orchestration, generated entries, dev engine, dev WebSocket
├── cli          argument parsing and the Jango commands
└── create-jango-app  the project scaffolder, published as its own package
```

Dependency direction (no cycles): `shared` ← `core` ← `jsx-runtime`/`client` ← `server` ← `bundler` ← `cli`; `router` and `compiler` depend only on `shared`/esbuild.

## Runtime model

**VNodes** (`shared`) are the single source of truth. `createElement`/JSX produce them; the server serializes them to HTML; the browser renderer instantiates them into DOM instances. Both renderers agree on attribute mapping, boolean attributes, style objects and escaping rules (shared tables in `shared`), which is what makes server output hydratable.

**Reactivity** (`core`) is a dependency-tracking system: `state` signals subscribe effects; `effect` runs track reads; writes schedule microtask-batched re-runs. Component bodies are wrapped in **render effects** on the client: a component re-renders when the reactive values it reads change, and the resulting VNode tree is diffed against the previous one. Reactive cells created in a component body are cached per instance in call order (hooks rules). Render effects own the resources created during their render, so unmounting disposes everything.

**Renderer** (`client`): instances mirror the VNode tree. Patching matches children by key (falling back to positionally), reuses instances, and a final reorder pass normalizes DOM order by moving nodes rather than recreating them. Hydration walks the server DOM with a cursor; matched nodes are adopted (listeners attached), mismatches are replaced by client-rendered fallbacks.

## Request pipeline (`server`)

```
Request (standard web)
  → middleware (same-origin checks, cookies, locals)
  → static file? (traversal-safe resolution, hashed files immutable)
  → special endpoints: /_jango/data (client loaders), /_jango/actions/:id
  → route match (router)
      api  → module handler for the method (405 + Allow otherwise)
      page → run layout/page loaders
             → renderPageToString(layouts(App(Page))) → document shell
             → CSRF cookie, head metadata, serialized route state, entry script
  → 404 / 405 / 413 / 422 / 500 handling
Response (standard web) → Node
```

`createServer` wraps this for Node's HTTP module; the generated production entry pre-binds the routes, loaders, action registry and assets into `createRequestHandler` and listens.

## Build system (`compiler` + `bundler`)

All compilation goes through esbuild with Jango's JSX configuration (`jsx: automatic`, `jsxImportSource: "jango-web"`, `jsxDev` in development). The bundler generates a virtual client entry per page (imports app + page, rebuilds route props from `location`, calls `hydrate`) and a virtual server entry (imports `createRequestHandler`, all route modules and the asset map).

- **Production**: one split client build (shared runtime chunks, hashed names) plus a self-contained server bundle; public files are copied; manifests are written.
- **Development**: the client build stays in memory and is served by the dev server; the SSR bundle is rebuilt into `.jango/dev/server-<n>.js` and hot-imported: the process never restarts on change. A dependency-free WebSocket pushes reload/error messages to a small injected dev client. Rebuilds are full page reloads (no in-place HMR), as the dev server documentation states.

Guards ensure server-only modules (Node builtins, `jango-web/server`, API routes) can never enter the browser bundle.

### Deployment adapters (`bundler/src/deploy`)

`jango build --target <platform>` runs the same build and then hands the report to an adapter. The
adapters never re-run the compiler or the bundler: they copy `dist/client`, bundle
`dist/server/handler.js` (the request pipeline without the Node listener) with the platform's entry
signature, and write the platform configuration. `jango deploy` adds platform detection and the
deploy command; `jango preview` builds and serves the Node output locally.

| Adapter              | Writes                                                                         |
| -------------------- | ------------------------------------------------------------------------------ |
| `node`               | nothing extra — `dist/server/entry.js` is the deployment                       |
| `static`             | `dist/deploy/static` (prerendered through the real handler, plus `404.html`)   |
| `vercel`             | `.vercel/output` (Build Output API v3: `config.json`, `static/`, `functions/`) |
| `netlify`            | `netlify/functions/ssr.mjs`, `netlify.toml`                                    |
| `cloudflare-workers` | `dist/deploy/cloudflare/worker.js`, `wrangler.toml`                            |
| `cloudflare-pages`   | `dist/deploy/cloudflare-pages` (`_worker.js`, `_routes.json`, assets)          |

`verifyBuildArtifacts` runs before any adapter: a build that omits the server entry, the handler
bundle, the client manifest, a page chunk or a page stylesheet fails instead of reporting success.

## Release build (`scripts/build.mjs`)

- bundles the public runtime entries (`index`, `server`, `jsx-runtime`, `jsx-dev-runtime`) in **one** esbuild invocation with code splitting, so all subpaths share one runtime instance (single VNode class identity);
- bundles the CLI separately, with `esbuild` kept external as a runtime dependency, including the `jango create` scaffolder so project generation needs no extra dependency;
- copies the official templates from `templates/` to `dist/scaffold-templates`, which is where `jango create` looks at runtime;
- emits the declaration tree with `tsc`, then rewrites internal `@fumaly/jango-*` and `jango-web/<subpath>` specifiers (including `import("...")` type references) to paths inside `dist/types`, so the published types are self-contained and do not reference workspace files;
- `scripts/build-create-app.mjs` bundles the scaffolder into `create-jango-app` and copies the same templates to `packages/create-jango-app/dist/scaffold-templates`;
- the result is two publishable packages, `jango-web` with one runtime dependency (`esbuild`) and `create-jango-app` with none.

## Tests

Unit tests live in each package (`packages/*/test`). Integration tests in `tests/integration` pack both real tarballs on every run, run `jango create` and `create-jango-app` in temp directories, `npm install` the tarball, type-check the generated project against the published types, and exercise `jango inspect`, `jango check`, `jango upgrade --dry-run`, `jango dev` (SSR, hydration entry, CSS, API, public files, 404, live rebuild), `jango build` and `jango start`. The showcase fixture covers nested layouts, loaders, route groups, actions, forms, middleware, sessions and security headers; the bundler test spawns the built production server of a fixture app and verifies it over HTTP. A second consumer test installs the packed framework, runs `jango create` for all four templates, type-checks, builds, serves and hydrates them.
