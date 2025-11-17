import { notFound } from 'next/navigation'

const PROJECTS: Record<string, { title: string; intro: string; steps: string[] }> = {
  'prog-python': {
    title: 'Mini-projet: Lecteur CSV + stats',
    intro: 'Lire un CSV, calculer des statistiques simples et afficher un résumé.',
    steps: [
      'Chargement du fichier (File API) et parsing CSV',
      'Calculs (moyenne, médiane, min/max, histogramme)',
      'Affichage (table + graphiques simples)',
    ],
  },
  'bases-sql': {
    title: 'Mini-projet: Mini-ETL vers SQLite',
    intro: 'Ingestion de données, transformations et chargement dans une base SQLite côté client (sql.js).',
    steps: [
      'Modélisation des tables et contraintes',
      'Importation et nettoyage des données',
      'Requêtes de vérification et exports',
    ],
  },
  'compilation-wasm': {
    title: 'Mini-projet: Compilateur jouet → WASM',
    intro: 'Parser une mini grammaire, générer une IR et émettre du WASM minimal.',
    steps: [
      'Lexing/Parsing (expressions arithmétiques)',
      'AST → IR (pile), vérifications simples',
      'Émission WASM et exécution côté client',
    ],
  },
}

export function generateMetadata({ params }: { params: { project: string } }) {
  const p = PROJECTS[params.project]
  if (!p) return { title: 'Projet introuvable — LearnCS' }
  return { title: `${p.title} — LearnCS`, description: p.intro }
}

export default function ProjectPage({ params }: { params: { project: string } }) {
  const p = PROJECTS[params.project]
  if (!p) return notFound()
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{p.title}</h1>
      <p className="text-muted">{p.intro}</p>
      <h2 className="text-xl font-medium">Étapes suggérées</h2>
      <ol className="list-decimal list-inside space-y-1">
        {p.steps.map((s, i) => (<li key={i}>{s}</li>))}
      </ol>
      <p className="text-sm text-muted">Ces mini-projets sont des pistes guidées; adaptez-les selon votre niveau.</p>
    </div>
  )
}

