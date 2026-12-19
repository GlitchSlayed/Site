# Bun 1.5 toolchain upgrade

The site pins Bun 1.5.0 in `package.json`. Both GitHub workflows read that pin and install from the frozen lockfile. Local Astro scripts resolve the installed CLI and run it with Bun. [Bun 1.5 release notes](https://bun.com/blog/bun-v1.5) · [Bun 1.5.0 release](https://github.com/oven-sh/bun/releases/tag/bun-v1.5.0)

## Before and after

Measurements were taken on Linux x86-64 on a Ryzen 5 3600, comparing commit `5a2c465` under Bun 1.4.4 with the upgrade under Bun 1.5.0. Both used the same content and Git identity in a temporary checkout. Times are medians of three runs unless indicated. RSS is the median of per-run peak resident memory from GNU `time` (maximum process RSS, without summing simultaneous workers). Sizes are apparent file sizes. The package count is the Linux install count reported by Bun.

| Workload | Bun 1.4.4 | Bun 1.5.0 | Peak RSS before → after |
| --- | ---: | ---: | ---: |
| Site dependencies declared (includes Playwright workspace) | 31 | 28 | |
| Packages installed | 387 | 372 | |
| Clean `node_modules` size | 394.23 MiB | 378.18 MiB | |
| Frozen install, empty package cache | 9.84 s | 7.48 s | 103.5 → 47.7 MiB |
| Frozen install, warm package cache | 0.02 s | 0.02 s | 19.8 → 16.7 MiB |
| Dev launch to first successful `/Site/` response | 1.42 s | 1.32 s | |
| Quick build | 1.79 s | 1.71 s | 1,220 → 1,217 MiB |
| Full build | 2.10 s | 2.00 s | 1,207 → 1,195 MiB |
| Astro check | 5.28 s | 4.80 s | 1,775 → 1,514 MiB |
| Incremental quick check, including Astro type sync | — | 0.64 s | — → 351 MiB |
| Complete unit suite | 1.33 s (138 Vitest + 12 Bun) | 0.92 s (150 Bun) | 385.4 → 279.1 MiB |
| Quick build output | 22,567,960 B | 22,567,960 B | |
| Full build output | 23,344,854 B | 23,344,839 B | |

Each install started with no `node_modules`. Cold installs used an empty Bun package cache and include network time. Warm installs reused the package cache from the immediately preceding cold run. Earlier build/check artifacts could warm subsequent runs in each checkout, and each full build followed a quick build. The old unit time sums both commands per run, and its peak RSS uses the larger of the two. Dev timing includes the first page render. The quick checker took 0.71 s with fresh generated types and 0.63–0.64 s on the two subsequent runs. Bun's checker itself reported about 72 ms for the first run and 6 ms for each incremental run.

The original site install, Astro check, unit/core tests, builds and Chromium suite passed. Astro check reported two existing `VTKLoader` deprecation hints. The original TS config failed direct Bun checking with `TS5102` and `TS5090` for `baseUrl` and the resulting nonrelative aliases.

## Tests and type checking

Before changing test imports, Bun 1.5's Vitest adapter ran all 150 existing site tests across 10 files, with 692 assertions. The native suite matched those counts. `bun run test` selects the site's `./tests` directory and isolates files, so the uPlot module mock and patched DOM APIs stay within their owning files. Bun creates the jsdom environment for the plot, MDX and lander input tests. Canvas and layout behavior still use test doubles. The plot tests now unmount the React roots and await cleanup. Coverage ran successfully through the native runner. The Playwright browser workspace and the separate editor submodule retain their own test entry points.

`bun run check:quick` syncs Astro's generated declarations and runs `bun check --no-script -i`. The flag invokes the built-in checker directly even though the project has a script named `check`. The project uses relative alias targets and explicitly includes Bun types for TypeScript 7.1. In a temporary diagnostic probe, both checkers reported the same TS2322 assignment error in a TypeScript file. Astro check also reported an error inside an `.astro` template. Removing the direct TypeScript dependency in a scratch install caused Astro check to prompt to install it, so the site retains TypeScript 5.9 for Astro check. [Bun type checking](https://bun.com/docs/runtime/check) · [Astro and TypeScript](https://docs.astro.build/en/guides/typescript/)

## Dependency and CI audit

| Dependency or group | Decision |
| --- | --- |
| Astro, `@astrojs/mdx`, `@astrojs/react`, `@astrojs/rss`, `@astrojs/sitemap` | Keep static routing and rendering, MDX, React islands, feeds and sitemap generation. |
| `@astrojs/markdown-satteri`, `satteri`, `satteri-katex`, `katex` | Keep the Markdown integration, direct Satteri RSS and AST use, math plugin and interactive equation renderer. |
| `mdast-util-from-markdown`, `@types/mdast`, `@types/unist` | Keep Markdown AST parsing and its directly imported types. Drop the direct Unist types pin. Compatible Unist types still come from the parsers. |
| `astro-pagefind`, `pagefind` | Keep the Astro integration and its existing Pagefind 1.6.0 dependency. Drop the duplicate direct declaration. |
| React, React DOM, their types, `@paper-design/shaders-react` | Keep rendering, hydration and the site shader components. |
| Three.js, its types, `occt-import-js`, uPlot | Keep WebGL rendering, CAD tessellation and interactive charts. |
| Sharp | Keep native PNG generation and its explicit lifecycle trust. Remove unused trust entries for esbuild and workerd. |
| `@astrojs/check`, TypeScript, Biome | Keep Astro diagnostics and the repository's formatter. Bun's quick checker covers TypeScript and TSX. |
| Vitest, jsdom, `@types/jsdom`, `@types/bun` | Remove Vitest, its config and the now-unused jsdom declarations. Retain jsdom and add Bun declarations for `bun:test`. |
| Playwright | Keep the pinned browser workspace and install its matching Chromium headless shell in CI. |

Existing package versions remain locked. The removed Vitest-specific `es-module-lexer` 2.x and Unist 2.x entries let Bun hoist the versions already used elsewhere in the graph. The Bun production defaults for `Bun.serve()`, `bun build` and Bun's CSS targets do not set Astro's Vite build behavior. JSX still uses the existing React setting, and the awaited assertions and native module mock passed with Bun 1.5.

Astro's collection glob and Vite own content discovery and client asset URLs. Switching to `import.meta.glob` or `Bun.Glob` would couple content discovery to another loader for a scan of two shallow directories. OpenCascade's Emscripten loader owns its WASM initialization and browser path. Bun asset and WASM imports provide no measured advantage here. The current synchronous frontmatter scan uses a runtime-neutral filesystem API, and the site has no custom build-output writer that would benefit from `Bun.file` or `Bun.write`.

CI keeps Astro checks and unit tests parallel. The PR browser job uses the merge checkout's first parent to detect site changes before installing dependencies. Eligible pushes to `main` get the production build in Pages. CI caches the Bun package store, Astro's downloaded fonts and the Playwright browser. It regenerates content, site output and search indexes on each required build. Workflow syntax passed `actionlint`. Hosted cache hit rates and wall time remain unmeasured. [Astro cache directory](https://docs.astro.build/en/reference/configuration-reference/#cachedir)

## Ahead-of-time compilation

All executables were built in a temporary directory. Astro startup used seven `--version` invocations. Pagefind and Sharp execution used three runs. Each compile variant was measured once.

| Experiment | Compile time / peak RSS | Executable | Execution |
| --- | ---: | ---: | --- |
| Normal Astro CLI | — | — | 16.0 ms version startup, 27 MiB RSS. Full build 2.00 s. |
| `bun compile astro` | 4.83 s / 734 MiB | 176.6 MiB | 7.1 ms version startup, 49 MiB RSS. Build exited after 0.15 s at 102 MiB RSS. |
| Astro with `--aot-allow-code-from-disk` | 4.28 s / 788 MiB | 176.8 MiB | 6.8 ms version startup, 33 MiB RSS. Build exited after 0.10 s at 86 MiB RSS. |
| Astro with disk loading and `--external vite` | 3.07 s / 681 MiB | 163.7 MiB | Build exited after 0.71 s at 450 MiB RSS. |
| Pagefind CLI wrapper with disk loading | 0.60 s / 194 MiB | 75.7 MiB | 0.34 → 0.32 s indexing, 258 → 239 MiB RSS. First compile plus run cost 0.92 s. |
| Sharp social card probe with disk loading | 0.76 s / 301 MiB | 96.5 MiB | 0.09 → 0.07 s per PNG, 62 → 78 MiB RSS. First compile plus run cost 0.83 s. |

Both standard compiled Astro builds failed looking for Vite's `dist/client/client.mjs` in `/$bunfs/root`. Externalizing Vite passed that check and then failed during Astro content sync when disk-loaded code tried to import bundled `piccolore`. The compiler flagged dynamic imports and native addon fallback paths in Astro, Rolldown and Satteri. Those warnings are additional investigation areas, since the build failures occurred earlier than the complete integration pipeline. The standalone Pagefind run produced byte-identical index directories from the same site input, and the Sharp probe produced a byte-identical PNG. Both still rely on their platform binaries. The small measured savings and executable sizes give no basis to add AOT compilation or executable caching to CI. Revisit if Astro can build through the bundled/disk module boundary or a repeatedly invoked standalone utility shows an end-to-end gain. [Bun compiler troubleshooting](https://bun.com/docs/compiler/troubleshooting)

## Production verification

Clean frozen installs, both checkers, all unit and browser regressions, the separate lander browser verification, quick and full builds, and production preview passed. The native CAD tests tessellated a real STEP AP214 model using OpenCascade and loaded the FEA fixtures. Chromium exercised Three.js and uPlot, the keyboard-driven responsive interface, theme changes, search and mocked Giscus retry/theme behavior.

The before and after builds emitted the same 42 HTML paths. HTML was byte-identical after normalizing the generated drawing IDs, and common non-Pagefind assets matched byte for byte. Pagefind produced three differently named index/metadata files and a changed entry manifest. Production previews returned the same URL sets for three search queries. The upgraded production preview served KaTeX formulas and an interactive BWB plot, RSS, sitemap and Sharp-generated PNGs under `/Site/`. The production build omitted the browser fixture routes. Live Giscus authentication and GitHub Pages deployment were outside local verification.
