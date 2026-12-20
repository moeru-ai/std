import type { TypedFlatConfigItem } from '@antfu/eslint-config'

import { GLOB_MARKDOWN, GLOB_MARKDOWN_CODE } from '@antfu/eslint-config'

export const markdown = (): TypedFlatConfigItem[] => [
  {
    files: [GLOB_MARKDOWN],
    name: 'moeru/markdown/rules',
    rules: {
      'markdown/heading-increment': 'off',
    },
  },
  {
    files: [GLOB_MARKDOWN_CODE],
    name: 'moeru/markdown/code-rules',
    rules: {
      'import/first': 'off',
    },
  },
]
