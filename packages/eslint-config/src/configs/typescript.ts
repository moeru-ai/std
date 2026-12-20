import type { TypedFlatConfigItem } from '@antfu/eslint-config'

import type { MoeruOptions } from '..'

import { isInScope } from '../scope'

export const detectNativeBackend = (): MoeruOptions['typescriptNativeBackend'] => {
  if (isInScope('tsrs'))
    return 'tsrs'

  if (isInScope('@typescript/native'))
    return 'tsgo'

  return false
}

export const withNativeBackend = (options: MoeruOptions): MoeruOptions => {
  const normalized = options.typescript === true
    ? {
        ...options,
        typescript: { tsconfigPath: './tsconfig.json' },
      }
    : options
  const backend = normalized.typescriptNativeBackend

  if (backend === false || normalized.typescript === false)
    return normalized

  const current = typeof normalized.typescript === 'object'
    ? normalized.typescript
    : {}
  const tsconfigPath = 'tsconfigPath' in current
    ? current.tsconfigPath
    : undefined
  const parserOptions = 'parserOptions' in current
    ? current.parserOptions
    : undefined
  const projectService = parserOptions?.projectService

  return {
    ...normalized,
    typescript: {
      ...current,
      parserOptions: {
        ...parserOptions,
        ...(parserOptions?.extraFileExtensions === undefined
          ? { extraFileExtensions: [] }
          : {}),
        projectService: {
          ...(typeof projectService === 'object'
            ? projectService
            : {}),
          EXPERIMENTAL_backend: backend,
        },
      },
      tsconfigPath: tsconfigPath ?? './tsconfig.json',
    },
  }
}

export const vueCompat = (options: MoeruOptions): TypedFlatConfigItem[] =>
  options.typescriptNativeBackend !== false && options.typescript !== false
    ? [
        {
          files: ['**/*.vue', '**/*.vue/**'],
          languageOptions: {
            parserOptions: {
              projectService: true,
            },
          },
          name: 'moeru/typescript/vue-compat',
        },
      ]
    : []
