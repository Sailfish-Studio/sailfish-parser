import js from '@eslint/js';

// TypeScript sources are intentionally not linted here: typescript-eslint is the
// only TS parser for ESLint and it hard-errors on TypeScript 7. `bun run
// typecheck` (tsc --noEmit, strict) is the source-of-truth gate for TS.
export default [
  {ignores: ['node_modules/**', 'test/fixtures/**', '**/*.ts']},
  js.configs.recommended
];
