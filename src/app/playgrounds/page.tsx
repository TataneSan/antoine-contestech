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
    <div className="max-w-4xl mx-auto p-6 space-y-12">
      <div className="text-center py-8">
        <h1 className="text-4xl font-bold mb-4 gradient-text">Playgrounds Interactifs</h1>
        <p className="text-xl text-muted max-w-2xl mx-auto">
          Expérimentez avec du code directement dans votre navigateur
        </p>
      </div>

      <section className="card p-6">
        <h2 className="text-2xl font-bold mb-4">Python Playground</h2>
        <p className="mb-4">Essayez ce code Python directement dans votre navigateur :</p>
        <Playground 
          language="python" 
          initialCode={pythonExample} 
        />
      </section>

      <section className="card p-6">
        <h2 className="text-2xl font-bold mb-4">SQL Playground</h2>
        <p className="mb-4">Interrogez une base de données SQLite en mémoire :</p>
        <Playground 
          language="sql" 
          initialCode={sqlExample}
          sampleInput="Table 'users' avec colonnes: id, name"
        />
      </section>


    </div>
  )
}
