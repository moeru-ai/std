import { describe, expect, it } from 'vitest'

import { trampoline, trampolineSync } from '../src/trampoline'

describe('trampolineSync', () => {
  it('should return plain values as-is', () => {
    expect(trampolineSync(() => 42)).toBe(42)
  })

  it('should run deeply recursive thunks without stack overflow', () => {
    const loop = (n: number, acc: number): (() => unknown) => n === 0
      ? () => acc
      : () => loop(n - 1, acc + 1)

    expect(trampolineSync(() => loop(100_000, 0))).toBe(100_000)
  })

  it('should propagate thrown errors', () => {
    const loop = (n: number): (() => unknown) => n === 0
      ? () => {
          throw new Error('boom')
        }
      : () => loop(n - 1)

    expect(() => trampolineSync(() => loop(100))).toThrow('boom')
  })
})

describe('trampoline', () => {
  it('should resolve plain values as-is', async () => {
    await expect(trampoline(async () => 42)).resolves.toBe(42)
  })

  it('should run deeply recursive async thunks without stack overflow', async () => {
    const loop = (n: number, acc: number): (() => unknown) => n === 0
      ? () => acc
      : async () => loop(n - 1, acc + 1)

    await expect(trampoline(() => loop(10_000, 0) as () => Promise<unknown>)).resolves.toBe(10_000)
  })

  it('should reject when a thunk throws', async () => {
    await expect(trampoline(async () => {
      throw new Error('boom')
    })).rejects.toThrow('boom')
  })
})
