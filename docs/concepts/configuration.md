# Configuration

Configuration lives in `jango.config.ts` at the project root.

```ts
import { defineConfig } from 'jango-web';

export default defineConfig({
  app: {
    name: 'My Jango Application',
    description: 'What this app does.',
  },
  server: {
    port: 3000,
    host: 'localhost',
  },
  build: {
    outDir: 'dist',
    minify: true,
    sourcemap: true,
    target: 'es2022',
  },
  dev: {
    port: 3000,
    host: 'localhost',
    open: false,
  },
  routes: {
    pagesDir: 'pages',
    appFile: 'app.tsx',
    notFoundFile: '404.tsx',
  },
});
```

## Options

| Option                     | Default                              | Description                                  |
| -------------------------- | ------------------------------------ | -------------------------------------------- |
| `app.name`                 | `"Jango Application"`                | Document title default                       |
| `app.description`          | `""`                                 | Meta description                             |
| `server.port`              | `3000`                               | Production port (`0` = ephemeral)            |
| `server.host`              | `"localhost"`                        | Production host                              |
| `dev.port`                 | `server.port`                        | Dev server port                              |
| `dev.host`                 | `server.host`                        | Dev server host                              |
| `dev.open`                 | `false`                              | Open the browser after dev start             |
| `build.outDir`             | `"dist"`                             | Output directory (relative, no `..`)         |
| `build.minify`             | `true` in production, `false` in dev | Minify client output                         |
| `build.sourcemap`          | `true`                               | Emit source maps                             |
| `build.target`             | `"es2022"`                           | Client JS target (`es2022` or `esnext`)      |
| `routes.pagesDir`          | `"pages"`                            | Pages directory under `src/`                 |
| `routes.appFile`           | `"app.tsx"`                          | App layout module under `src/`               |
| `routes.notFoundFile`      | `"404.tsx"`                          | Custom 404 page file name                    |
| `server.bodyLimit`         | `1048576`                            | Request body limit in bytes                  |
| `server.streaming`         | `false`                              | Stream page HTML instead of buffering        |
| `server.trustProxy`        | `false`                              | Honour `X-Forwarded-*` from a proxy          |
| `data.staleTime`           | `30000`                              | Client loader cache lifetime (ms)            |
| `security.csp`             | `false`                              | Emit a nonce-based CSP header                |
| `security.allowNoOrigin`   | `false`                              | Allow state-changing requests without Origin |
| `deploy.target`            | `null`                               | Default deployment adapter target            |
| `deploy.projectName`       | `null`                               | Cloudflare worker/project name               |
| `deploy.compatibilityDate` | `"2024-09-23"`                       | Cloudflare compatibility date                |

Deployment options are covered in [deployment adapters](../deployment/adapters.md).

## Validation

Configs are validated on load. Errors point at the offending field:

```
[jango] server.port must be an integer between 0 and 65535, received "3000".
```

Unknown keys are rejected, so a typo fails the command instead of being silently ignored. A config file without a default export produces a clear error too.

## Precedence

For the effective port and host:

```
CLI flags (--port, --host)
  > environment (JANGO_PORT, JANGO_HOST)
    > jango.config.ts
      > defaults
```

`JANGO_PORT`/`JANGO_HOST` also affect `jango start` and the generated production server.

## Modes

- **development** (`jango dev`): dev runtime, no minification, dev JSX runtime, live rebuilds.
- **production** (`jango build`, `jango start`): minified hashed client output, self-contained server bundle.

The production server additionally reads `JANGO_PORT`, `PORT`, `JANGO_HOST` and `HOST` at startup.
