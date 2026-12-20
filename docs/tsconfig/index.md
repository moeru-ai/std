---
title: TSConfig
description: TypeScript Configuration for Moeru AI.
---

# TSConfig

```sh
pnpm add -D @moeru/tsconfig
```

```jsonc
// tsconfig.json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

```jsonc
// tsconfig.app.json
{
  "extends": "@moeru/tsconfig",
  "include": ["src"]
}
```

```jsonc
// tsconfig.node.json
{
  // or "@moeru/tsconfig/tsconfig.node.json"
  "extends": "@moeru/tsconfig/node.json",
  "include": ["*.config.ts", "scripts"]
}
```

Compatible with the TypeScript 7 native compiler (`tsc`). Tools that still use the classic TypeScript JavaScript API (e.g. `typescript-eslint`) require classic `typescript@^6` installed side-by-side.

For incremental and `--build` modes, set `tsBuildInfoFile` in your own tsconfig to keep build info inside `node_modules` instead of the project root. It cannot be preset here because relative paths in shared presets resolve relative to the preset file, not your project:

```jsonc
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo"
  }
}
```

## Library

For libraries that doesn't use DOM,
you can import from `@moeru/tsconfig/lib.json`.

```jsonc
// tsconfig.app.json
{
  "extends": "@moeru/tsconfig/lib.json",
  "include": ["src"]
}
```
