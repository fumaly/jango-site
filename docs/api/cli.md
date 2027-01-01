# API reference: CLI

The `jango` binary (package `jango-web`):

```bash
npx jango-web <command>     # or, inside a project: npm exec -- jango <command>
```

## Commands

### `jango create [name] [--template <name>] [--dir <path>] [--install|--no-install]`

Scaffolds a project from the official templates. The standalone `create-jango-app` package runs the same scaffolder (`npx create-jango-app my-app`). `--template` accepts `minimal` (default),
`dashboard`, `blog` or `forms`; `--dir` chooses the target directory; `--package-manager` selects
`npm`, `pnpm`, `yarn` or `bun`; `--git`/`--no-git` controls repository initialization; `--yes`
skips the interactive prompts. Prints next steps. Fails for invalid names and non-empty target
directories, and never overwrites files. See [create](../getting-started/create.md).

### `jango dev [--port] [--host] [--open]`

Starts the development server. See [the dev server](../concepts/dev-server.md).

### `jango build [--outDir <dir>] [--target <platform>]`

Production build into `dist/` (configurable): client chunks + CSS (hashed), the self-contained server bundle, the platform-neutral handler bundle, copied public files, and both manifests.

With `--target` (or `deploy.target` in `jango.config.ts`), the matching deployment adapter also emits its artifacts. Targets: `node`, `static`, `vercel`, `netlify`, `cloudflare-workers`, `cloudflare-pages`. When `VERCEL=1` is set, the Vercel adapter runs without a flag so Vercel's own build command produces `.vercel/output`. See [deployment adapters](../deployment/adapters.md).

### `jango preview [--port] [--host]`

Builds for production and serves the output locally on port 4173 (override with `--port`). Use it to check the production build, hashed assets and streaming before deploying.

### `jango deploy [--target <platform>]`

Builds and emits the deployment artifacts for a platform. The target comes from `--target`, then `deploy.target`, then CI environment variables (`VERCEL=1`, `NETLIFY=true`, `CF_PAGES=1`, `CLOUDFLARE_WORKERS=1`/`WORKERS_CI=1`). Prints the artifacts written and the next deploy command.

### `jango start [--port] [--host]`

Runs `node dist/server/entry.js` with `JANGO_PORT`/`JANGO_HOST` applied. Errors clearly when no build exists. Forwards SIGINT/SIGTERM and mirrors the exit code; the production server stops accepting connections, lets in-flight requests finish and exits.

### `jango routes`

Prints the discovered route table (type, route, file).

### `jango inspect [--json]`

Prints the resolved configuration, app/server/build settings, plugin names, routes with layouts, not-found configuration and server actions. `--json` emits machine-readable output for tooling.

### `jango check [--no-types]`

Loads and validates `jango.config.ts`, discovers routes and actions (surfacing route conflicts) and then runs `tsc --noEmit` when a `tsconfig.json` and local TypeScript installation exist. `--no-types` skips the compiler step.

### `jango upgrade [--dry-run] [--no-install]`

Updates `jango-web` in `package.json` to `^<CLI version>` and installs with the detected package manager. `--dry-run` prints the planned change; `--no-install` writes `package.json` without installing.

### `jango --version` / `jango --help`

Version and help (command-specific help via `jango <command> --help`).

## Exit codes

| Code | Meaning                                                      |
| ---- | ------------------------------------------------------------ |
| 0    | success                                                      |
| 1    | runtime failure (build error, invalid project, server error) |
| 2    | usage error (unknown command, bad flags)                     |

## Environment variables

| Variable              | Effect                                                              |
| --------------------- | ------------------------------------------------------------------- |
| `JANGO_PORT` / `PORT` | Server port (start, and generated prod server)                      |
| `JANGO_HOST` / `HOST` | Server host                                                         |
| `JANGO_PKG_MANAGER`   | Force install package manager for `--install` (`pnpm`/`npm`/`yarn`) |
| `JANGO_DEBUG=1`       | Print full error stacks from the CLI                                |
| `VERCEL=1`            | `jango build`/`jango deploy` target detection (set by Vercel)       |
| `NETLIFY=true`        | `jango deploy` target detection (set by Netlify)                    |
| `CF_PAGES=1`          | `jango deploy` target detection (set by Cloudflare Pages)           |
| `WORKERS_CI=1`        | `jango deploy` target detection (set by Workers Builds)             |
| `NO_COLOR`            | Disable terminal colors                                             |
