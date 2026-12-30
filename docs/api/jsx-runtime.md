# API reference: JSX runtime

The automatic JSX runtime. TSX compiles to imports from `jango-web/jsx-runtime` (production) or `jango-web/jsx-dev-runtime` (development).

## Exports

| Name                                                         | Description                                          |
| ------------------------------------------------------------ | ---------------------------------------------------- |
| `jsx(type, props, key?)`                                     | Element factory for dynamic children                 |
| `jsxs(type, props, key?)`                                    | Element factory for static children                  |
| `jsxDEV(type, props, key, isStaticChildren, source?, self?)` | Development factory with source-aware validation     |
| `Fragment`                                                   | Fragment marker                                      |
| `JSX`                                                        | Type namespace (`Element`, `IntrinsicElements`, ...) |

The `jango-web` main entry re-exports all of these, so user code rarely imports the subpaths directly.

## Behavior

- Invalid element types (undefined, numbers, lowercase strings that are not tags) throw a `TypeError` with the source location in dev builds.
- Duplicate keys among static children produce a development warning.
- Children normalization matches the component model: text, arrays, fragments; `null`/booleans dropped.

## TypeScript

Declare JSX support by pointing your tsconfig at the runtime:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "jango-web"
  }
}
```

The `JSX` namespace provides `IntrinsicElements` for common HTML and SVG elements (plus a permissive fallback for the rest), event handler props (`onClick`, `onInput`, ...), and attribute types (`className`/`class`, `style` objects, `data-*`/`aria-*` pass-throughs).
