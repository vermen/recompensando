# familayala

React 19 + Vite 8 + TypeScript 6 SPA. No backend, no router, no test framework.

## Commands

- `npm run dev` — Vite dev server with HMR.
- `npm run build` — `tsc -b && vite build`. This is the only typecheck; there is no `typecheck` script.
- `npm run lint` — ESLint flat config from `eslint.config.js`. No formatter or test script exists.

## Toolchain quirks

- Entry chain: `index.html` -> `src/main.tsx` -> `src/App.tsx`. All UI is in `src/App.tsx` and `src/App.css`; there are no pages, routes, or feature folders.
- `src/App.tsx` references `<use href="/icons.svg#...">`, so `public/icons.svg` must stay at that root-absolute URL.
- React Compiler is enabled in `vite.config.ts` via `babel({ presets: [reactCompilerPreset()] })` placed after `react()`, not via plugin-react options. Do not add a second Babel/React transform.
- `tsconfig.json` is a solution file (`files: []`). Compiler options live in `tsconfig.app.json` and `tsconfig.node.json`; editing the root file changes nothing.
- Both child configs set `verbatimModuleSyntax`, `erasableSyntaxOnly`, `allowImportingTsExtensions`, `noUnusedLocals` and `noUnusedParameters`. Use `import type` for types, avoid enums/namespaces/parameter properties, keep `.tsx` extensions in imports (see `src/main.tsx`), and remove unused symbols or the build fails.

## Spec-driven workflow

- `.agents/skills/spec` and `.agents/skills/spec-impl` are discovered by OpenCode but hidden from auto-list (`disable-model-invocation: true`). Load them explicitly with the `skill` tool using IDs `spec` / `spec-impl`, or mention `@spec` / `@spec-impl`. They are vendored from `Klerith/fernando-skills` per `skills-lock.json`; update from source rather than hand-editing.
- Their inline shell context blocks (`date +%F`, `ls specs/`) and `$ARGUMENTS` are Claude Code syntax that OpenCode does not expand. Obtain the date, the `specs/` listing and the feature description yourself before following the phases.
- Specs live at `specs/NN-slug.md`. `specs/.spec-config.yml` (created on first `/spec` if absent) controls `AutoCreateBranch` (default `true`) and `AutoCommitSteps` (default `false`). `/spec` saves only `Draft`; `/spec-impl` refuses any state that does not mean approved.
- This directory has no `.git`. `/spec-impl` relies on `git status`, branches and commits — initialize git before using it.

/spec usaremos para estabilidad para crear las especificaciones,  

/spec-impl usaremos esta skill para hacer las implementaciones. 

@spec-verifier usaremos este agente para verificar, corregir y marcar los criterios de aceptación de un spec. 

## MCPs

- **Playwright**: every screenshot, snapshot, console log and trace must land in `.playwright-mcp/` (already enforced via `--output-dir` in `opencode.json`; the folder is gitignored). Do not write Playwright artifacts elsewhere.
- **Context7**: use it to keep framework documentation current instead of relying on training data.