# Migration guides

Each section covers one release. The sections are ordered from oldest to newest.

## Migration from v0.1.0 to v0.2.0

v0.2.0 is additive for applications that used the v0.1.0 API. The package stays
`jango-web`, the CLI stays `jango`, and the directory conventions under
`src/pages/` are unchanged.

## Upgrade

```bash
pnpm add jango-web@0.2.0
# or
npm install jango-web@0.2.0
```

`jango upgrade --dry-run` shows the package.json change before writing it; run
`jango upgrade` to apply and install it.

## What keeps working

- Root imports such as `import { component, state } from 'jango-web'`
- Plain function components and `component()` wrappers
- Static, nested and dynamic routes (`[slug].tsx`)
- `renderToString`, `mount`, `hydrate`, the CLI commands and `jango.config.ts`
- API routes under `src/pages/api/` using standard `Request`/`Response`

## New public entry points

The v0.2.0 package adds subpath exports. Importing from the root still works,
but the narrower entry points make browser/server boundaries explicit:

| Import              | Contents                                                |
| ------------------- | ------------------------------------------------------- |
| `jango-web`         | components, reactivity, lifecycle, context, head, forms |
| `jango-web/router`  | `Form`, `Link`, `navigate`, `useLoaderData`, actions    |
| `jango-web/client`  | `mount`, `render`, `hydrate`, `unmount`                 |
| `jango-web/server`  | request context, cookies, sessions, middleware, SSR     |
| `jango-web/actions` | `invokeServerAction` for generated stubs                |

## New conventions

- `layout.tsx`, `loading.tsx`, `error.tsx` and `not-found.tsx` are recognized
  inside `src/pages/`.
- Catch-all routes use `[...path].tsx`; optional catch-all uses `[[...path]].tsx`.
- Route groups use `(name)/` directories and do not appear in URLs.
- Page and layout modules may export `loader`; pages may export `action`.
- Modules with `"use server"` under `src/actions/` become server actions.
- `jango.config.ts` accepts `data.staleTime`, `security.csp`,
  `security.allowNoOrigin` and a `plugins` array.

## Behavior changes

- Client navigation now transfers route and loader data; layouts are preserved
  across navigation.
- Provider values that change now replace their subtree so consumers read the
  new value.
