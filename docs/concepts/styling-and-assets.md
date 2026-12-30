# Styling and assets

Jango ships a practical asset pipeline: plain CSS, a public directory, and hashed build output. It does not invent a CSS language.

## CSS

Import CSS files from your app or page modules:

```tsx
// src/app.tsx
import { component, type Props } from 'jango-web';
import './app.css';
```

- The bundler collects every CSS import reachable from each page and emits one CSS bundle per page (shared CSS is shared, not duplicated).
- In development, CSS is served from memory and injected as a `<link>` in the page.
- In production, CSS is written to `dist/client/chunks/`, content-hashed, and linked with immutable cache headers.
- Plain CSS only: no Sass, no CSS modules, no CSS-in-JS in v0.2.0.

## Inline styles

Style objects work on any element (see [JSX](./jsx.md)):

```tsx
<div style={{ marginTop: 8, opacity: 0.9 }} />;
```

## The public directory

Files in `public/` are served at `/` in development and copied into `dist/client/` during a build:

```
public/favicon.svg  →  /favicon.svg
public/robots.txt   →  /robots.txt
```

## Imported assets

Binary imports (images, fonts, media) are emitted as hashed files under `dist/client/assets/`:

```tsx
import logo from './logo.svg';

<img src={logo} alt="Logo" />;
```

Asset names get a content hash in production; their URLs are stable per build.

## Cache headers

| Path                                           | Cache-Control                         |
| ---------------------------------------------- | ------------------------------------- |
| `/chunks/*`, `/assets/*` (hashed build output) | `public, max-age=31536000, immutable` |
| Everything else (public files, HTML)           | `no-cache`                            |

## Content types

Common types (html, js, css, json, svg, png/jpg/webp/avif, woff/woff2, ttf/otf, txt, xml, wasm, pdf, ...) are served with correct `Content-Type` and `X-Content-Type-Options: nosniff`.
