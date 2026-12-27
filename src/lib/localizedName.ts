import type { Aka } from '../api/tvmaze'

/**
 * Countries whose alternative TVmaze names are taken as names in that language.
 * Only countries where the language is the one main language: TVmaze akas have a country,
 * not a language, so a name from Canada, Belgium or Switzerland can be in either language.
 */
const LANGUAGE_COUNTRIES: Record<string, string[]> = {
  uk: ['UA'],
  ru: ['RU'],
  be: ['BY'],
  en: ['US', 'GB', 'AU'],
  de: ['DE', 'AT'],
  fr: ['FR'],
  es: ['ES', 'MX', 'AR'],
  it: ['IT'],
  pt: ['PT', 'BR'],
  pl: ['PL'],
  cs: ['CZ'],
  sk: ['SK'],
  hu: ['HU'],
  ro: ['RO'],
  bg: ['BG'],
  sr: ['RS'],
  hr: ['HR'],
  sl: ['SI'],
  nl: ['NL'],
  sv: ['SE'],
  nb: ['NO'],
  no: ['NO'],
  da: ['DK'],
  fi: ['FI'],
  et: ['EE'],
  lv: ['LV'],
  lt: ['LT'],
  el: ['GR'],
  tr: ['TR'],
  he: ['IL'],
  ka: ['GE'],
  ja: ['JP'],
  ko: ['KR'],
  zh: ['CN', 'TW', 'HK'],
}

/**
 * The show name in the first browser language that has an alternative name.
 * A region in the tag (pt-BR) is tried first, but only if it is one of the language's countries.
 * Null if none matches or it equals the original name.
 */
export function pickLocalizedName(
  akas: Aka[],
  languages: readonly string[],
  originalName: string,
): string | null {
  for (const tag of languages) {
    const [language, ...rest] = tag.split('-')
    const region = rest.find((part) => /^[A-Za-z]{2}$/.test(part))?.toUpperCase()
    const known = LANGUAGE_COUNTRIES[language.toLowerCase()] ?? []
    const countries = region && known.includes(region) ? [region, ...known] : known
    for (const country of countries) {
      const aka = akas.find((item) => item.countryCode === country)
      if (aka) {
        return aka.name.toLocaleLowerCase() === originalName.toLocaleLowerCase() ? null : aka.name
      }
    }
  }
  return null
}
