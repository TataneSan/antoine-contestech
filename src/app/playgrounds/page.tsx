import { Playground } from '@/components/Playground'
import { CtaSection } from '@/components/CtaSection'

export default function PlaygroundShowcase() {
  const pythonExample = `# Exemple : Calcul de la factorielle
def factorielle(n):
    if n <= 1:
        return 1
    else:
        return n * factorielle(n - 1)

# Testons avec différentes valeurs
for i in range(6):
    print(f"{i}! = {factorielle(i)}")
`

  const sqlExample = `-- Exemple : Requête avec jointure
SELECT u.name, COUNT(*) as count 
FROM users u
GROUP BY u.name 
ORDER BY count DESC
LIMIT 3;

`

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-12 space-y-4">
        <h1 className="text-5xl font-bold gradient-text">Playgrounds Interactifs</h1>
        <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          Expérimentez avec du code directement dans votre navigateur. Pas d&apos;installation, pas de configuration. Juste du code et des résultats instantanés.
        </p>
      </section>

      {/* Introduction Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200/70 bg-white/80 dark:border-slate-700 dark:bg-slate-900/60 p-8 shadow-lg">
          <div className="h-12 w-12 rounded-lg bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
          </div>
          <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">Python interactif</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">Exécutez du code Python (Pyodide) avec accès à NumPy, Pandas et autres bibliothèques scientifiques.</p>
          <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
            <li>✓ Algorithmes et structures de données</li>
            <li>✓ Calculs scientifiques</li>
            <li>✓ Visualisations avec matplotlib</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/80 dark:border-slate-700 dark:bg-slate-900/60 p-8 shadow-lg">
          <div className="h-12 w-12 rounded-lg bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
            </svg>
          </div>
          <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">SQL & Bases de données</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">Écrivez et testez des requêtes SQL contre une base SQLite en mémoire.</p>
          <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
            <li>✓ SELECT, JOIN, agrégations</li>
            <li>✓ Transactions et contraintes</li>
            <li>✓ Schémas et indexes</li>
          </ul>
        </div>
      </section>

      {/* Python Playground */}
      <section className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Python Playground</h2>
          <p className="text-slate-600 dark:text-slate-400">
            Essayez ce code Python directement dans votre navigateur. Modifiez-le, lancez-le, expérimentez librement.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white/50 dark:bg-slate-900/30 dark:border-slate-700 overflow-hidden shadow-lg">
          <Playground 
            language="python" 
            initialCode={pythonExample} 
          />
        </div>
      </section>

      {/* SQL Playground */}
      <section className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">SQL Playground</h2>
          <p className="text-slate-600 dark:text-slate-400">
            Interrogez une base de données SQLite complète. Essayez des JOINs, des agrégations, des triggers et plus encore.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white/50 dark:bg-slate-900/30 dark:border-slate-700 overflow-hidden shadow-lg">
          <Playground 
            language="sql" 
            initialCode={sqlExample}
            sampleInput="Table 'users' avec colonnes: id, name"
          />
        </div>
      </section>

      {/* Tips Section */}
      <section className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/50 dark:border-blue-800/30 rounded-2xl p-8 space-y-4">
        <h2 className="text-2xl font-bold text-blue-900 dark:text-blue-100">💡 Conseils d&apos;utilisation</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-blue-800 dark:text-blue-200">
          <div>
            <h3 className="font-semibold mb-2">Python</h3>
            <ul className="space-y-1 text-sm">
              <li>• Utilisez print() pour afficher vos résultats</li>
              <li>• Les erreurs s&apos;affichent en direct</li>
              <li>• Toutes les variables sont conservées après exécution</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">SQL</h3>
            <ul className="space-y-1 text-sm">
              <li>• Les données sont en mémoire (perdues au refresh)</li>
              <li>• Utilisez CREATE TABLE pour initialiser</li>
              <li>• Les requêtes multiples sont séparées par ;</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <CtaSection
        title="Prêt à explorer plus ?"
        description="Retrouvez des playgrounds intégrés dans chaque module de documentation, avec des exercices guidés et des défis."
        buttonText="Parcourir la documentation"
        buttonHref="/docs"
      />
    </div>
  )
}
