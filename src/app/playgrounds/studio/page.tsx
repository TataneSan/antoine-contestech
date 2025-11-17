"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Playground } from '@/components/Playground'
import { Button } from '@/components/ui/button'

const templates = {
  python: `import math
import statistics as stats

def analyse(notes):
    moyenne = stats.mean(notes)
    ecart = stats.pstdev(notes)
    return moyenne, ecart

notes = [12, 15, 18, 9]
print("moyenne, écart-type:", analyse(notes))
`,
  sql: `-- Projection + agrégation
CREATE TABLE IF NOT EXISTS sales(region TEXT, amount REAL);
INSERT INTO sales VALUES ('Nord', 1200.5), ('Sud', 950.0), ('Nord', 800.0);
SELECT region, SUM(amount) as total
FROM sales
GROUP BY region
ORDER BY total DESC;
`
} as const

type StudioLang = keyof typeof templates

const runtimeHints: Record<StudioLang, string> = {
  python: 'Exécution via Pyodide (temps réel, stdout/stderr capturés).',
  sql: 'Base SQLite en mémoire alimentée par sql.js.',
}

const labels: Record<StudioLang, string> = {
  python: 'Python',
  sql: 'SQL',

}

export default function CodeStudioPage() {
  const [language, setLanguage] = useState<StudioLang>('python')
  const [codes, setCodes] = useState<Record<StudioLang, string>>({ ...templates })

  const handleChange = (value: string) => {
    setCodes(prev => ({ ...prev, [language]: value }))
  }

  const resetSnippet = () => {
    setCodes(prev => ({ ...prev, [language]: templates[language] }))
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-4 bg-slate-900/80 backdrop-blur">
        <div className="flex items-center gap-4">
          <Link href="/playgrounds" className="text-sm text-slate-400 hover:text-slate-200 transition">← Retour aux playgrounds</Link>
          <h1 className="text-xl font-semibold">Code Studio</h1>
        </div>
        <div className="flex gap-2">
          {(Object.keys(labels) as StudioLang[]).map(lang => (
            <Button
              key={lang}
              size="sm"
              variant={language === lang ? 'default' : 'ghost'}
              onClick={() => setLanguage(lang)}
            >
              {labels[lang]}
            </Button>
          ))}
        </div>
      </header>

      <main className="px-6 py-6">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <p>{runtimeHints[language]}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={resetSnippet}>Réinitialiser le snippet</Button>
              <Button size="sm" variant="secondary" asChild>
                <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(codes[language])}`} download={`snippet-${language}.txt`}>
                  Télécharger
                </a>
              </Button>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
            <Playground
              key={language}
              language={language}
              initialCode={codes[language]}
              onChange={handleChange}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
