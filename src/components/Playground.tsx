"use client"
/* eslint-disable react/no-unescaped-entities */
import { useEffect, useRef, useState } from 'react'
import { loadPyodideClient } from '@/lib/pyodide-loader'
import { loadSQL } from '@/lib/sqljs-loader'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/CopyButton'

type Lang = 'python' | 'sql'

export interface PlaygroundProps {
  language: Lang
  initialCode: string
  sampleInput?: string
  readOnly?: boolean
  onChange?: (value: string) => void
}

export function Playground({ language, initialCode, sampleInput, readOnly = false, onChange }: PlaygroundProps) {
  const ref = useRef<HTMLDivElement>(null)
  const editorRef = useRef<any>(null)
  const dbRef = useRef<any>(null)
  const initialCodeRef = useRef(initialCode)
  const [output, setOutput] = useState<string>('')
  const [isRunning, setIsRunning] = useState<boolean>(false)
  const [hasError, setHasError] = useState<boolean>(false)
  const [monacoLoaded, setMonacoLoaded] = useState<boolean>(false)
  const [dbInfo, setDbInfo] = useState<string>('')

  useEffect(() => {
    let disposed = false
    let removeThemeListener: (() => void) | undefined
    let disposeChangeListener: (() => void) | undefined
    const monacoLanguage = language;
    ;(async () => {
      try {
        ;(window as any).MonacoEnvironment = {
          getWorker: (_: any, label: string) => {
            if (label === 'json') {
              return new Worker(new URL('monaco-editor/esm/vs/language/json/json.worker.js', import.meta.url), { type: 'module' })
            }
            if (label === 'css') {
              return new Worker(new URL('monaco-editor/esm/vs/language/css/css.worker.js', import.meta.url), { type: 'module' })
            }
            if (label === 'html') {
              return new Worker(new URL('monaco-editor/esm/vs/language/html/html.worker.js', import.meta.url), { type: 'module' })
            }
            if (label === 'typescript' || label === 'javascript') {
              return new Worker(new URL('monaco-editor/esm/vs/language/typescript/ts.worker.js', import.meta.url), { type: 'module' })
            }
            return new Worker(new URL('monaco-editor/esm/vs/editor/editor.worker.js', import.meta.url), { type: 'module' })
          },
        }
        const monaco = await import('monaco-editor/esm/vs/editor/editor.api')
        try {
          if (language === 'python') {
            await import('monaco-editor/esm/vs/basic-languages/python/python.contribution')
          } else if (language === 'sql') {
            await import('monaco-editor/esm/vs/basic-languages/sql/sql.contribution')
          }
        } catch (e) {
          console.warn('Monaco language contribution failed to load', e)
        }
        if (disposed) return
        editorRef.current = monaco.editor.create(ref.current!, {
          value: initialCodeRef.current,
          language: monacoLanguage,
          theme: document.documentElement.classList.contains('dark') ? 'vs-dark' : 'vs',
          minimap: { enabled: false },
          fontSize: 14,
          readOnly,
          automaticLayout: true,
        })
        const editor = editorRef.current
        if (onChange) {
          const subscription = editor.onDidChangeModelContent(() => {
            onChange(editor.getValue())
          })
          disposeChangeListener = () => subscription.dispose()
        }
        setMonacoLoaded(true)
        const onTheme = (e: any) => {
          monaco.editor.setTheme(e?.detail?.dark ? 'vs-dark' : 'vs')
        }
        window.addEventListener('theme-change', onTheme)
        removeThemeListener = () => window.removeEventListener('theme-change', onTheme)
      } catch (error) {
        console.error('Failed to load Monaco Editor:', error)
      }
    })()
    return () => {
      disposed = true
      removeThemeListener?.()
      disposeChangeListener?.()
      try { editorRef.current?.dispose?.() } catch {}
    }
  }, [language, readOnly, onChange])

  useEffect(() => {
    const editor = editorRef.current
    if (!editor) return
    const current = editor.getValue() ?? ''
    if (current !== initialCode) {
      editor.setValue(initialCode)
      setOutput('')
      setHasError(false)
    }
  }, [initialCode])

  useEffect(() => {
    initialCodeRef.current = initialCode
  }, [initialCode])

  async function run() {
    if (readOnly) return
    const code = editorRef.current?.getValue?.() ?? ''
    setIsRunning(true)
    setHasError(false)
    try {
      if (language === 'python') {
        const pyodide = await loadPyodideClient()
        let out = ''
        // @ts-ignore
        pyodide.setStdout({ batched: (s: string) => { out += s } })
        // @ts-ignore
        pyodide.setStderr({ batched: (s: string) => { out += s } })
        await pyodide.runPythonAsync(code)
        setOutput(out.trim())
      } else if (language === 'sql') {
        const SQL = await loadSQL()
        // Ensure we have a DB ready
        if (!dbRef.current) {
          dbRef.current = new SQL.Database()
          dbRef.current.run(`create table users(id int, name text); insert into users values (1,'Alice'),(2,'Bob');`)
          setDbInfo('Base en mémoire (table users)')
        }
        const res = dbRef.current.exec(code)
        setOutput(JSON.stringify(res, null, 2))
      }
    } catch (e: any) {
      setHasError(true)
      setOutput('Erreur: ' + (e?.message || String(e)))
    } finally {
      setIsRunning(false)
    }
  }

  function reset() {
    if (readOnly) return
    editorRef.current?.setValue?.(initialCode)
    setOutput('')
    setHasError(false)
  }

  async function importDb(file: File) {
    try {
      const SQL = await loadSQL()
      const name = file.name.toLowerCase()
      // Close previous DB if any
      try { dbRef.current?.close?.() } catch {}
      dbRef.current = null
      if (name.endsWith('.sql')) {
        const text = await file.text()
        const db = new SQL.Database()
        db.run(text)
        dbRef.current = db
      } else {
        const buf = new Uint8Array(await file.arrayBuffer())
        dbRef.current = new SQL.Database(buf)
      }
      // Update info: list user tables
      try {
        const rows = dbRef.current.exec(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name`)
        const tables = rows?.[0]?.values?.map((r:any) => r?.[0]) || []
        setDbInfo(`${file.name} — tables: ${tables.join(', ') || 'aucune'}`)
      } catch {
        setDbInfo(`${file.name}`)
      }
      setOutput('')
      setHasError(false)
    } catch (e:any) {
      setHasError(true)
      setOutput('Erreur import: ' + (e?.message || String(e)))
    }
  }

  async function resetDb() {
    try {
      const SQL = await loadSQL()
      try { dbRef.current?.close?.() } catch {}
      dbRef.current = new SQL.Database()
      dbRef.current.run(`create table users(id int, name text); insert into users values (1,'Alice'),(2,'Bob');`)
      setDbInfo('Base en mémoire (table users)')
      setOutput('')
      setHasError(false)
    } catch (e:any) {
      setHasError(true)
      setOutput('Erreur réinit: ' + (e?.message || String(e)))
    }
  }

  return (
    <div className="border rounded-lg overflow-hidden bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
      <div ref={ref} className="h-64">
        {!monacoLoaded && (
          <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-900">
            <div className="text-slate-500 dark:text-slate-400">Chargement de l’éditeur...</div>
          </div>
        )}
      </div>
      {!readOnly && (
        <div className="flex flex-wrap gap-2 p-3 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 items-center">
          <Button onClick={run} disabled={isRunning || !monacoLoaded} size="sm">
            {isRunning ? 'Exécution...' : 'Exécuter'}
          </Button>
          <Button onClick={reset} variant="outline" size="sm" disabled={!monacoLoaded}>
            Réinitialiser
          </Button>
          {language === 'sql' && (
            <>
              <label className="cursor-pointer px-2 py-1 text-sm rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800">
                Importer base (.sqlite/.db/.sql)
                <input
                  type="file"
                  accept=".sqlite,.db,.sql,application/octet-stream,text/plain"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) importDb(f)
                    e.currentTarget.value = ''
                  }}
                />
              </label>
              <Button onClick={resetDb} variant="secondary" size="sm">Nouvelle base</Button>
              {dbInfo && <span className="text-xs text-muted-foreground">{dbInfo}</span>}
            </>
          )}
          {sampleInput && (
            <details className="text-sm">
              <summary className="cursor-pointer px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800">
                Données d’exemple
              </summary>
              <pre className="mt-2 p-3 bg-slate-100 dark:bg-slate-800 rounded text-xs overflow-x-auto">
                {sampleInput}
              </pre>
            </details>
          )}
        </div>
      )}
      {output && (
        <div className="border-t border-slate-200 dark:border-slate-700">
          <div className="flex justify-between items-center p-2 bg-slate-50 dark:bg-slate-900">
            <span className="text-sm font-medium">Résultat</span>
            <CopyButton text={output} />
          </div>
          <pre className={`p-3 text-sm overflow-x-auto max-h-64 ${hasError ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300' : 'bg-slate-900 text-slate-100'}`}>
            {output}
          </pre>
        </div>
      )}
    </div>
  )
}