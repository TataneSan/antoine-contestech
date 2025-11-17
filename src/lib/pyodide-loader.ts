// Client-only loader for Pyodide from CDN
export type Pyodide = any

let pyodidePromise: Promise<Pyodide> | null = null

export function loadPyodideClient(): Promise<Pyodide> {
  if (typeof window === 'undefined') throw new Error('Pyodide must load client-side')
  if (pyodidePromise) return pyodidePromise
  pyodidePromise = new Promise(async (resolve, reject) => {
    try {
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js'
      script.onload = async () => {
        // @ts-ignore
        const pyodide = await window.loadPyodide?.({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/' })
        resolve(pyodide)
      }
      script.onerror = () => reject(new Error('Failed to load pyodide'))
      document.head.appendChild(script)
    } catch (e) { reject(e) }
  })
  return pyodidePromise
}

