import { afterEach, describe, expect, it, vi } from 'vitest'

import { sleep, sleepWithAbort } from '../src/sleep'

describe('sleep', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('should resolve only after the delay has elapsed', async () => {
    vi.useFakeTimers()

    let resolved = false
    const promise = sleep(1000).then(() => {
      resolved = true
    })

    await vi.advanceTimersByTimeAsync(999)
    expect(resolved).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(resolved).toBe(true)
    await promise
  })
})

describe('sleepWithAbort', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('should behave like sleep when no signal is given', async () => {
    vi.useFakeTimers()

    const promise = sleepWithAbort(100)
    await vi.advanceTimersByTimeAsync(100)

    await expect(promise).resolves.toBeUndefined()
  })

  it('should reject immediately when the signal is already aborted', async () => {
    const reason = new Error('cancelled')
    const controller = new AbortController()
    controller.abort(reason)

    await expect(sleepWithAbort(1000, controller.signal)).rejects.toBe(reason)
  })

  it('should reject with the abort reason when aborted during sleep', async () => {
    vi.useFakeTimers()

    const reason = new Error('cancelled')
    const controller = new AbortController()
    const promise = sleepWithAbort(1000, controller.signal)
    const assertion = expect(promise).rejects.toBe(reason)

    controller.abort(reason)
    await assertion
  })

  it('should resolve normally when the delay elapses before abort', async () => {
    vi.useFakeTimers()

    const controller = new AbortController()
    const promise = sleepWithAbort(100, controller.signal)

    await vi.advanceTimersByTimeAsync(100)
    await expect(promise).resolves.toBeUndefined()

    controller.abort()
  })
})
