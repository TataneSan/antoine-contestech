let sqlPromise: Promise<any> | null = null

export function loadSQL() {
  if (typeof window === 'undefined') throw new Error('sql.js must load client-side')
  if (sqlPromise) return sqlPromise
  sqlPromise = new Promise(async (resolve, reject) => {
    try {
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/sql-wasm.js'
      script.onload = async () => {
        // @ts-ignore
        const initSqlJs = (window as any).initSqlJs
        const SQL = await initSqlJs({ locateFile: (f:string) => `https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/${f}` })
        resolve(SQL)
      }
      script.onerror = () => reject(new Error('Failed to load sql.js'))
      document.head.appendChild(script)
    } catch (e) { reject(e) }
  })
  return sqlPromise
}

