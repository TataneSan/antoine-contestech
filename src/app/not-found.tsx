export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto text-center space-y-4 py-12">
      <div className="text-6xl">🧭</div>
      <h1 className="text-3xl font-bold">Page introuvable</h1>
      <p className="text-muted">
        Désolé, la page demandée n’existe pas ou a été déplacée.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
        <a href="/" className="btn">Retour à l’accueil</a>
        <a href="/docs" className="btn btn-primary">Voir la documentation</a>
      </div>
      <p className="text-xs text-muted">Astuce: utilisez ⌘/Ctrl+K pour rechercher un module.</p>
    </div>
  )
}

