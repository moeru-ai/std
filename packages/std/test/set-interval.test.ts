import { afterEach, describe, expect, it, vi } from 'vitest'

import { clearClockInterval, setClockInterval } from '../src/set-interval'

describe('setClockInterval', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('should call the function immediately and then on every interval', async () => {
    vi.useFakeTimers()

    const func = vi.fn()
    const timerId = setClockInterval(func, 100)

    expect(func).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(100)
    expect(func).toHaveBeenCalledTimes(2)

    await vi.advanceTimersByTimeAsync(100)
    expect(func).toHaveBeenCalledTimes(3)

    clearClockInterval(timerId)
  })

  it('should stop calling the function after clearClockInterval', async () => {
    vi.useFakeTimers()

    const func = vi.fn()
    const timerId = setClockInterval(func, 100)

    clearClockInterval(timerId)
    await vi.advanceTimersByTimeAsync(1000)

    expect(func).toHaveBeenCalledTimes(1)
  })

  it('should ignore clearing an unknown timer id', () => {
    expect(() => clearClockInterval(-1)).not.toThrow()
  })

  it('should treat negative and non-finite intervals as zero delay', async () => {
    vi.useFakeTimers()

    for (const interval of [-5, Number.NaN]) {
      const func = vi.fn()
      const timerId = setClockInterval(func, interval)

      expect(func).toHaveBeenCalledTimes(1)

      clearClockInterval(timerId)
      await vi.advanceTimersByTimeAsync(1000)
      expect(func).toHaveBeenCalledTimes(1)
    }
  })
})
