import { describe, expect, it } from 'vitest'

import { tryCatch, tryCatchAsync } from '../src/try-catch'

describe('tryCatch', () => {
  it('should return data and undefined error on success', () => {
    expect(tryCatch(() => 42)).toEqual({ data: 42, error: undefined })
  })

  it('should capture thrown values as-is', () => {
    const result = tryCatch(() => {
      // eslint-disable-next-line no-throw-literal
      throw 'boom'
    })

    expect(result).toEqual({ data: undefined, error: 'boom' })
  })

  it('should preserve the identity of thrown errors', () => {
    const error = new Error('boom')
    const result = tryCatch(() => {
      throw error
    })

    expect(result.error).toBe(error)
    expect(result.data).toBeUndefined()
  })

  it('should not catch asynchronous rejections, which stay in the returned promise', async () => {
    const result = tryCatch(async () => {
      throw new Error('boom')
    })

    expect(result.error).toBeUndefined()
    await expect(result.data).rejects.toThrow('boom')
  })
})

describe('tryCatchAsync', () => {
  it('should return awaited data and undefined error on success', async () => {
    await expect(tryCatchAsync(async () => 42)).resolves.toEqual({ data: 42, error: undefined })
  })

  it('should capture rejections as-is', async () => {
    const error = new Error('boom')

    await expect(tryCatchAsync(async () => {
      throw error
    })).resolves.toEqual({ data: undefined, error })
  })
})
