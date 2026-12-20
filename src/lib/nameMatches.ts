/** True if the name contains the query, ignoring case and spaces at the ends of the query. */
export function nameMatches(name: string, query: string): boolean {
  return name.toLowerCase().includes(query.trim().toLowerCase())
}
