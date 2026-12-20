import type { TypedFlatConfigItem } from '@antfu/eslint-config'

import type { MoeruOptions } from '..'

import sonarjsPlugin from 'eslint-plugin-sonarjs'

import { GLOB_SRC } from '@antfu/eslint-config'

export const sonarjs = (options: MoeruOptions): TypedFlatConfigItem[] => [
  {
    files: [GLOB_SRC],
    name: 'moeru/sonarjs/setup',
    plugins: {
      sonarjs: sonarjsPlugin,
    },
    rules: {
    // https://github.com/SonarSource/SonarJS/blob/master/packages/jsts/src/rules/README.md#for-eslint-9
      ...(sonarjsPlugin.configs!.recommended as TypedFlatConfigItem).rules,
      'sonarjs/fixme-tag': 'warn',
      'sonarjs/no-commented-code': 'warn',
      // allow nested conditional
      'sonarjs/no-nested-conditional': 'off',
      // allow nested functions
      'sonarjs/no-nested-functions': 'off',
      // allow nested template literals
      'sonarjs/no-nested-template-literals': 'off',
      // duplicates ts/no-unused-vars
      'sonarjs/no-unused-vars': 'off',
      // allow `'foo' | (string & {})` for autocompletion
      'sonarjs/no-useless-intersection': 'off',
      // allow pseudo random
      'sonarjs/pseudo-random': 'off',
      'sonarjs/todo-tag': 'warn',
      // allow void use
      'sonarjs/void-use': 'off',
      ...(options.typescriptNativeBackend !== false
        ? {
            'sonarjs/deprecation': 'off',
            'sonarjs/function-return-type': 'off',
          }
        : {}),
    },
  },
]
