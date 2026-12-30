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
  server?: { port?: number; host?: string };
  build?: { outDir?: string; minify?: boolean; sourcemap?: boolean; target?: 'es2022' | 'esnext' };
  dev?: { port?: number; host?: string; open?: boolean };
  routes?: { pagesDir?: string; appFile?: string; notFoundFile?: string };
}

type JangoMode = 'development' | 'production';
```
