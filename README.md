## Description

This repo contains source code for the [jango.js.org](https://jango.js.org) site.

## Getting started

```bash
npm install
npm run docs     # regenerate src/content/docs.generated.ts from docs/*.md
npm run css      # compile Tailwind → src/styles/generated.css
npm run dev      # jango dev → http://localhost:3000
```

Production:

```bash
npm run build    # css + jango build → dist/, then .vercel/output
npm run start    # jango start (serve dist/server/entry.js)
npm test         # build, then exercise the production server and Vercel function
```

`npm run build` writes two things:

- `dist/` — `client/` (hashed chunks, CSS, assets, public files) and
  `server/entry.js` (the long-running Node server used by `npm start`) plus
  `server/handler.mjs`, the same SSR runtime exported as a request handler.
- `.vercel/output/` — Vercel's [Build Output API](https://vercel.com/docs/build-output-api/v3):
  static files in `static/`, the SSR runtime as the `render` Node.js function,
  and routing that serves static files first and every other request through
  the function.

## Deploying to Vercel

Import the GitHub repository in the Vercel Dashboard. `vercel.json` pins the
build (`npm run build`) and install (`npm ci`) commands, and the build emits
`.vercel/output`, so no Vercel CLI step is needed. Node.js 22 is used for both
the build and the function.

## License

Jango is licensed under [MIT](LICENSE)