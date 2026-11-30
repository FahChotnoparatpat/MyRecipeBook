# 05 — Coding Conventions

Consistency beats cleverness. Pick the rule, apply it everywhere, let tooling enforce what it can. A predictable
codebase also improves what an AI agent writes next. Adapt the TypeScript defaults below to the project's language.

## Naming (TypeScript/React defaults)
| Thing | Convention | Example |
|---|---|---|
| Component files and names | `PascalCase` | `TodayCard.tsx`, `function TodayCard()` |
| Hooks | `useCamelCase` | `useToday.ts` |
| Other `.ts` files | `camelCase` | `dateMath.ts` |
| Folders | `kebab-case` | `features/today/` |
| Types | `PascalCase`, no `I` prefix | `type Completion` |
| Constants | `UPPER_SNAKE_CASE` | `DEFAULT_MINUTES` |
| Booleans | `is/has/should` | `isDue` |
| Tests | source name + `.test.ts(x)` | `dateMath.test.ts` |
Python: `snake_case` functions and files, `PascalCase` classes, `test_*.py`. PowerShell: `Verb-Noun` functions,
`*.Tests.ps1`. Named exports in TypeScript. Case-exact imports: Windows ignores case, Linux builds don't.

## TypeScript strictness
`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `verbatimModuleSyntax`,
`forceConsistentCasingInFileNames`, `noUnusedLocals/Parameters`, `erasableSyntaxOnly` (no `enum`: string-literal
unions), `noFallthroughCasesInSwitch`. No `any` (use `unknown` and narrow, especially for anything read from storage
or the network). Type checking covers every config (app, build tooling, server).

## React
- Function components and hooks only (an error boundary is the one class).
- Components draw; they don't compute domain values or touch storage: logic goes in pure functions, data through
  hooks and the repository.
- **Every effect that starts something returns a cleanup** (timers, listeners, subscriptions, async loads with a
  cancelled flag).
- Don't call `setState` synchronously inside an effect; derive during render or load in a promise with a guard.
- Read the clock in hooks or handlers at the edge and pass it in; pure logic never calls `Date.now()`.

## Lint and format
- One linter (oxlint or ESLint; ruff for Python), zero warnings. Prettier for code (exclude markdown docs so they
  aren't rewrapped). `.prettierrc`: `endOfLine: lf`, `singleQuote`, `trailingComma: all`, `printWidth: 100–110`.
- Adopting a formatter on an existing project: one formatter-only commit, after every machine has pushed.

## Clean code (enforceable, tuned for an AI agent)
1. **Functional core, imperative shell** (doc 03). If it needs a mock to test, it belongs in the shell.
2. **Small, single-purpose functions.** If describing it needs "and", split it. Max ~3 positional params, else an
   options object. No boolean "mode" flags: two behaviors, two functions.
3. **Expected failures are values, bugs throw.** Return `{ ok: true, value } | { ok: false, reason }` (or `null`)
   for things that can happen (a missing file, a bad input); throw for programmer errors.
4. **No premature abstraction:** wait for the third occurrence and a shared reason to change.
5. **Comments say why, never what.** Match the surrounding code's comment density and idiom.
6. **Readable over clever.** Name intermediate values.

## The scripts contract (TypeScript)
```json
"dev": "vite", "build": "tsc -b && vite build", "typecheck": "tsc -b", "lint": "<linter>",
"format": "prettier --write .", "format:check": "prettier --check .",
"test": "vitest", "test:run": "vitest run",
"check": "npm run typecheck && npm run lint && npm run format:check && npm run test:run"
```
`check` is the single gate (doc 09). Python: a `check` task running `ruff check`, `ruff format --check`, `pytest`.
