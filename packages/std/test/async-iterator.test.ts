import { describe, expect, it } from 'vitest'

import { readableStreamToAsyncIterator } from '../src/async-iterator'

const collect = async (stream: ReadableStream<number>) => {
  const values: number[] = []
  for await (const value of readableStreamToAsyncIterator(stream))
    values.push(value)
  return values
}

const streamOf = (values: number[]) => new ReadableStream<number>({
  start: (controller) => {
    values.forEach(value => controller.enqueue(value))
    controller.close()
  },
})

describe('readableStreamToAsyncIterator', () => {
  it('should yield every chunk via native async iteration when available', async () => {
    await expect(collect(streamOf([1, 2, 3]))).resolves.toEqual([1, 2, 3])
  })

  it('should fall back to a reader when async iteration is unavailable', async () => {
    const stream = streamOf([4, 5, 6])
    Object.defineProperty(stream, Symbol.asyncIterator, { value: undefined })

    await expect(collect(stream)).resolves.toEqual([4, 5, 6])
  })

  it('should release the reader lock after iteration', async () => {
    const stream = streamOf([1])
    await collect(stream)

    expect(stream.locked).toBe(false)
  })
})
