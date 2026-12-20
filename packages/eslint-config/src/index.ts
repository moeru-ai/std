import type { OptionsConfig as AntfuOptions, Awaitable, OptionsAntislop, TypedFlatConfigItem } from '@antfu/eslint-config'

import type { PerfectionistOptions } from './configs/perfectionist'
import type { SonarjsOptions } from './configs/sonarjs'

import antfu from '@antfu/eslint-config'

import { merge } from '@moeru/std/merge'

import { antislopCompat, withAntislop } from './configs/antislop'
import { deMorgan } from './configs/de-morgan'
import { depend } from './configs/depend'
import { ignores } from './configs/ignores'
import { markdown } from './configs/markdown'
import { masknet } from './configs/masknet'
import { oxlint } from './configs/oxlint'
import { perfectionist } from './configs/perfectionist'
import { preferArrow } from './configs/prefer-arrow'
import { sonarjs } from './configs/sonarjs'
import { sortPackageJsonWithScripts } from './configs/sort'
import { detectNativeBackend, vueCompat, withNativeBackend } from './configs/typescript'
import { isInScope } from './scope'

export { GLOB_ALL_SRC, GLOB_ASTRO, GLOB_CSS, GLOB_EXCLUDE, GLOB_MARKDOWN, GLOB_MARKDOWN_CODE, GLOB_SRC, GLOB_STYLE, GLOB_SVELTE, GLOB_TS, GLOB_TSX, GLOB_VUE, GLOB_YAML } from '@antfu/eslint-config'

export interface MoeruOptions extends AntfuOptions {
  antislop: boolean | OptionsAntislop
  masknet: boolean
  oxlint: boolean | { oxlintrcPath: string }
  perfectionist: boolean | PerfectionistOptions
  preferArrow: boolean
  sonarjs: boolean | SonarjsOptions
  sortPackageJsonScripts: boolean
  /** TS7 native backend for typed linting; auto-detected by default. */
  typescriptNativeBackend: 'tsgo' | 'tsrs' | false
}

const defaults: MoeruOptions = {
  antislop: isInScope('eslint-plugin-slop'),
  masknet: true,
  oxlint: isInScope('oxlint'),
  perfectionist: true,
  preferArrow: true,
  sonarjs: true,
  sortPackageJsonScripts: true,
  typescript: { tsconfigPath: './tsconfig.json' },
  typescriptNativeBackend: detectNativeBackend(),
}

export const moeru = (userOptions: Partial<MoeruOptions> = {}): Awaitable<TypedFlatConfigItem[]>[] => {
  const options: MoeruOptions = withAntislop(withNativeBackend(merge(defaults, userOptions)))

  const results: Awaitable<TypedFlatConfigItem[]>[] = [
    antislopCompat(options),
    deMorgan(),
    depend(),
    ignores(),
    markdown(),
    vueCompat(options),
  ]

  if (options.jsonc !== false && options.sortPackageJsonScripts !== false)
    results.push(sortPackageJsonWithScripts())

  if (options.masknet)
    results.push(masknet(options))

  if (options.sonarjs !== false)
    results.push(sonarjs(options))

  if (options.perfectionist !== false)
    results.push(perfectionist(options.perfectionist))

  if (options.preferArrow)
    results.push(preferArrow())

  if (options.oxlint !== false)
    results.push(oxlint(options.oxlint))

  return results
}

// eslint-disable-next-line ts/promise-function-async
export const defineConfig = (userOptions: Partial<MoeruOptions> = {}, ...userConfigs: Array<Parameters<typeof antfu>[1]>): ReturnType<typeof antfu> => {
  const options: MoeruOptions = withAntislop(withNativeBackend(merge(defaults, userOptions)))

  return antfu({ ...options, perfectionist: false }, ...moeru(options), ...userConfigs ?? [])
}

const config: ReturnType<typeof antfu> = defineConfig()
export default config
