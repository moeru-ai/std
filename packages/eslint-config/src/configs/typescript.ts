import type { MoeruOptions } from '..'

import { isPackageInScope } from '@antfu/eslint-config'

export const detectNativeBackend = (): MoeruOptions['typescriptNativeBackend'] => {
  if (isPackageInScope('tsrs'))
    return 'tsrs'

  if (isPackageInScope('@typescript/native'))
    return 'tsgo'

  return false
}

export const withNativeBackend = (options: MoeruOptions): MoeruOptions => {
  const backend = options.typescriptNativeBackend

  if (backend === false || options.typescript === false)
    return options

  const current = typeof options.typescript === 'object'
    ? options.typescript
    : {}
  const tsconfigPath = 'tsconfigPath' in current
    ? current.tsconfigPath
    : undefined
  const parserOptions = 'parserOptions' in current
    ? current.parserOptions
    : undefined
  const projectService = parserOptions?.projectService

  return {
    ...options,
    typescript: {
      ...current,
      parserOptions: {
        ...parserOptions,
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
