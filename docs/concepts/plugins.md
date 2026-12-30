# Plugins

Jango has a small plugin API for extending configuration, source compilation, builds, the dev server and server startup. Plugins are plain objects, ordered by declaration with optional `enforce: 'pre' | 'post'`.

```ts
// jango.config.ts
import { defineConfig, definePlugin } from 'jango-web';

const example = definePlugin({
  name: 'example',
  config(config) {
    return { ...config, app: { name: 'Example App' } };
  },
  transform(code, id) {
    if (id.endsWith('.example.ts')) {
      return code.replaceAll('__BUILD_TIME__', JSON.stringify(new Date().toISOString()));
    }
    return null;
  },
  buildStart(context) {
    console.log('building', context.config.root);
  },
});

export default defineConfig({ plugins: [example] });
```

## Hooks

| Hook             | When it runs                                        |
| ---------------- | --------------------------------------------------- |
| `config`         | Before validation; may return a replacement config  |
| `configResolved` | After merge with env/CLI overrides                  |
| `transform`      | For project source modules, before esbuild compiles |
| `buildStart`     | Before a production build                           |
| `buildEnd`       | After a production build, with `{ success, error }` |
| `devStart`       | Once the dev server is listening                    |
| `serverStart`    | Once the production server process is spawned       |
| `close`          | When the dev server shuts down or production exits  |

`transform(code, id)` may return a string, `{ code, map }`, `null` or `undefined`. Returning `null`/`undefined` leaves the module unchanged. Transforms run in plugin order and failures include the plugin name.

## Ordering

- `enforce: 'pre'` plugins run before normal plugins.
- Normal plugins run in declaration order.
- `enforce: 'post'` plugins run last.
- Built-in compilation steps (server action stubs, server-only guards, JSX runtime) are not plugins and cannot be replaced.

## Error handling

A hook that throws is reported as:

```text
[jango] plugin "example" failed in buildStart: <message>
```

Build failures retain the plugin name in formatted diagnostics. `close` failures are reported without masking earlier shutdown errors.

## Limitations

Plugins cannot add new route types, replace the renderer, or alter the internal esbuild plugin pipeline directly. They participate in source transforms and lifecycle events, not in runtime routing semantics. The API is intentionally small and may gain hooks in later releases.