- `renderToString` runs the document/head pipeline when rendering a full page.
- Streaming (`renderToStream`) emits the shell and async boundaries, not
  progressively hydrating streamed subtrees. See
  [SSR and hydration](../concepts/ssr-and-hydration.md#streaming-contract).

## Known limitations carried forward

HMR still performs a full page reload, `dangerouslySetInnerHTML` is still not
supported, and there is no React-style server component or edge runtime target.

## Migration from v0.2.0 to v0.3.0

v0.3.0 is a compatibility release: the framework API is unchanged. Applications keep importing the
same subpaths, using the same route conventions and the same `jango.config.ts`.

### Upgrade

```bash
pnpm add jango-web@0.3.0
# or
npm install jango-web@0.3.0
```

### Project scaffolding

```bash
npx jango-web create my-app
```

`jango create` ships with the framework package and offers four templates (`minimal`, `dashboard`,
`blog`, `forms`). See [create](./create.md).

### Behaviour changes worth knowing

- **`notFound()`** is available from `jango-web/router` and from `jango-web`. Throwing it from
  a loader or action renders the not-found boundary with a 404 status instead of the error
  boundary. Existing error handling is unchanged.
- **`onUpdate()`** now runs exactly once after the next re-render of the component, and never
  during server rendering. If you relied on it running during SSR (unsupported), move that work to
  `onMount()` or an effect.
- **`computed()`** releases dependencies it no longer reads. Values that previously stayed
  subscribed to unrelated signals stop recomputing; observable behavior is the same except for
  fewer recomputations.
- **Concurrent SSR** is reference counted, so overlapping async renders no longer disable each
  other's SSR mode. No API change.
- **`jango create`** gained `--template` and `--dir`, and installs dependencies only with
  `--install` (unchanged). Its output text now reports the template and the package manager.
- **Template layout**: the generated project now contains `src/pages/index.tsx`, `src/pages/about.tsx`,
  `src/components/Counter.tsx`, `src/app.css` and `public/favicon.svg`. The previous template's
  `src/pages/api/hello.ts` example route is not included in `minimal`; add API routes under
  `src/pages/api/` as documented.

### Breaking changes

None to the runtime or public exports. The only user-visible break is the generated project layout
described above, which only affects projects created from the template (existing projects are not
modified).

## Migration from v0.3.0 to v0.4.0

v0.4.0 renames the framework to Jango. Runtime behavior does not change.

### Package and CLI

- The npm package `@fumaly/exo` becomes `jango-web`: `npm install jango-web`.
- `npx @fumaly/exo` becomes `npx jango-web`.
- The `exo` command becomes `jango`. Scripts such as `"dev": "exo dev"` become `"dev": "jango dev"`.
- The standalone generator is `create-jango-app` (`npx create-jango-app my-app`). It is also available as `jango create`.

### Files and configuration

- Rename `exo.config.ts` to `jango.config.ts`.
- The CSRF cookie is `jango_csrf`, the header is `x-jango-csrf` and the form field is `__jango_csrf`.
- Internal endpoints are `/_jango/data` and `/_jango/actions`.
- Environment variables use the `JANGO_` prefix: `JANGO_PORT`, `JANGO_HOST`, `JANGO_DEBUG` and `JANGO_TEMPLATES_DIR`.

### Imports and types

- `@fumaly/exo`, `@fumaly/exo/router`, `@fumaly/exo/server` and `@fumaly/exo/client` become `jango-web`, `jango-web/router`, `jango-web/server` and `jango-web/client`.
- `jsxImportSource: "@fumaly/exo"` becomes `"jango-web"`.
- Public types named `Exo*` are now `Jango*`, for example `ExoComponent` becomes `JangoComponent`.

There is no codemod. Searching the project for `@fumaly/exo`, `exo.config`, `exo_csrf`, `x-exo-` and `Exo` finds every occurrence.

## Migration from v0.4.1 to v0.4.2

v0.4.2 is additive. Existing v0.4.1 projects keep working without code changes.

### Upgrade

```bash
npm install jango-web@0.4.2
# or
npx jango upgrade
```

### Vercel deployments

`jango build` now emits `.vercel/output` by itself when `VERCEL=1` is set, so a Git-connected Vercel
project deploys without configuration. Remove the workaround that v0.4.1 required:

```json
{
  "buildCommand": "npx jango build --target vercel"
}
```

Also remove `framework`, `outputDirectory` and `builds` from `vercel.json` if they point at `dist/`
or `public/`; the Build Output API replaces all of them. `framework: null` is harmless.

No other change is required: `--target vercel`, `deploy.target` and the other adapters behave the
same.

## Migration from v0.4.0 to v0.4.1

v0.4.1 is additive. Existing v0.4.0 projects keep working without code changes.

### Upgrade

```bash
npm install jango-web@0.4.1
# or
npx jango upgrade
```

### New capabilities

- Deployment adapters: `jango build --target <platform>` emits Vercel Build Output API v3
  (`.vercel/output`), Netlify Functions (`netlify/functions/ssr.mjs`, `netlify.toml`), Cloudflare
  Workers (`dist/deploy/cloudflare/worker.js`, `wrangler.toml`), Cloudflare Pages
  (`dist/deploy/cloudflare-pages`) or a prerendered static directory (`dist/deploy/static`).
- `jango deploy [--target <platform>]` builds and emits in one step, with CI target detection from
  `VERCEL`, `NETLIFY`, `CF_PAGES` and `WORKERS_CI`/`CLOUDFLARE_WORKERS`.
- `jango preview` builds for production and serves the output on port 4173.
- New configuration keys: `deploy.target`, `deploy.projectName`, `deploy.compatibilityDate`,
  `server.streaming` and `server.trustProxy`.
- `dist/server/handler.js` is a platform-neutral fetch handler that adapters wrap.
- `createServer({ trustProxy })` and `close({ timeout })` for graceful shutdown with a grace period.

### Behavior changes

- `jango build` writes `dist/server/handler.js` in addition to `dist/server/entry.js`, and fails
  when a required artifact (server entry, handler, client manifest, page chunk or page stylesheet)
  is missing.
- The production server handles SIGINT/SIGTERM itself: it stops accepting connections, lets
  in-flight requests finish for up to 10 seconds, then exits.
- `server.streaming: true` streams page HTML; the document head is then built from route metadata,
  so `useHead()` values collected during render are not part of the streamed shell.
- 4xx responses are no longer reported to `onError`/the console; only 5xx failures are.
- The adapter notes and `wrangler.toml` are only generated when absent, so an existing Netlify or
  Wrangler configuration is preserved.

### Breaking changes

None to public exports or the request pipeline.
