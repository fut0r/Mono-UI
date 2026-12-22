import { zipSync } from 'fflate'

// A ZIP stores calendar fields in local time. Use a fixed local date on all
// build hosts and sort by code units (locale-independent).
export function archiveBytes(entries, options = {}) {
  const ordered = Object.fromEntries(
    Object.keys(entries)
      .sort()
      .map((name) => [name, entries[name]]),
  )
  return zipSync(ordered, { ...options, mtime: new Date(2000, 0, 1) })
}
