// Local-time date helpers.
//
// All dates in storage are plain "YYYY-MM-DD" strings that mean a *local* calendar
// day. Never use `toISOString()` (UTC) or `new Date("YYYY-MM-DD")` (parsed as UTC)
// to work with them — in timezones ahead of UTC (e.g. India, +5:30) that shifts
// dates back by a day.

const DAY_MS = 24 * 60 * 60 * 1000

/** Format a Date as a local "YYYY-MM-DD" string. */
export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

/** Parse a "YYYY-MM-DD" string as local midnight. */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function isValidISODate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = parseISODate(value)
  return !Number.isNaN(d.getTime()) && toISODate(d) === value
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function addDays(iso: string, days: number): string {
  const d = parseISODate(iso)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

/** Whole calendar days from `from` to `to` (positive if `to` is later). DST-safe. */
export function diffDays(from: string, to: string): number {
  const a = parseISODate(from)
  const b = parseISODate(to)
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())
  return Math.round((utcB - utcA) / DAY_MS)
}

export function formatDate(iso: string | undefined, options: Intl.DateTimeFormatOptions): string {
  if (!iso || !isValidISODate(iso)) return "—"
  return parseISODate(iso).toLocaleDateString("en-US", options)
}

export const formatShort = (iso?: string) => formatDate(iso, { month: "short", day: "numeric" })
export const formatMedium = (iso?: string) =>
  formatDate(iso, { month: "short", day: "numeric", year: "numeric" })
export const formatLong = (iso?: string) =>
  formatDate(iso, { month: "long", day: "numeric", year: "numeric" })
export const formatWeekday = (iso?: string) =>
  formatDate(iso, { weekday: "long", month: "short", day: "numeric" })
