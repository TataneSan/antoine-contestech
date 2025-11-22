import { FeatureCard } from '@/components/FeatureCard'
import { StatCard } from '@/components/StatCard'
import { CtaSection } from '@/components/CtaSection'
import { GradientOrbs } from '@/components/animations/GradientOrbs'
import { MotionFadeIn } from '@/components/animations/MotionFadeIn'
import { TiltCard } from '@/components/animations/TiltCard'

export const metadata = {
  title: 'LearnCS — Accueil',
  description: "Apprendre l'informatique (L1→L3) avec des explications claires, des visualisations et des playgrounds.",
}

export default function Home() {
  const features = [
    {
      title: 'Guides progressifs',
      description:
        "Des leçons structurées par objectifs, avec des rappels de logique, de mathématiques discrètes et de programmation pour raccrocher chaque notion au terrain.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
      ),
      link: '/docs',
      footnote: 'Chapitres annotés, liens vers les TD et rappels indispensables pour réviser vite.'
    },
    {
      title: 'Playgrounds interactifs',
      description:
        "Manipulez du code Python, SQL ou assembleur, lancez des requêtes et visualisez instantanément les effets pour ancrer les notions abstraites.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
          />
        </svg>
      ),
      link: '/playgrounds',
      footnote: 'Des scénarios guidés et des défis rapides pour valider ce que vous comprenez.'
    },
    {
      title: 'Visualisations guidées',
      description:
        "Faites défiler les étapes d'un algorithme, regardez les états mémoire se transformer et prenez confiance avant vos oraux.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
          />
        </svg>
      ),
      link: '/docs',
      footnote: 'Observe les structures de données et réseaux évoluer frame par frame.'
    },
    {
      title: 'Préparation aux évaluations',
      description:
        "Des notes de synthèse, des fiches 'pièges courants' et des plans d'entraînement inspirés de sujets réels pour arriver serein en partiel.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m-9 4h12a2 2 0 002-2V6a2 2 0 00-2-2h-3l-2-2H9L7 4H4a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
      link: '/resources',
      footnote: 'Plans de révision dynamiques et check-lists thématiques L1 → L3.'
    },
  ]

  const stats = [
    {
      value: 58,
      suffix: '+',
      label: 'Chapitres détaillés',
      description: 'Cours, fiches de synthèse et rappels mathématiques rédigés dans un langage clair et francophone.'
    },
    {
      value: 24,
      label: "Playgrounds prêts à l'emploi",
      description: "Des bacs à sable pour tester du code, manipuler des fichiers ou suivre une simulation réseau étape par étape."
    },
    {
      value: 17,
      label: 'Visualisations interactives',
      description: 'Animations commentées pour décoder des algorithmes, des architectures matérielles et des phénomènes systèmes.'
    },
  ]

  const learningJourney = [
    {
      title: "Découvrir et situer",
      description:
        "Chaque chapitre démarre par une mise en situation concrète : un extrait de sujet, une trace d'exécution ou un besoin métier pour comprendre pourquoi la notion compte.",
      insight: "Les difficultés récurrentes repérées en TD sont mises en avant pour éviter les pièges dès la première lecture."
    },
    {
      title: "Explorer en manipulant",
      description:
        "Une fois les bases posées, les animations et notebooks interactifs permettent d'expérimenter sans installer quoi que ce soit.",
      insight: "Les explications restent visibles pendant la manipulation pour comprendre ce que change chaque étape."
    },
    {
      title: "Formaliser et s'entraîner",
      description:
        "Les fiches synthétiques et les plans d'entraînement transforment la compréhension intuitive en méthode applicable aux examens.",
      insight: "Des check-lists de vérification et des grilles de correction vous accompagnent pour corriger vos propres exercices."
    },
  ]

  const studyPaths = [
    {
      title: 'L1 — Bases solides',
      modules: ['intro-informatique', 'maths-discretes', 'prog-python'],
      summary:
        'Ancre les fondamentaux: représentation des données, raisonnement logique et premiers algorithmes. Idéal pour préparer les partiels de première année.',
      tip: 'Alternez les chapitres avec les playgrounds Python pour confronter théorie et code.'
    },
    {
      title: 'L2 — Algorithmique et systèmes',
      modules: ['structures-donnees', 'algo-pensee-computationnelle', 'archi-systemes'],
      summary:
        'Renforce la vision « du code au matériel »: décomposition, structures efficaces, appels système et planification.',
      tip: 'Utilisez les visualisations de graphes et de planification pour mémoriser les invariants.'
    },
    {
      title: "L3 — Projet et mise en production",
      modules: ["devops-cloud", "systemes-distribues", "securite-appliquee"],
      summary:
        "Prépare les projets collectifs et les stages: pipelines CI/CD, réplication, sécurité appliquée et bonnes pratiques de déploiement.",
      tip: "Construisez un mini plan d'actions avec le suivi de progression pour garder trace de vos essais."
    },
  ]

  // Adapte dynamiquement le nombre de colonnes pour éviter les lignes incomplètes alignées à gauche
  const featureCols =
    features.length >= 4
      ? 'lg:grid-cols-4'
      : features.length === 3
      ? 'lg:grid-cols-3'
      : 'lg:grid-cols-2'

  const statsCols = stats.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'

  return (
    // Utilise le conteneur défini dans <main> (layout) pour un centrage cohérent
    <div className="space-y-16 md:space-y-20">
      {/* Hero Section */}
      <section className="hero relative overflow-hidden rounded-[2.5rem] border border-slate-200/60 bg-gradient-to-br from-slate-50/80 via-white/80 to-slate-100/60 px-6 py-16 shadow-2xl dark:border-slate-800/80 dark:from-slate-900/80 dark:via-slate-900/50 dark:to-slate-900/30">
        <GradientOrbs />
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-100/60 blur-3xl dark:bg-blue-500/10" />
          <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-violet-200/40 blur-3xl dark:bg-violet-500/10" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.15),_transparent_55%)] dark:bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.08),_transparent_55%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(200deg,rgba(148,163,184,0.1)_1px,transparent_1px)] bg-[length:26px_26px] opacity-60 dark:opacity-20" />
        </div>
        <div className="relative z-10 mx-auto grid max-w-6xl gap-12 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-center">
          <div className="space-y-6 text-center md:text-left">
            <MotionFadeIn>
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/40 bg-blue-500/10 px-4 py-1 text-sm font-medium text-blue-700 dark:border-blue-400/40 dark:bg-blue-500/20 dark:text-blue-200">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                LearnCS · L1 → L3
              </span>
            </MotionFadeIn>
            <MotionFadeIn delay={120}>
              <h1 className="text-4xl font-extrabold leading-tight text-slate-900 dark:text-white md:text-5xl">
            Cours d&rsquo;informatique et de mathématique pour les licences  
              </h1>
            </MotionFadeIn>
            <MotionFadeIn delay={200}>
              <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300 md:text-xl">
                LearnCS est une plateforme francophone qui conjugue cours rédigés, schémas animés et expériences interactives pour passer du premier TD aux projets de fin de licence avec confiance.
              </p>
            </MotionFadeIn>


            <MotionFadeIn delay={380}>
              <div className="flex flex-col items-center gap-4 sm:flex-row md:justify-start">
                <a
                  href="/docs"
                  className="inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-violet-500 px-8 text-base font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
                >
                  Commencer maintenant
                </a>
                <a
                  href="/playgrounds"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white/80 px-8 text-base font-semibold text-slate-800 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                >
                  Explorer les playgrounds
                </a>
              </div>
            </MotionFadeIn>
          </div>
        </div>
      </section>

      {/* Recommended paths */}
      <section className="section -mt-6">
        <div className="section-title">
          <h2>Tracer son parcours</h2>
          <p className="text-muted">
            Choisissez un itinéraire et cochez votre progression depuis chaque module pour suivre facilement vos révisions.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {studyPaths.map((path, index) => (
            <MotionFadeIn key={path.title} delay={index * 140}>
              <div className="relative h-full overflow-hidden rounded-3xl border border-slate-200/70 bg-white/80 p-6 shadow-lg transition-transform duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-slate-700/60 dark:bg-slate-900/60">
                <div className="absolute inset-x-0 -top-10 h-24 bg-gradient-to-r from-blue-500/20 via-violet-500/10 to-blue-500/20 blur-3xl dark:from-blue-500/15 dark:via-violet-500/10 dark:to-blue-500/15" />
                <div className="relative">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{path.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{path.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {path.modules.map(moduleId => (
                      <span key={moduleId} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-200">
                        {moduleId}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs font-medium text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-500/5 dark:text-emerald-200">
                    {path.tip}
                  </div>
                </div>
              </div>
            </MotionFadeIn>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="section pt-0">
        <div className="section-title">
          <h2>Ce que vous trouverez sur LearnCS</h2>
          <p className="text-muted">
            Une progression pensée pour les licences d&apos;informatique francophones, de l&apos;assimilation initiale au perfectionnement avant examen.
          </p>
        </div>
        <div className={`grid grid-cols-1 gap-6 md:grid-cols-2 ${featureCols}`}>
          {features.map((feature, index) => (
            <MotionFadeIn key={feature.title} delay={index * 120}>
              <TiltCard className="h-full" glare={false}>
                <FeatureCard
                  title={feature.title}
                  description={feature.description}
                  icon={feature.icon}
                  href={feature.link}
                  footnote={feature.footnote}
                />
              </TiltCard>
            </MotionFadeIn>
          ))}
        </div>
      </section>

      {/* Learning Journey Section */}
      <section className="section">
        <div className="section-title">
          <h2>Une méthode qui suit votre rythme</h2>
          <p className="text-muted">
            Chaque bloc d&apos;apprentissage est conçu pour passer de la compréhension intuitive à la démonstration écrite, sans sauter d&apos;étapes.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {learningJourney.map((step, index) => (
            <MotionFadeIn key={step.title} delay={index * 140}>
              <div className="group h-full rounded-3xl border border-slate-200/60 bg-white/80 p-6 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-slate-700/60 dark:bg-slate-900/60">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-violet-500 text-sm font-semibold text-white shadow-lg">
                  {index + 1}
                </span>
                <h3 className="mt-5 text-xl font-semibold text-slate-900 dark:text-white">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{step.description}</p>
                <div className="mt-4 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm leading-relaxed text-blue-700 transition-colors duration-300 group-hover:border-blue-500/40 group-hover:bg-blue-500/10 dark:border-blue-400/20 dark:bg-blue-500/5 dark:text-blue-200">
                  {step.insight}
                </div>
              </div>
            </MotionFadeIn>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="section pt-0">
        <div className="section-title">
          <h2>En chiffres</h2>
        </div>
        <div className={`grid grid-cols-1 gap-6 ${statsCols}`}>
          {stats.map((stat, index) => (
            <MotionFadeIn key={stat.label} delay={index * 140}>
              <StatCard
                value={stat.value}
                suffix={stat.suffix}
                label={stat.label}
                description={stat.description}
              />
            </MotionFadeIn>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="section">
        <div className="section-title">
          <h2>Questions fréquentes</h2>
          <p className="text-muted">
            Tout ce que vous devez savoir pour bien commencer avec LearnCS.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              q: 'Faut-il une connexion internet ?',
              a: 'Oui, pour charger le site initialement. Mais les playgrounds s\'exécutent entièrement dans votre navigateur, sans serveur.'
            },
            {
              q: 'Puis-je télécharger le contenu ?',
              a: 'Le site est optimisé pour le web. Chaque page est exportable en PDF via votre navigateur (Ctrl/⌘+P).'
            },
            {
              q: 'Comment fonctionne le suivi de progression ?',
              a: 'LearnCS n\'inclut pas d\'évaluation automatique. Votre progression est suivie localement et vous permet d\'auto-évaluer votre compréhension.'
            },
            {
              q: 'Puis-je contribuer du contenu ?',
              a: 'Absolument ! Contactez antoine.contes@etu.unice.fr pour proposer des sections, corrections ou améliorations.'
            },
            {
              q: 'Le site fonctionne-t-il sur mobile ?',
              a: 'Oui, mais les playgrounds et visualisations sont mieux expériences sur écran 13" ou plus.'
            },
            {
              q: 'Y a-t-il une API pour intégrer LearnCS ?',
              a: 'Le site est actuellement en phase expérimentale. Une API publique pourrait être développée selon la demande.'
            },
          ].map((item, index) => (
            <MotionFadeIn key={index} delay={index * 100}>
              <details className="group rounded-xl border border-slate-200/60 bg-white/60 dark:bg-slate-900/40 dark:border-slate-700/60 p-6 cursor-pointer hover:shadow-md transition-shadow">
                <summary className="flex items-start justify-between gap-4 font-semibold text-slate-900 dark:text-white marker:content-none">
                  <span className="flex-1">{item.q}</span>
                  <svg className="h-5 w-5 flex-shrink-0 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </summary>
                <p className="mt-4 text-slate-600 dark:text-slate-400 leading-relaxed">{item.a}</p>
              </details>
            </MotionFadeIn>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="section">
        <div className="section-title">
          <h2>Retours utilisateurs</h2>
          <p className="text-muted">
            Voici ce que pensent les étudiants qui utilisent LearnCS.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              text: 'Les explications sont enfin claires ! J\'ai compris les arbres binaires en 20 minutes alors que je butais dessus depuis une semaine.',
              author: 'Marie, L2',
              role: 'Étudiante en informatique'
            },
            {
              text: 'Les playgrounds rendent l\'apprentissage du SQL beaucoup plus tangible. C\'est bien mieux qu\'une classe théorique.',
              author: 'Léo, L1',
              role: 'Développeur en herbe'
            },
            {
              text: 'Avoir les slides pour réviser avant les partiels est vraiment pratique. LearnCS m\'a fait gagner 3 points sur ma note.',
              author: 'Saray, L3',
              role: 'Étudiante sérieuse'
            },
          ].map((item, index) => (
            <MotionFadeIn key={index} delay={index * 120}>
              <div className="rounded-2xl border border-slate-200/70 bg-gradient-to-br from-white/80 to-slate-50/60 dark:from-slate-900/60 dark:to-slate-900/40 dark:border-slate-700/60 p-6 shadow-lg">
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="h-4 w-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-slate-700 dark:text-slate-300 mb-4 italic">&quot;{item.text}&quot;</p>
                <div className="border-t border-slate-200/50 dark:border-slate-700/50 pt-4">
                  <p className="font-semibold text-slate-900 dark:text-white">{item.author}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.role}</p>
                </div>
              </div>
            </MotionFadeIn>
          ))}
        </div>
      </section>

      <MotionFadeIn>
        <CtaSection
          title="Prêt à transformer vos révisions ?"
          description="Lancez un parcours adapté à votre semestre, expérimentez les playgrounds et retrouvez les explications qui clarifient enfin les sujets de TD/TP."
          buttonText="Construire mon parcours"
          buttonHref="/docs"
        />
      </MotionFadeIn>
    </div>
  )
}
