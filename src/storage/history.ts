import type { Draft, Passport } from '../reports/passport'
export type Entry =
  | { id: string; date: string; kind: 'draft'; data: Draft }
  | { id: string; date: string; kind: 'passport'; data: Passport }
function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('devicepassport-v1', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('history', { keyPath: 'id' })
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
  })
}
async function transaction<T>(mode: IDBTransactionMode, op: (s: IDBObjectStore) => IDBRequest<T>) {
  const db = await open()
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction('history', mode)
      const req = op(tx.objectStore('history'))
      tx.oncomplete = () => resolve(req.result)
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}
export const historyDB = {
  all: () => transaction<Entry[]>('readonly', (s) => s.getAll()),
  save: (entry: Entry) => transaction('readwrite', (s) => s.put(entry)),
  delete: (id: string) => transaction('readwrite', (s) => s.delete(id)),
  clear: () => transaction('readwrite', (s) => s.clear()),
}
export function entry(data: Passport | Draft): Entry {
  return 'reportId' in data
    ? { kind: 'passport', data, id: data.checksum, date: data.inspectedAt }
    : { kind: 'draft', data, id: data.id, date: data.updated }
}
