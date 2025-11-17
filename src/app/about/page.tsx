export default function AboutPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">À propos</h1>
      <p>
        LearnCS-Explain est un site pédagogique L1→L3 qui privilégie l’explication,
        la progression guidée et l’expérimentation.
      </p>
      <div className="space-y-2">
        <h2 className="text-xl font-medium">Principes</h2>
        <ul className="list-disc list-inside space-y-1">
          <li>Contenus structurés par modules et sections, avec slides associés.</li>
          <li>Playgrounds exécutés côté client (Pyodide, sql.js, WebAssembly).</li>
          <li>Recherche intégrée par modules, sections et titres de paragraphes.</li>
          <li>Local-first: données et notes stockées dans le navigateur.</li>
        </ul>
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-medium">Public et usage</h2>
        <p>
          Le site s’adresse aux étudiantes et étudiants (L1→L3) et à toute personne
          souhaitant consolider des bases en informatique. Utilisez la page d’accueil
          pour parcourir les modules, la recherche (⌘/Ctrl+K) pour naviguer vite, et
          les slides pour des révisions rapides.
        </p>
      </div>

    </div>
  )
}
