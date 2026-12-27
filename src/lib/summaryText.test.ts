import { describe, expect, it } from 'vitest'
import { summaryToText } from './summaryText'

describe('summaryToText', () => {
  it('turns HTML into plain text', () => {
    expect(summaryToText('<p><b>Dome</b> is a  story.</p>\n<p>Second &amp; last.</p>')).toBe(
      'Dome is a story. Second & last.',
    )
  })

  it('keeps a space between paragraphs and lines that have no whitespace between them', () => {
    expect(summaryToText('<p>First part.</p><p>Second part.</p>')).toBe('First part. Second part.')
    expect(summaryToText('<p>One.<br>Two.</p><ul><li>Three.</li><li>Four.</li></ul>')).toBe(
      'One. Two. Three. Four.',
    )
  })

  it('returns null for empty input', () => {
    expect(summaryToText(null)).toBeNull()
    expect(summaryToText(undefined)).toBeNull()
    expect(summaryToText('')).toBeNull()
    expect(summaryToText('<p> </p>')).toBeNull()
  })

  it('does not keep markup or run scripts', () => {
    expect(summaryToText('<img src=x onerror="alert(1)"><p>Text</p>')).toBe('Text')
  })
})
