# Introduction

Jango is a full-stack JavaScript framework for building web applications. It is **standalone**: its JSX runtime, component system, renderer, reactivity, router, HTTP server, compiler pipeline, bundler and CLI are all implemented by the framework itself.

## What Jango is

- **A component model.** You write TSX; Jango compiles it with its own automatic JSX runtime (no React) and renders it on the server and in the browser.
- **A reactive runtime.** `state()`, `effect()`, `memo()`, `computed()`, `batch()`, `untrack()` and `cleanup()` form a small dependency-tracking system. Components re-render when the reactive values they read change.
- **A full-stack router.** Files under `src/pages/` become routes, with dynamic segments, catch-all routes, nested layouts, route groups, loaders, loading/error boundaries and client navigation. Modules under `src/pages/api/` become HTTP endpoints using standard `Request`/`Response` objects.
- **Server actions and forms.** Modules marked `"use server"` run only on the server; the browser receives generated stubs. `<Form>` adds pending states, validation errors and redirect-after-submit.
- **A server runtime.** Middleware, cookies, signed sessions, JSON helpers, request body limits and CSRF protection are built in.
- **A build system.** `jango dev` serves and rebuilds your app as you edit; `jango build` produces a self-contained production server bundle plus hashed client assets.
- **A project generator.** `create-jango-app` and `jango create` scaffold a project from four templates (`minimal`, `dashboard`, `blog`, `forms`).
- **Deployment adapters.** One production build, emitted for Vercel (Build Output API), Netlify Functions, Cloudflare Workers, Cloudflare Pages, Node.js servers and static hosting.

## What Jango is not

Jango is not a wrapper around another framework. React, Vue, Svelte, Next.js, Nuxt, Remix and Vite are neither imported nor embedded. The only third-party runtime dependency is [esbuild](https://esbuild.github.io), used as a low-level TypeScript/TSX-to-JavaScript transpiler and bundling engine. Jango owns all framework behavior, public APIs and orchestration on top of it.

## Should you use it?

v0.4.2 implements every subsystem listed above in this repository. Unit, integration and end-to-end tests cover them, including an example application that exercises SSR, hydration, nested routing, loaders, actions and forms.

## Limitations

Jango does not include:

- Progressive hydration of streamed output: `renderToStream` emits a shell plus async-component boundaries, and hydration runs on the final DOM
- In-place HMR with state preservation: the dev server rebuilds and reloads the page
- Server components in the React sense, or React Server Components. Edge deployments use the
  Cloudflare adapters, which bundle the Node handler for `workerd` with `nodejs_compat`
- Concurrent rendering, Suspense in the React sense, portals, or refs
- A CSS language, preprocessor, or CSS-in-JS: plain CSS files and inline style objects only
- `dangerouslySetInnerHTML`: deliberately not supported; there is no raw HTML injection channel

These boundaries are documented and covered by the test suite.

## Next steps

- [Installation](./installation.md)
- [Quick start](./quick-start.md)
- [Project structure](./project-structure.md)
- [Migration guides](./migration.md)
- [Deployment](../deployment/adapters.md)
- [Testing](../development/testing.md)
