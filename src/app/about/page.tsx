export default function AboutPage() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-8 space-y-4">
        <h1 className="text-5xl font-bold gradient-text">À propos de LearnCS</h1>
        <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          Une plateforme pédagogique L1→L3 qui conjugue explications claires, progression guidée et expérimentation interactive.
        </p>
      </section>

      {/* Mission Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-2xl border border-slate-200/70 bg-white/80 dark:border-slate-700 dark:bg-slate-900/60 p-8 shadow-lg hover:shadow-xl transition-shadow">
          <div className="h-12 w-12 rounded-lg bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-3 text-slate-900 dark:text-white">Notre mission</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Rendre l&apos;informatique et les mathématiques accessibles à tous en proposant des contenus progressifs, bien structurés et enrichis d&apos;animations visuelles qui transforment les concepts abstraits en compréhension concrète.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/80 dark:border-slate-700 dark:bg-slate-900/60 p-8 shadow-lg hover:shadow-xl transition-shadow">
          <div className="h-12 w-12 rounded-lg bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5.36 4.64l-.707.707M9 19.071V20m4-1.929l.707.707" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-3 text-slate-900 dark:text-white">Philosophie</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Pas d&apos;évaluation automatique : place à la compréhension profonde. Chaque notion est contextuelle, motivée par des cas réels, et renforcée par l&apos;expérimentation directe dans les playgrounds.
          </p>
        </div>
      </section>

      {/* Principes Section */}
      <section className="space-y-6">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Nos principes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { icon: "📚", title: "Structures claires", description: "Contenus modulaires avec sections thématiques, slides de révision et ressources complémentaires." },
            { icon: "⚙️", title: "Côté client", description: "Playgrounds exécutés directement dans votre navigateur (Pyodide, sql.js, WebAssembly)." },
            { icon: "🔍", title: "Recherche rapide", description: "Trouvez instantanément les modules, sections et concepts avec la recherche intégrée (⌘/Ctrl+K)." },
            { icon: "💾", title: "Local-first", description: "Données et notes stockées dans votre navigateur. Votre progression vous appartient." },
            { icon: "🎯", title: "Progression guidée", description: "L1→L3 structuré pour suivre naturellement votre parcours académique." },
            { icon: "🎨", title: "Visuellement riche", description: "Animations, diagrammes interactifs et visualisations pour ancrer les concepts." },
          ].map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200/60 bg-gradient-to-br from-white/60 to-slate-50/60 dark:from-slate-900/40 dark:to-slate-900/20 dark:border-slate-700/40 p-6 hover:border-blue-300 dark:hover:border-blue-600 transition-colors">
              <div className="text-3xl mb-3">{item.icon}</div>
              <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-2">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Public Section */}
      <section className="space-y-6">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Pour qui ?</h2>
        <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          LearnCS s&apos;adresse aux étudiantes et étudiants de licence d&apos;informatique, aux autodidactes consolident leurs bases, et à toute personne désireuse de progresser en informatique et mathématiques discrètes.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { level: "L1", desc: "Fondamentaux : logique, maths, programmation Python" },
            { level: "L2", desc: "Structures, algorithmes, systèmes et architecture" },
            { level: "L3", desc: "DevOps, systèmes distribués, sécurité appliquée" },
          ].map((item) => (
            <div key={item.level} className="rounded-xl bg-gradient-to-br from-blue-50 to-violet-50 dark:from-blue-950/20 dark:to-violet-950/20 border border-blue-200/50 dark:border-blue-800/30 p-6">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">{item.level}</div>
              <p className="text-slate-700 dark:text-slate-300">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick tips */}
      <section className="space-y-4 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-800/30 rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">💡 Astuces pour bien utiliser le site</h2>
        <ul className="space-y-3 text-emerald-800 dark:text-emerald-200">
          <li><strong>Recherche :</strong> Appuyez sur ⌘/Ctrl+K pour ouvrir la recherche et trouver rapidement un concept.</li>
          <li><strong>Slides :</strong> Chaque module inclut des slides pour réviser vite avant un partiel.</li>
          <li><strong>Playgrounds :</strong> Testez le code directement dans le navigateur sans installer Python ou une base de données.</li>
          <li><strong>Progression :</strong> Suivez votre avancement depuis la page d&apos;accueil et parcourez les modules à votre rythme.</li>
        </ul>
      </section>

      {/* Creator Section */}
      <section className="text-center space-y-4 p-8 rounded-2xl border border-slate-200/70 bg-white/50 dark:bg-slate-900/30 dark:border-slate-700">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Un projet porté par</h2>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          <strong>Antoine Contes</strong> — Étudiant, développeur et passionné par la pédagogie en informatique.
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-500">
          📧 <a href="mailto:antoine.contes@etu.unice.fr" className="hover:underline">antoine.contes@etu.unice.fr</a> |{" "}
          <a href="https://github.com" className="hover:underline">GitHub</a>
        </p>
      </section>
    </div>
  )
}
