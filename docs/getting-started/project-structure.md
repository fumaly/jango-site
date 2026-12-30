# Project structure

A standard Jango project looks like this:

```
my-app/
├── jango.config.ts        # framework configuration
├── package.json
├── tsconfig.json
├── public/              # static files served as-is at /
│   └── favicon.svg
└── src/
    ├── app.tsx          # layout component wrapping every page
    ├── app.css          # global styles (imported by app.tsx)
    ├── actions/         # "use server" action modules (server-only)
    │   └── notes.ts
    ├── components/      # shared components (any location outside pages/)
    │   └── Counter.tsx
    ├── middleware.ts    # optional request middleware
    └── pages/           # file-based routes
        ├── index.tsx    # GET /
        ├── about.tsx    # GET /about
        ├── 404.tsx      # custom not-found page
        ├── blog/
        │   ├── loading.tsx # loading boundary
        │   ├── error.tsx   # error boundary
        │   ├── index.tsx   # GET /blog
        │   └── [slug].tsx  # GET /blog/:slug
        ├── dashboard/
        │   ├── layout.tsx  # nested layout with loader
        │   └── index.tsx   # GET /dashboard
        └── api/            # API routes (server-only)
            ├── hello.ts    # /api/hello
            └── users/
                └── [id].ts # /api/users/:id
```

## Conventions

| Path                         | Purpose                                                                                              |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| `src/app.tsx`                | Optional layout. Receives `{ children, params, query, url, route }` and wraps every page.            |
| `src/pages/**`               | Pages (default-exported components) and API routes (method exports).                                 |
| `src/pages/api/**`           | API routes. Any module under an `api` directory is server-only and excluded from the browser bundle. |
| `src/pages/404.tsx`          | Optional custom 404 page.                                                                            |
| `src/pages/**/layout.tsx`    | Nested layout for a route segment. Receives `children` and route props.                              |
| `src/pages/**/loading.tsx`   | Loading boundary shown while client navigation loads data.                                           |
| `src/pages/**/error.tsx`     | Error boundary for the segment (`{ error, reset }`).                                                 |
| `src/pages/**/not-found.tsx` | Not-found renderer for the segment.                                                                  |
| `src/actions/**`             | Modules with `"use server"`; exports become callable server actions.                                 |
| `src/middleware.ts`          | Optional `(context, next) => Response` middleware.                                                   |
| `src/pages/**/_*.tsx`        | Files starting with `_` are ignored by routing (co-locate components freely).                        |
| `public/**`                  | Copied into the build and served at `/`.                                                             |
| `dist/`                      | Build output (gitignored).                                                                           |

## Build output

```
dist/
├── client/
│   ├── chunks/          # per-page JS entries + shared chunks (content-hashed)
│   │   └── *.css       # page CSS
│   ├── assets/          # imported assets (images, fonts)
│   └── manifest.json    # route -> asset mapping
└── server/
    ├── entry.js         # self-contained production server (node dist/server/entry.js)
    ├── entry.js.map
    └── manifest.json    # route table
```

Public files are copied into `dist/client/` at build time.

## Configuration files

- `jango.config.ts`: typed configuration ([see configuration](../concepts/configuration.md)).
- `tsconfig.json`: uses `jsx: "react-jsx"` and `jsxImportSource: "jango-web"` so TSX compiles against the Jango runtime.
