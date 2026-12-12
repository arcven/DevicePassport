import { useEffect, useState, useRef } from 'react'
import { entry, historyDB, type Entry } from '../storage/history'
import type { Draft, Passport } from '../reports/passport'
export function useHistory() {
  const [items, set] = useState<Entry[]>([]),
    [loading, load] = useState(true),
    [error, say] = useState('')
  const queue = useRef(Promise.resolve())
  useEffect(() => {
    historyDB
      .all()
      .then(set)
      .catch(() => say('History unavailable. Changes will remain in memory only.'))
      .finally(() => load(false))
  }, [])
  function enqueue(fn: () => Promise<unknown>) {
    queue.current = queue.current
      .then(fn)
      .then(() => {})
      .catch(() =>
        say(
          'Could not save a local change. Check browser storage and export important reports before leaving.',
        ),
      )
  }
  function save(data: Draft | Passport) {
    const record = entry(data)
    set((old) => [record, ...old.filter((x) => x.id !== record.id)])
    enqueue(() => historyDB.save(record))
  }
  function remove(id?: string) {
    if (
      !confirm(
        id
          ? 'Delete this local entry?'
          : 'Delete every draft and passport from local history? This cannot be undone.',
      )
    )
      return
    set((old) => old.filter((x) => id && x.id !== id))
    enqueue(() => (id ? historyDB.delete(id) : historyDB.clear()))
    location.hash = '/history'
  }
  return { items: [...items].sort((a, b) => b.date.localeCompare(a.date)), save, loading, error, remove }
}
