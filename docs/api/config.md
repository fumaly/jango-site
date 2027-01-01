# API reference: configuration

## `defineConfig(config)`

Identity helper for `jango.config.ts`, giving full type inference:

```ts
import { defineConfig } from 'jango-web';

export default defineConfig({
  app: { name: 'My jango Application' },
  server: { port: 3000, host: 'localhost' },
  build: { outDir: 'dist', minify: true },
});
```

See [configuration concepts](../concepts/configuration.md) for the full option table, precedence (CLI > env > config > defaults) and validation rules.

## Types

```ts
interface UserConfig {
  app?: { name?: string; description?: string };
  server?: {
    port?: number;
    host?: string;
    bodyLimit?: number;
    streaming?: boolean;
    trustProxy?: boolean;
  };
  build?: { outDir?: string; minify?: boolean; sourcemap?: boolean; target?: 'es2022' | 'esnext' };
  dev?: { port?: number; host?: string; open?: boolean };
  routes?: { pagesDir?: string; appFile?: string; notFoundFile?: string };
  data?: { staleTime?: number };
  security?: { csp?: boolean; allowNoOrigin?: boolean };
  deploy?: { target?: DeployTarget; projectName?: string; compatibilityDate?: string };
  plugins?: JangoPlugin[];
}

type DeployTarget =
  'node' | 'static' | 'vercel' | 'netlify' | 'cloudflare-workers' | 'cloudflare-pages';

type JangoMode = 'development' | 'production';
```

## Deployment options

```ts
export default defineConfig({
  deploy: {
    target: 'vercel', // default target for jango build/deploy
    projectName: 'my-app', // Cloudflare worker/project name
    compatibilityDate: '2024-09-23',
  },
});
```

| Option                     | Default        | Used by                              |
| -------------------------- | -------------- | ------------------------------------ |
| `deploy.target`            | `null`         | `jango build`, `jango deploy`        |
| `deploy.projectName`       | `package.json` | Cloudflare Workers                   |
| `deploy.compatibilityDate` | `2024-09-23`   | Cloudflare Workers (`wrangler.toml`) |

See [deployment adapters](../deployment/adapters.md) for the emitted artifacts.

## Server runtime options

| Option              | Default | Description                                                  |
| ------------------- | ------- | ------------------------------------------------------------ |
| `server.bodyLimit`  | 1 MiB   | Request body limit for JSON, action and API requests         |
| `server.streaming`  | `false` | Stream page HTML as it renders                               |
| `server.trustProxy` | `false` | Honour `X-Forwarded-Host`/`X-Forwarded-Proto` behind a proxy |
