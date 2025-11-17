export async function withDB<T>(name='learncs', store='notes', fn:(s:IDBObjectStore)=>Promise<T>|T): Promise<T> {
  const db = await openDB(name, store)
  const tx = db.transaction(store, 'readwrite')
  const s = tx.objectStore(store)
  const res = await fn(s)
  // Wait for the native IDBTransaction to finish
  await waitForTransaction(tx).catch(()=>{})
  db.close()
  return res
}

function openDB(name:string, store:string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(store)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function saveNote(key:string, value:unknown) {
  return withDB('learncs','notes', s => new Promise((resolve, reject) => {
    const r = s.put(value as any, key); r.onsuccess = () => resolve(true); r.onerror = () => reject(r.error)
  }))
}

export async function loadNote<T=unknown>(key:string) {
  return withDB('learncs','notes', s => new Promise<T|undefined>((resolve) => {
    const r = s.get(key); r.onsuccess = () => resolve(r.result as T|undefined); r.onerror = () => resolve(undefined as any)
  }))
}

function waitForTransaction(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction error'))
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'))
  })
}
