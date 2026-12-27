import { describe, expect, it } from 'vitest'
import { pickLocalizedName } from './localizedName'

const akas = [
  { name: 'Під куполом', countryCode: 'UA' },
  { name: 'Unter der Kuppel', countryCode: 'DE' },
  { name: 'Sob a Redoma', countryCode: 'BR' },
  { name: 'Sob a Cúpula', countryCode: 'PT' },
  { name: 'Under the Dome', countryCode: 'US' },
  { name: 'Worldwide', countryCode: null },
]

describe('pickLocalizedName', () => {
  it('maps the browser language to its country', () => {
    expect(pickLocalizedName(akas, ['uk'], 'Under the Dome')).toBe('Під куполом')
    expect(pickLocalizedName(akas, ['de-AT'], 'Under the Dome')).toBe('Unter der Kuppel')
  })

  it('tries the region of the tag first', () => {
    expect(pickLocalizedName(akas, ['pt-BR'], 'Under the Dome')).toBe('Sob a Redoma')
    expect(pickLocalizedName(akas, ['pt'], 'Under the Dome')).toBe('Sob a Cúpula')
  })

  it('takes the first browser language that has a name', () => {
    expect(pickLocalizedName(akas, ['ja', 'de'], 'Under the Dome')).toBe('Unter der Kuppel')
  })

  it('does not take a name from a country where the language is not the only main one', () => {
    const multilingual = [
      { name: 'Les Experts', countryCode: 'CA' },
      { name: 'Les Experts (BE)', countryCode: 'BE' },
      { name: 'CSI: Den Tätern auf der Spur (CH)', countryCode: 'CH' },
    ]
    expect(pickLocalizedName(multilingual, ['en'], 'CSI')).toBeNull()
    expect(pickLocalizedName(multilingual, ['en-CA'], 'CSI')).toBeNull()
    expect(pickLocalizedName(multilingual, ['fr'], 'CSI')).toBeNull()
    expect(pickLocalizedName(multilingual, ['nl'], 'CSI')).toBeNull()
    expect(pickLocalizedName(multilingual, ['de-CH'], 'CSI')).toBeNull()
  })

  it('returns null when nothing matches or the name equals the original', () => {
    expect(pickLocalizedName(akas, ['ja'], 'Under the Dome')).toBeNull()
    expect(pickLocalizedName(akas, ['en-US'], 'Under the Dome')).toBeNull()
    expect(pickLocalizedName([], ['uk'], 'Under the Dome')).toBeNull()
  })
})
