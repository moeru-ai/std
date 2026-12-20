import process from 'node:process'

import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, parse } from 'node:path'

import { isPackageInScope } from '@antfu/eslint-config'

interface PkgInfo {
  deps: Set<string>
  workspaceRoot: boolean
}

const readPkg = (dir: string): PkgInfo | undefined => {
  const path = join(dir, 'package.json')

  if (!existsSync(path))
    return undefined

  try {
    const pkg = JSON.parse(readFileSync(path, 'utf8')) as Record<string, Record<string, string> | unknown>
    const deps = new Set<string>()

    for (const field of [
      'dependencies',
      'devDependencies',
      'peerDependencies',
      'optionalDependencies',
    ]) {
      const value = pkg[field]
      if (typeof value === 'object' && value !== null)
        Object.keys(value).forEach(key => deps.add(key))
    }

    return {
      deps,
      workspaceRoot: 'workspaces' in pkg || existsSync(join(dir, 'pnpm-workspace.yaml')),
    }
  }
  catch {
    return undefined
  }
}

const cache = new Map<string, boolean>()

export const isInScope = (name: string): boolean => {
  const cached = cache.get(name)
  if (cached !== undefined)
    return cached

  let found = false
  let dir = process.cwd()
  const { root } = parse(dir)

  while (!found) {
    const pkg = readPkg(dir)

    if (pkg?.deps.has(name))
      found = true
    else if (pkg?.workspaceRoot || dir === root)
      break

    dir = dirname(dir)
  }

  if (!found)
    found = isPackageInScope(name)

  cache.set(name, found)
  return found
}
