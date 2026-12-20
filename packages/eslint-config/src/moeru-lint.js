#!/usr/bin/env node

import { env } from 'node:process'
import { parseArgs } from 'node:util'

import { x } from 'tinyexec'

import pkg from '../package.json' with { type: 'json' }

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    'cache-location': {
      type: 'string',
    },
    'cache-strategy': {
      type: 'string',
    },
    'concurrency': {
      type: 'string',
    },
    'debug': {
      default: false,
      short: 'd',
      type: 'boolean',
    },
    'fix': {
      default: false,
      short: 'f',
      type: 'boolean',
    },
    'fix-dangerously': {
      default: false,
      type: 'boolean',
    },
    'fix-suggestions': {
      default: false,
      type: 'boolean',
    },
    'flag': {
      multiple: true,
      type: 'string',
    },
    'help': {
      default: false,
      short: 'h',
      type: 'boolean',
    },
    'no-cache': {
      default: false,
      type: 'boolean',
    },
    'version': {
      default: false,
      short: 'v',
      type: 'boolean',
    },
  },
})

if (values.version) {
  console.info(pkg.version)
}
else if (values.help) {
  console.info('Usage: moeru-lint [--fix] [--flag <flag>] [--cache-strategy <strategy>] [--cache-location <path>] [--concurrency <n|auto>]')
}
else {
  const paths = positionals.length > 0 ? positionals : ['.']

  const fix = values.fix ? '--fix' : ''
  const fixDangerously = values['fix-dangerously'] ? '--fix-dangerously' : ''
  const fixSuggestions = values['fix-suggestions'] ? '--fix-suggestions' : ''
  const cache = values['no-cache'] ? '' : '--cache'
  const cacheLocation = values['cache-location'] ? ['--cache-location', values['cache-location']] : []
  const cacheStrategy = values['no-cache']
    ? []
    : ['--cache-strategy', values['cache-strategy'] ?? 'content']
  const concurrency = values.concurrency ? ['--concurrency', values.concurrency] : []

  // NOTICE: since oxlint cannot handle unsupported file paths, if
  // the committing files are all unsupported file paths (updating package.json, or flushing
  // i18n, lock files), oxlint will exit with a non-zero exit code before eslint is executed.
  //
  // To avoid this, we add the `--no-error-on-unmatched-pattern` flag to oxlint.
  const oxcArgs = ['--no-error-on-unmatched-pattern', fix, fixDangerously, fixSuggestions, ...paths].filter(v => v.length > 0)
  const eslintArgs = [fix, fixDangerously, fixSuggestions, cache, ...cacheLocation, ...cacheStrategy, ...concurrency, ...paths].filter(v => v.length > 0)
  const eslintFlags = values.flag?.join(',')

  if (values.debug) {
    console.debug(`moeru-lint: v${pkg.version}`)
    console.debug(`oxlint args: ${oxcArgs.join(' ')}`)
    console.debug(`eslint args: ${eslintArgs.join(' ')}`)
    console.debug(`eslint flags: ${eslintFlags}`)
    console.debug('')
  }

  /** @param {Parameters<typeof import('tinyexec').x>} options */
  const run = async (...options) => {
    const result = await x(...options)

    if (result.exitCode && result.exitCode !== 0) {
      process.exitCode = result.exitCode
      process.exit()
    }
  }

  /** @param {Parameters<typeof import('tinyexec').x>} options */
  const exec = async (...options) => {
    const result = await x(...options)
    return result.exitCode ?? 0
  }

  if (values.fix || values['fix-dangerously'] || values['fix-suggestions']) {
    await run('oxlint', oxcArgs, {
      nodeOptions: {
        stdio: 'inherit',
      },
    })
    await run('eslint', eslintArgs, {
      nodeOptions: {
        stdio: 'inherit',
        env: {
          ...env,
          ESLINT_FLAGS: eslintFlags,
        },
      },
    })
  }
  else {
    const [oxlintExitCode, eslintExitCode] = await Promise.all([
      exec('oxlint', oxcArgs, {
        nodeOptions: {
          stdio: 'inherit',
        },
      }),
      exec('eslint', eslintArgs, {
        nodeOptions: {
          stdio: 'inherit',
          env: {
            ...env,
            ESLINT_FLAGS: eslintFlags,
          },
        },
      }),
    ])
    process.exitCode = oxlintExitCode || eslintExitCode
  }
}
