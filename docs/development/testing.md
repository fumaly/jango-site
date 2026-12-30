# Testing Jango applications and the framework

## Commands

Run these from the repository root:

```bash
pnpm install
pnpm build          # release bundle and published types, required before typechecking examples
pnpm typecheck      # root sources and every example
pnpm lint           # Biome formatting and lint rules
pnpm test:unit      # package unit tests
pnpm test:integration
pnpm test           # both vitest projects
pnpm bench          # reproducible runtime micro-benchmarks
pnpm verify:packages  # check both release tarballs (jango-web and create-jango-app)
```

## Test layout

- `packages/*/test` contains unit tests next to each package: VNode handling,
  reactivity, context, lifecycle, JSX runtime, the DOM renderer, hydration,
  routing, the HTTP pipeline, actions, cookies, sessions, the compiler and the
  bundler.
- `packages/create-jango-app/test` covers the scaffolder: argument parsing, name
  validation and normalization, package-manager detection, template generation,
  existing-directory protection, symlink refusal, install/git failure reporting
  and the interactive and non-interactive CLI flows.
- `tests/integration` contains integration and end-to-end tests. The global
  setup packs the `jango-web` and `create-jango-app` tarballs on every run, so a
  stale build cannot pass.
- `tests/fixtures/showcase` is a full application used for SSR, middleware,
  security headers, loaders, actions, forms, nested layouts and hydration.
- `tests/integration/hydrate-harness.mjs` hydrates the showcase production client
  bundle in happy-dom and reports the resulting DOM behavior as JSON.
- `tests/integration/template-harness.mjs` does the same for a template generated
  by `jango create`, driven by `JANGO_TEMPLATE`: reactive updates
  (`minimal`), navigation and nested layouts (`dashboard`), dynamic routes and
  not-found handling (`blog`), and a form submission against the route action
  (`forms`).
- `tests/integration/create.test.ts` installs the packed framework in a clean
  directory, runs `jango create` for all four templates, and type-checks, builds
  and serves them. It also installs `create-jango-app` on its own and scaffolds a
  project with it.

## What the integration suite covers

The suite creates a project with `jango create`, installs the tarball with npm,
type-checks the generated project and all public subpath exports, runs
`jango inspect`, `jango check` and `jango upgrade --dry-run`, exercises `jango dev`
(SSR, CSS, API, public files, 404, rebuilds), `jango build`, and `jango start`.
Every example is built and served over HTTP. The showcase fixture also submits
forms without JavaScript, invokes server actions from the browser stub, verifies
CSRF protection and checks session cookies.

The template consumer test additionally proves the published file lists:
the template `.gitignore` is shipped as `_gitignore` (npm strips `.gitignore`
from tarballs) and renamed during generation, the binary is executable, and
`jango.config.ts`/`README.md` contain no leftover placeholders.

## Writing a test

Unit tests use Vitest and import workspace sources through the aliases in
`vitest.config.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { computed, state } from '@fumaly/jango-core';

describe('computed', () => {
  it('invalidates when a dependency changes', () => {
    const count = state(1);
    const doubled = computed(() => count.value * 2);
    count.value = 4;
    expect(doubled.value).toBe(8);
  });
});
```

For DOM behavior, install happy-dom and mount real components rather than
mocking the renderer. For server behavior, use `createRequestHandler` with a
standard `Request` and assert on the standard `Response`.

## Production checks

`pnpm build` must be run before `pnpm typecheck` because examples resolve
`jango-web` through the generated `dist/types` declarations. A release should
also pass `pnpm test:integration`, which installs the packed tarball into a
temporary consumer app and performs the external-consumer check.
