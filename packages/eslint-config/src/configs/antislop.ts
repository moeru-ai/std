import type { TypedFlatConfigItem } from '@antfu/eslint-config'

import type { MoeruOptions } from '..'

import { GLOB_STYLE } from '@antfu/eslint-config'

export const withAntislop = (options: MoeruOptions): MoeruOptions => {
  if (options.antislop === true) {
    return {
      ...options,
      antislop: {
        overrides: { 'slop/prefer-jsdoc': 'off' },
        slop: true,
        sonarjs: false,
      },
    }
  }

  if (typeof options.antislop === 'object') {
    const { overrides, ...rest } = options.antislop

    return {
      ...options,
      antislop: {
        sonarjs: false,
        ...rest,
        overrides: { 'slop/prefer-jsdoc': 'off', ...overrides },
      },
    }
  }

  return options
}

export const antislopCompat = (options: MoeruOptions): TypedFlatConfigItem[] =>
  options.antislop !== false
    ? [
        {
          ignores: [GLOB_STYLE],
          name: 'moeru/antislop/styles',
        },
      ]
    : []
