import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubSystemTheme } from '../setupTests'
import { applyTheme, getInitialTheme, saveTheme, THEME_STORAGE_KEY } from './theme'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('getInitialTheme', () => {
  it('uses the saved theme over the system theme', () => {
    stubSystemTheme(true)
    localStorage.setItem(THEME_STORAGE_KEY, 'light')
    expect(getInitialTheme()).toBe('light')
  })

  it('uses the system theme when nothing is saved', () => {
    stubSystemTheme(true)
    expect(getInitialTheme()).toBe('dark')
    stubSystemTheme(false)
    expect(getInitialTheme()).toBe('light')
  })

  it('uses the system theme when the saved value is invalid', () => {
    stubSystemTheme(true)
    localStorage.setItem(THEME_STORAGE_KEY, 'purple')
    expect(getInitialTheme()).toBe('dark')
  })

  it('uses the system theme when storage is blocked', () => {
    stubSystemTheme(true)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    expect(getInitialTheme()).toBe('dark')
  })
})

describe('saveTheme', () => {
  it('saves the theme', () => {
    saveTheme('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })

  it('does not throw when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'QuotaExceededError')
    })
    expect(() => saveTheme('dark')).not.toThrow()
  })
})

describe('applyTheme', () => {
  it('sets and removes the dark class and the color scheme', () => {
    applyTheme('dark')
    expect(document.documentElement).toHaveClass('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
    applyTheme('light')
    expect(document.documentElement).not.toHaveClass('dark')
    expect(document.documentElement.style.colorScheme).toBe('light')
  })
})
