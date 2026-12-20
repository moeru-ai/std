import { describe, expect, it } from 'vitest'

import { merge } from '../src/merge'

interface Options {
  b?: {
    c?: string
    d?: number
  }
}

describe('merge', () => {
  it('should return a copy of defaults when user options are omitted', () => {
    const defaults = {
      a: 'defaults',
      b: { c: 1 },
    }
    const merged = merge(defaults)

    expect(merged).toEqual(defaults)
    expect(merged).not.toBe(defaults)
  })

  it('should let user values override defaults', () => {
    expect(merge({ a: 'defaults', b: 1 }, { a: 'user' })).toEqual({ a: 'user', b: 1 })
  })

  it('should ignore undefined user values', () => {
    expect(merge({ a: 'defaults' }, { a: undefined })).toEqual({ a: 'defaults' })
  })

  it('should deep merge plain objects and keep sibling keys', () => {
    const defaults: Options = {
      b: { c: 'defaults', d: 1 },
    }

    expect(merge<Options>(defaults, {
      b: { d: 2 },
    })).toEqual({
      b: { c: 'defaults', d: 2 },
    })
  })

  it('should not mutate defaults when deep merging', () => {
    const defaults: Options = {
      b: { c: 'defaults', d: 1 },
    }
    merge<Options>(defaults, {
      b: { d: 2 },
    })

    expect(defaults).toEqual({
      b: { c: 'defaults', d: 1 },
    })
  })

  it('should replace arrays instead of merging them', () => {
    expect(merge({
      list: [1, 2],
    }, {
      list: [3],
    })).toEqual({
      list: [3],
    })
  })

  it('should replace the value when types differ', () => {
    interface Holder { b: null | number | { c: number } }

    expect(merge<Holder>({
      b: { c: 1 },
    }, { b: 2 })).toEqual({ b: 2 })
    expect(merge<Holder>({ b: 1 }, {
      b: { c: 2 },
    })).toEqual({
      b: { c: 2 },
    })
    expect(merge<Holder>({
      b: { c: 1 },
    }, { b: null })).toEqual({ b: null })
  })

  it('should replace non-plain objects instead of merging them', () => {
    class Box {
      value = 1
    }

    const box = new Box()

    expect(merge({
      box: new Box(),
    }, { box }).box).toBe(box)

    const merged = merge({ box }, {
      box: new Box(),
    })
    expect(merged.box).not.toBe(box)
    expect(merged.box.value).toBe(1)
  })
})
