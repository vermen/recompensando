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

- Use `/spec` to write specs and `/spec-impl` to implement them. Both are skills in `.agents/skills/`, hidden from auto-discovery by `disable-model-invocation: true`; load them with the `skill` tool using IDs `spec` / `spec-impl`, or mention `@spec` / `@spec-impl`. They are vendored from `Klerith/fernando-skills` per `skills-lock.json`; update from source rather than hand-editing.
- Their inline shell context blocks (`date +%F`, `ls specs/`) and `$ARGUMENTS` are Claude Code syntax that OpenCode does not expand. Obtain the date, the `specs/` listing and the feature description yourself before following the phases.
- Specs live at `specs/NN-slug.md`. `specs/.spec-config.yml` controls `AutoCreateBranch` (default `true`) and `AutoCommitSteps` (default `false`). `/spec` saves only `Borrador`/`Draft`; `/spec-impl` refuses any state that does not mean approved and creates branch `spec-NN-slug`.
- Use `@spec-verifier <spec-path>` to audit acceptance criteria against code and mockups. It is a subagent at `.opencode/agents/spec-verifier.md`; it gathers evidence and never commits.
- The repo is a Git repository on `main`. `/spec-impl` requires a clean working tree, so commit the spec after changing its state to approved and before running it.

## MCPs

- **Playwright**: every screenshot, snapshot, console log and trace must land in `.playwright-mcp/`. Enforced by `--output-dir .playwright-mcp` in the global `~/.config/opencode/opencode.jsonc`; the folder is gitignored. Do not write Playwright artifacts elsewhere.
- **Context7**: use it to keep framework documentation current instead of relying on training data.