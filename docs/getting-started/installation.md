# Installation

## Requirements

- Node.js **22 or newer**
- npm, pnpm, yarn or bun

## Create a new project

Use the standalone generator or the framework CLI. Both run the same scaffolder:

```bash
npx create-jango-app my-app
# or
npx jango-web create my-app
cd my-app
npm run dev
```

The generator prompts for a template (`minimal`, `dashboard`, `blog`, `forms`), a package manager and whether
to initialize git, then installs dependencies. Non-interactive usage:

```bash
npx create-jango-app my-app --template dashboard --package-manager pnpm --yes
```

Generate only, without installing dependencies or initializing git:

```bash
npx create-jango-app my-app --no-install --no-git
```

See [create](./create.md) for every option.

## Install into an existing project

The framework is published as the `jango-web` package:

```bash
npm install jango-web
# or
pnpm add jango-web
```

The package provides the `jango` CLI (`node_modules/.bin/jango`), the runtime imports (`jango-web`, `jango-web/server`, `jango-web/jsx-runtime`), and TypeScript declarations. Its single runtime dependency is `esbuild`.

## Editor / TypeScript setup

Jango apps use `jsx: "react-jsx"` with `jsxImportSource: "jango-web"`, which makes TSX compile against Jango's JSX runtime. The template's `tsconfig.json` is a good starting point:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "jango-web",
    "moduleResolution": "bundler",
    "strict": true
  }
}
```

## Upgrades

Jango follows semver within 0.x: patch releases are safe upgrades, minor releases may add features and deprecate behavior. See [CHANGELOG.md](https://github.com/fumaly/jango/blob/main/CHANGELOG.md) for release notes.
