/** Compare JSON values independent of PostgreSQL JSONB object key ordering. */
export function sameJson(a: unknown, b: unknown): boolean {
  const normalize = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(normalize)
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,item])=>[key,normalize(item)]))
    return value
  }
  try { return JSON.stringify(normalize(JSON.parse(JSON.stringify(a)))) === JSON.stringify(normalize(JSON.parse(JSON.stringify(b)))) } catch { return false }
}
