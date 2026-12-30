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
npm run build    # runs css, then jango build → dist/
npm run start    # jango start (serve the production build)
```

## License

Jango is licensed under [MIT](LICENSE)