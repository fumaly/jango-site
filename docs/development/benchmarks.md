# Benchmarks

The repository includes a small, reproducible benchmark of the published
runtime bundle:

```bash
pnpm build
pnpm bench
```

`benchmarks/run.mjs` imports `dist/index.js` and `dist/server.js` and warms up
before measuring. It throws if a result is incorrect, so a benchmark run also
acts as a smoke test.

## Recorded run

Environment: Linux x64, 4 vCPU AMD EPYC 9B14, Node.js v24.22.3, release build
of v0.2.0 (2026-12-26). A single run on this machine:

| Benchmark                       | Iterations | Time     | Throughput      |
| ------------------------------- | ---------- | -------- | --------------- |
| `state -> memo -> read`         | 100,000    | 22.34ms  | 4,475,402 ops/s |
| `renderToString`, 200-item list | 1,000      | 142.16ms | 7,035 ops/s     |

These numbers measure micro-operations, not a full application or another
framework. Re-run on the same host and Node.js version before comparing
changes. CI does not enforce performance thresholds.

## Output sizes

From `pnpm build` and the example builds in this run:

- Release runtime bundle: 15 files, 237.5 kB of JavaScript (unminified entry
  facades plus shared chunks used by the published package).
- `jango-web` npm tarball: 341.3 kB packed, 1.4 MB unpacked, 133 files.
- `examples/dashboard` production output: 36 files, 510.7 kB total (JS, CSS and
  assets), 3 page routes.
- `examples/forms` production output: 499.6 kB total, 2 page routes.

Production output is minified by default; source maps are controlled by
`build.sourcemap`.

## Interpreting results

- SSR throughput depends on tree shape; this benchmark intentionally uses a
  fixed 200-item list so runs are comparable.
- Effect re-runs are microtask-batched. The reactivity benchmark uses `memo`
  because it is the synchronous, lazy derivation primitive; `computed`
  intentionally updates after the scheduled effect flush (see
  [Reactivity](../concepts/reactivity.md#computedfn)).
- Bundle sizes include all assets copied into `dist/client`, not only JavaScript.
