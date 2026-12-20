import { afterEach, describe, expect, it, vi } from 'vitest'

import { withRetry } from '../src/with-retry'

describe('withRetry', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('should return the result of the first successful attempt', async () => {
    const func = vi.fn(async (x: number) => x + 1)

    await expect(withRetry(func)(41)).resolves.toBe(42)
    expect(func).toHaveBeenCalledTimes(1)
    expect(func).toHaveBeenCalledWith(41)
  })

  it('should support synchronous functions', async () => {
    await expect(withRetry((x: number) => x + 1)(41)).resolves.toBe(42)
  })

  it('should retry until success and report each failure to onError', async () => {
    vi.useFakeTimers()

    const onError = vi.fn()
    const func = vi.fn()
      .mockRejectedValueOnce(new Error('first'))
      .mockRejectedValueOnce(new Error('second'))
      .mockResolvedValue('ok')

    const promise = withRetry(func, { onError, retry: 3, retryDelay: 100 })(

    )
    const assertion = promise.then(() => {
      expect(func).toHaveBeenCalledTimes(3)
      expect(onError).toHaveBeenCalledTimes(2)
      expect(onError.mock.calls[0]?.[0]).toEqual(new Error('first'))
      expect(onError.mock.calls[1]?.[0]).toEqual(new Error('second'))
    })

    await vi.runAllTimersAsync()
    await assertion
  })

  it('should throw the last error after exhausting retries', async () => {
    vi.useFakeTimers()

    const error = new Error('always fails')
    const func = vi.fn(async () => {
      throw error
    })

    const promise = withRetry(func, { retry: 2, retryDelay: 10 })()
    const assertion = expect(promise).rejects.toBe(error)

    await vi.runAllTimersAsync()
    await assertion

    // initial attempt plus two retries
    expect(func).toHaveBeenCalledTimes(3)
  })

  it('should wait retryDelay between attempts when retryDelayMax is not set', async () => {
    vi.useFakeTimers()

    const func = vi.fn(async () => {
      throw new Error('boom')
    })

    const promise = withRetry(func, { retry: 2, retryDelay: 100 })()
    const assertion = expect(promise).rejects.toThrow('boom')

    await vi.advanceTimersByTimeAsync(99)
    expect(func).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(1)
    expect(func).toHaveBeenCalledTimes(2)

    await vi.advanceTimersByTimeAsync(99)
    expect(func).toHaveBeenCalledTimes(2)

    await vi.advanceTimersByTimeAsync(1)
    expect(func).toHaveBeenCalledTimes(3)

    await assertion
  })

  it('should back off exponentially once retryDelayMax is set, capped at the max', async () => {
    vi.useFakeTimers()

    const func = vi.fn(async () => {
      throw new Error('boom')
    })

    const promise = withRetry(func, {
      retry: 2,
      retryDelay: 100,
      retryDelayFactor: 10,
      retryDelayMax: 150,
    })()
    const assertion = expect(promise).rejects.toThrow('boom')

    // first retry waits 100 * 10 ** 0 = 100ms
    await vi.advanceTimersByTimeAsync(100)
    expect(func).toHaveBeenCalledTimes(2)

    // second retry would wait 100 * 10 ** 1 = 1000ms, capped at 150ms
    await vi.advanceTimersByTimeAsync(149)
    expect(func).toHaveBeenCalledTimes(2)

    await vi.advanceTimersByTimeAsync(1)
    expect(func).toHaveBeenCalledTimes(3)

    await assertion
  })
})
