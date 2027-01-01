# Create a project

Two commands generate a Jango project:

- `npx create-jango-app my-app` uses the standalone `create-jango-app` package.
- `npx jango-web create my-app` uses the scaffolder bundled with `jango-web`.

Both run the same code, ship the same templates and accept the same options. Use `create-jango-app` if you only need the generator. Use `jango create` if the project already depends on `jango-web`.

```bash
npx create-jango-app my-app
cd my-app
npm run dev
```

Requirements: Node.js 22 or newer, and npm, pnpm, yarn or bun.

## Prompts

1. **Project name**: validated before anything is written. `My App` becomes the directory `My App` and the package name `my-app`.
2. **Directory**: defaults to `./<project-name>`.
3. **Template**: `minimal`, `dashboard`, `blog` or `forms`.
4. **Package manager**: asked only when it cannot be detected from the environment.
5. **Git repository**: asked only when `git` is available.

`--yes` accepts all defaults.

## Options

| Option                       | Description                                              |
| ---------------------------- | -------------------------------------------------------- |
| `--template <name>`          | `minimal` (default), `dashboard`, `blog` or `forms`      |
| `--dir <path>`               | Target directory, relative to the current directory      |
| `--package-manager <name>`   | `npm`, `pnpm`, `yarn` or `bun`                           |
| `--install` / `--no-install` | Install dependencies after generating (default: install) |
| `--git` / `--no-git`         | Force or skip `git init`                                 |
| `-y`, `--yes`                | Non-interactive; accept defaults                         |
| `-t <name>`                  | Alias for `--template`                                   |
| `-h`, `--help`               | Print usage                                              |
| `-v`, `--version`            | Print the version                                        |
| `--`                         | Treat the rest of the arguments as the project name      |

Unknown options, unknown templates, unknown package managers, contradictory flags (`--install --no-install`) and extra positional arguments exit with code 2 before anything is written.

## Examples

```bash
# Interactive, then install and initialize git
npx create-jango-app my-app

# Non-interactive with a template
npx create-jango-app my-app --template dashboard --yes

# Nested directory and an explicit package manager
npx create-jango-app marketing --dir apps/marketing --package-manager pnpm

# Generate only; install later
npx create-jango-app my-app --yes --no-install --no-git

# The same commands through the framework CLI
npx jango-web create my-app --template dashboard --yes
```

## Templates

| Template    | Routes                                   | Demonstrates                                                          |
| ----------- | ---------------------------------------- | --------------------------------------------------------------------- |
| `minimal`   | `/`, `/about`                            | App shell, two pages, a reactive `state()` counter, global CSS        |
| `dashboard` | `/`, `/dashboard`, `/dashboard/activity` | Nested layouts, persistent sidebar, loaders, loading boundary, tables |
| `blog`      | `/`, `/blog/[slug]`, not-found           | Loaders, dynamic routes, `notFound()`, `useHead()` metadata           |
| `forms`     | `/`, `/feedback`                         | Route action validation, `"use server"` action, pending state, errors |

The templates live in `templates/` at the repository root. The release builds copy them into both published packages.

## Generated project

```
my-app/
├── src/
│   ├── app.tsx            # document shell
│   ├── app.css
│   ├── components/
│   └── pages/             # file-based routes
├── public/
├── package.json
├── jango.config.ts
├── tsconfig.json
├── .gitignore
└── README.md
```

`package.json` pins `jango-web` at the matching release, sets `"type": "module"` and defines these scripts:

```json
{
  "scripts": {
    "dev": "jango dev",
    "build": "jango build",
    "preview": "jango preview",
    "start": "jango start",
    "deploy": "jango deploy",
    "routes": "jango routes",
    "check": "jango check",
    "typecheck": "tsc --noEmit"
  }
}
```

`tsconfig.json` sets `"jsx": "react-jsx"` with `"jsxImportSource": "jango-web"`, strict mode and bundler module resolution.

## Package manager selection

1. `--package-manager`.
2. `npm_config_user_agent` (set by `npm exec`, `pnpm dlx`, `yarn dlx` and `bunx`).
3. A lockfile in the target directory.
4. The first available executable, in the order `pnpm`, `yarn`, `bun`, `npm`.
5. `npm`.

The install command is `npm install`, `pnpm install`, `yarn install` or `bun install`, and the dev command is printed with the same manager. If the chosen executable is missing, generation stops before writing anything. If an install fails, the project is kept and the exact retry command is printed. The scaffolder never switches package managers on its own.

## Safety

- Project names are validated. `/`, `\`, control characters and shell metacharacters are rejected.
- No shell interpolation: child processes are spawned with argument arrays.
- A non-empty target directory is never overwritten. An empty directory is reused.
- Symlinked targets and symlinks inside templates are refused.
- A failed copy removes the partially written project.
- `git init` failures are reported but never delete the project.

## Troubleshooting

**The directory already exists and is not empty**: pick another name or `--dir`. Existing files are never changed or deleted.

**Could not install dependencies**: the project is complete. `cd` into it and run the printed install command. Check registry access and credentials.

**git was not found**: install git or pass `--no-git`.

**The app cannot resolve `jango-web`**: the generated `package.json` pins `^<version>`. If that version is unavailable in your registry, install the package from the registry you trust.

**Unknown option**: run `create-jango-app --help` or `jango create --help` for the supported options.
