---
title: ESLint Config
description: ESLint Configuration for Moeru AI.
---

A superset of `@antfu/eslint-config` with optional features:

- [Oxlint](https://oxc.rs/docs/guide/usage/linter) Support (with easy-to-use `moeru-lint` script)
- [Perfectionist Natural](https://github.com/azat-io/eslint-plugin-perfectionist)
- [SonarJS](https://github.com/SonarSource/SonarJS/blob/master/packages/jsts/src/rules/README.md)
- [MaskNet](https://github.com/DimensionDev/eslint-plugin)
- [De Morgan](https://github.com/azat-io/eslint-plugin-de-morgan)
- [Prefer Arrow](https://github.com/TristonJ/eslint-plugin-prefer-arrow)
- [Depend](https://github.com/es-tooling/eslint-plugin-depend)

## Starter Wizard

You can use antfu's Starter Wizard to get started quickly:

```package-install
npx @antfu/eslint-config@latest
```

Replace `antfu()` to `defineConfig()`:

```diff
- import antfu from '@antfu/eslint-config'
+ import { defineConfig } from '@moeru/eslint-config'

- export default antfu({
+ export default defineConfig({
  ...options,
})
```

## Manual Install

```package-install
npm i -D eslint @antfu/eslint-config @moeru/eslint-config
```

```ts
import { defineConfig } from '@moeru/eslint-config'

export default defineConfig({
  ...options,
})
```

If you only need the default configuration, you can just re-export the default:

```ts
export { default } from '@moeru/eslint-config'
```

## With Oxlint

```package-install
npm i -D oxlint eslint-plugin-oxlint
```

`@moeru/eslint-config` automatically detects if `oxlint` is installed, or you can specify it explicitly:

```diff
import { defineConfig } from '@moeru/eslint-config'

export default defineConfig({
  ...options,
+ oxlint: true,
})
```

You can also use the `moeru-lint` script to simplify setup:

```diff
{
  "scripts": {
-   "lint": "oxlint && eslint",
+   "lint": "moeru-lint",
#   just use "pnpm lint --fix"!
-   "lint:fix": "oxlint --fix && eslint --fix"
  }
}
```

`moeru-lint` enables [ESLint Caching](https://eslint.org/docs/latest/use/command-line-interface#caching) by default to speed things up, you can disable it with `--no-cache`. `--cache-strategy`, `--cache-location` and `--concurrency` are forwarded to ESLint.

## With TypeScript 7 Native Backend

Type-aware linting can run on the TypeScript 7 native compiler ([tsgo](https://typescript-eslint.io/packages/parser#experimental-native-backends) or [tsrs](https://github.com/oxc-project/tsrs)) instead of the classic TypeScript 6 program. Both native backends still require classic `typescript@^6` installed side-by-side.

```package-install
npm i -D typescript@^6 tsrs
# or
npm i -D typescript@^6 @typescript/native@npm:typescript@^7
```

`@moeru/eslint-config` automatically detects `tsrs` first, then `@typescript/native`, or you can specify it explicitly (`typescriptNativeBackend: 'tsgo' | 'tsrs' | false`).

`typescript: true` is treated as typed linting against `./tsconfig.json`. Pass `typescript: {}` for TypeScript without type-aware rules, or `typescript: false` to disable TypeScript support entirely.

## With Anti-Slop

```package-install
npm i -D eslint-plugin-slop
```

`@moeru/eslint-config` automatically detects `eslint-plugin-slop` and enables its rules against AI-generated slop (bloated comments, jargon, trivial wrappers). It complements the SonarJS rules instead of replacing them.

## Perfectionist

By default the full `recommended-natural` rule set is enabled, with style imports (e.g. CSS modules) sorted last. Passing `perfectionist: { sortImportsOnly: true }` keeps only the `sort-imports` rule with the same grouping.

## Performance

- Install `tsrs` so typed linting runs on the native backend instead of the classic TypeScript program.
- `moeru-lint` runs oxlint and ESLint in parallel (sequentially with `--fix`) and defaults to `--cache-strategy content`, which survives fresh CI checkouts where mtimes change; pass `--cache-strategy metadata` to opt out.
- Pass `--concurrency auto` to `moeru-lint` to lint files across worker threads on large repositories.
- SonarJS is the most expensive part of typed linting (its 230 recommended rules account for roughly a third of rule time on large codebases). Passing `sonarjs: { subset: true }` keeps only the curated dead/redundant-code rules (the same subset `@antfu/eslint-config` uses for its antislop preset).

## Progressive Migration

You may only want to enable some plugins initially, or progressively enable the remaining ones later.

You can refer to the following example to disable the plugin:

```ts
import { defineConfig } from '@moeru/eslint-config'

export default defineConfig({
  masknet: false,
  perfectionist: false,
  preferArrow: false,
  sonarjs: false,
  ...antfuOptions,
})
```
