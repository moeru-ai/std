import { defineConfig } from '@moeru/eslint-config'

export default defineConfig({
  pnpm: true,
  vue: true,
}, {
  ignores: ['packages/eslint-config/src/moeru-lint.js'],
})
