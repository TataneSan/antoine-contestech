/* eslint-disable react/no-unescaped-entities */
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { SequenceDiagram } from '@/components/SequenceDiagram'
import { CompactFlow } from '@/components/CompactFlow'
import { PulseGlow } from '@/components/animations/PulseGlow'

export default function ComponentsDemo() {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-12">
      <div>
        <h1 className="text-3xl font-bold mb-2">Composants UI</h1>
        <p className="text-muted">Démonstration des composants d’interface utilisateur</p>
      </div>

      {/* Boutons */}
      <section className="card p-6">
        <h2 className="text-2xl font-bold mb-4">Boutons</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <h3 className="font-medium mb-2">Variants</h3>
            <div className="space-y-2">
              <Button>Default</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="link">Link</Button>
            </div>
          </div>
          
          <div>
            <h3 className="font-medium mb-2">Tailles</h3>
            <div className="space-y-2">
              <Button size="lg">Large</Button>
              <Button>Default</Button>
              <Button size="sm">Small</Button>
            </div>
          </div>
          
          <div>
            <h3 className="font-medium mb-2">Avec icônes</h3>
            <div className="space-y-2">
              <Button>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Créer
              </Button>
              <Button variant="outline">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Télécharger
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Cartes */}
      <section className="card p-6">
        <h2 className="text-2xl font-bold mb-4">Cartes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Carte Simple</CardTitle>
              <CardDescription>Une carte basique avec contenu</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted">Contenu de la carte avec des informations importantes.</p>
            </CardContent>
            <CardFooter>
              <Button>Action</Button>
            </CardFooter>
          </Card>

          <Card className="hover:border-blue-300 dark:hover:border-blue-500 transition-colors">
            <CardHeader>
              <CardTitle>Carte Interactive</CardTitle>
              <CardDescription>Carte avec effet au survol</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted">Cette carte a un effet de bordure amélioré au survol.</p>
            </CardContent>
            <CardFooter>
              <Button variant="outline">Détails</Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      {/* Cartes avec liens */}
      <section className="card p-6">
        <h2 className="text-2xl font-bold mb-4">Cartes avec Liens</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card href="#" className="hover:border-blue-300 dark:hover:border-blue-500 transition-colors">
            <CardHeader>
              <div className="w-10 h-10 rounded-md bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <CardTitle>Documentation</CardTitle>
              <CardDescription>Accéder à la documentation complète</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-12 flex items-center justify-center text-muted text-sm">
                Contenu interactif disponible
              </div>
            </CardContent>
          </Card>

          <Card href="#" className="hover:border-blue-300 dark:hover:border-blue-500 transition-colors">
            <CardHeader>
              <div className="w-10 h-10 rounded-md bg-green-100 dark:bg-green-900/50 flex items-center justify-center text-green-600 dark:text-green-400 mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </div>
              <CardTitle>Playgrounds</CardTitle>
              <CardDescription>Essayer le code en direct</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-12 flex items-center justify-center text-muted text-sm">
                Contenu interactif disponible
              </div>
            </CardContent>
          </Card>

          <Card href="#" className="hover:border-blue-300 dark:hover:border-blue-500 transition-colors">
            <CardHeader>
              <div className="w-10 h-10 rounded-md bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
              </div>
              <CardTitle>Exercices</CardTitle>
              <CardDescription>Tester vos connaissances</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-12 flex items-center justify-center text-muted text-sm">
                Contenu interactif disponible
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Diagrammes de séquence avancés */}
      <section className="card p-6">
        <h2 className="text-2xl font-bold mb-4">Diagrammes de séquence (avancé)</h2>
        <p className="text-muted mb-3">Activations, fragments, notes, mode progressif.</p>
        <div className="space-y-6">
          <SequenceDiagram
            lanes={["Client","API","DB"]}
            messages={[
              { type:"note", from:"Client", label:"Prépare la requête", noteSide:"left" },
              { from:"Client", to:"API", label:"GET /users/42", color:"blue" },
              { from:"API", to:"DB", label:"SELECT ..." },
              { type:"return", from:"DB", to:"API", label:"row", style:"dashed" },
              { type:"note", from:"API", label:"Enrichit et sécurise", noteSide:"right" },
              { from:"API", to:"Client", label:"200 JSON", color:"emerald" },
            ]}
            fragments={[
              { type:"opt", title:"Cache HIT", fromRow:1, toRow:2, lanes:["API"] },
              { type:"loop", title:"Retry DB (transient)", fromRow:2, toRow:3, lanes:["API","DB"] },
            ]}
            progressive
            showControls
            showLegend
          />
        </div>
      </section>

      {/* Animations */}
      <section className="card p-6">
        <h2 className="text-2xl font-bold mb-4">Animations</h2>
        <div className="space-y-4">
          <PulseGlow color="emerald">
            <ul className="list-disc list-inside text-sm">
              <li>Highlight discret d’un bloc de contenu.</li>
              <li>Halo animé doux pour attirer l’attention sur une astuce.</li>
            </ul>
          </PulseGlow>

          <CompactFlow
            color="violet"
            steps={[
              { title: 'Préparer', caption: 'Collecte des données' },
              { title: 'Traiter', caption: 'Transformation/validation' },
              { title: 'Publier', caption: 'Rendu ou API' },
            ]}
          />
        </div>
      </section>
    </div>
  )
}
