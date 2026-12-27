/** HTML summary from TVmaze → plain text, or null if it is empty. DOMParser does not run scripts. */
export function summaryToText(html: string | null | undefined): string | null {
  if (!html) return null
  // textContent joins block elements with nothing between them, so add a space after each.
  const spaced = html.replace(/<\/(p|li|div|h[1-6])>|<br\s*\/?>/gi, '$& ')
  const doc = new DOMParser().parseFromString(spaced, 'text/html')
  const value = doc.body.textContent?.replace(/\s+/g, ' ').trim()
  return value ? value : null
}
