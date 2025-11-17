/* eslint-disable react/no-unescaped-entities */
import { ThemeToggle } from '@/components/ThemeToggle'

export default function StyleGuide() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Guide des styles</h1>
        <ThemeToggle />
      </div>
      
      <section className="card p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4">Typographie</h2>
        <h1>Titre H1 - L’importance de l’accessibilité</h1>
        <h2>Titre H2 - Bonnes pratiques de design</h2>
        <h3>Titre H3 - Conseils pour les développeurs</h3>
        <p>
          Voici un paragraphe de démonstration. Lorem ipsum dolor sit amet, consectetur adipiscing elit. 
          Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, 
          quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
        </p>
      </section>

      <section className="card p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4">Listes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3>Liste non ordonnée</h3>
            <ul>
              <li>Élément de liste premier</li>
              <li>Élément de liste deuxième avec <a href="#">lien</a></li>
              <li>Élément de liste troisième</li>
              <li>Élément de liste quatrième</li>
            </ul>
          </div>
          <div>
            <h3>Liste ordonnée</h3>
            <ol>
              <li>Première étape du processus</li>
              <li>Deuxième étape importante</li>
              <li>Troisième étape détaillée</li>
              <li>Quatrième et dernière étape</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="card p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4">Tableaux</h2>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Âge</th>
                <th>Ville</th>
                <th>Profession</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Marie Dupont</td>
                <td>28</td>
                <td>Paris</td>
                <td>Informatique</td>
              </tr>
              <tr>
                <td>Jean Martin</td>
                <td>35</td>
                <td>Lyon</td>
                <td>Design</td>
              </tr>
              <tr>
                <td>Élise Bernard</td>
                <td>22</td>
                <td>Marseille</td>
                <td>Marketing</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="card p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4">Citations et code</h2>
        <blockquote>
          <p>
            « La simplicité est la sophistication suprême. » – Léonard de Vinci
          </p>
        </blockquote>
        
        <p>Voici un exemple de code en ligne : <code>const example = true;</code></p>
        
        <p>Et un bloc de code :</p>
        <pre><code>{`function hello(name) {
  return \`Bonjour, \${name} !\`;
}

console.log(hello('LearnCS'));`}</code></pre>
      </section>

      <section className="card p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4">Boutons</h2>
        <div className="flex flex-wrap gap-4">
          <button className="btn">Bouton par défaut</button>
          <button className="btn btn-primary">Bouton principal</button>
        </div>
      </section>

      <section className="card p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4">Alertes</h2>
        <div className="space-y-4">
          <div className="alert alert-info">
            <p>Ceci est une alerte informative.</p>
          </div>
          <div className="alert alert-warning">
            <p>Ceci est un avertissement important.</p>
          </div>
          <div className="alert alert-error">
            <p>Ceci est un message d’erreur.</p>
          </div>
          <div className="alert alert-success">
            <p>Ceci est un message de succès.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
