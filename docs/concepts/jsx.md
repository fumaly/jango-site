# JSX

Jango implements its own automatic JSX runtime. Your TSX compiles to calls to `jsx`/`jsxs` (or `jsxDEV` in development) imported from `jango-web/jsx-runtime`, the same runtime the `jango-web` package re-exports. React is not involved.

## Setup

Your `tsconfig.json` needs:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "jango-web"
  }
}
```

That is all: the compiler and the editor resolve JSX types and the runtime through `jango-web`.

## Elements

JSX compiles to framework VNodes:

```tsx
const el = <div id="root">Hello</div>;
```

Both HTML and SVG elements are supported, with SVG attributes kept case-sensitive (`viewBox`, `strokeWidth`, `gradientUnits`). Attributes accept both React-style camelCase names (`className`, `htmlFor`, `tabIndex`) and native names (`class`, `for`).

## Children

All the usual child forms work:

```tsx
<div>text</div>
<div>{42}</div>
<div>{condition ? 'yes' : 'no'}</div>
<div>{items.map((item) => <span key={item.id}>{item.name}</span>)}</div>
<div>{null}{true}{undefined}</div>   {/* renders nothing */}
```

- Strings and numbers render as text.
- Arrays are flattened; give keyed children a `key` so updates preserve DOM identity.
- `null`, `undefined` and booleans render nothing.

## Fragments

```tsx
import { Fragment } from 'jango-web';

const list = (
  <Fragment>
    <dt>jango</dt>
    <dd>a framework</dd>
  </Fragment>
);

// or the short syntax
const list2 = (
  <>
    <dt>jango</dt>
    <dd>a framework</dd>
  </>
);
```

## Events

Props like `onClick` attach DOM event listeners in the browser (`onDblClick` → `dblclick`, `onMouseEnter` → `mouseenter`). On the server, event props are never serialized into HTML.

## Styles

`style` accepts an object (camelCase keys are converted to kebab-case; numbers get `px` except for unitless properties like `opacity` and `z-index`) or a string:

```tsx
<div style={{ marginTop: 8, opacity: 0.9 }} />
<div style="margin-top:8px" />
```

## Security rules

- All text is HTML-escaped server-side; all attribute values are escaped.
- `javascript:` and `vbscript:` URLs in `href`/`src` are refused (development builds log a warning).
- `data:` URLs are only allowed for `image/*` and `font/*`.
- Event handlers never appear in server HTML.
- There is no `dangerouslySetInnerHTML`; using it logs a warning and is ignored.

## What JSX in Jango does not support

- Refs (`ref` prop is ignored with a warning)
- Raw HTML injection (`dangerouslySetInnerHTML`)
- JSX pragmas other than the automatic runtime (classic `React.createElement` is not used)
