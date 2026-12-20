import { describe, expect, it } from 'vitest'
import { nameMatches } from './nameMatches'

describe('nameMatches', () => {
  it('ignores case', () => {
    expect(nameMatches('Breaking Bad', 'BREAKING')).toBe(true)
    expect(nameMatches('BREAKING BAD', 'bad')).toBe(true)
  })

  it('ignores spaces at the ends of the query', () => {
    expect(nameMatches('Breaking Bad', '  king b  ')).toBe(true)
  })

  it('returns false when the name does not contain the query', () => {
    expect(nameMatches('Breaking Bad', 'good')).toBe(false)
    expect(nameMatches('Breaking Bad', 'bad breaking')).toBe(false)
  })
})
