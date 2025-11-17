import modules from './modules.json'

export type CatalogItem = {
  id: string
  title: string
  level: 'L1'|'L2'|'L3'
  sections?: { slug: string; title: string }[]
  hasSlides?: boolean
}

// Manual sections metadata for search (no MDX imports here)
const sectionsMap: Record<string, { slug: string; title: string }[]> = {
  'intro-informatique': [
    { slug: 'societe', title: 'Informatique et société' },
    { slug: 'materiel-logiciel', title: 'Matériel vs logiciel' },
    { slug: 'representation', title: "Représentation de l’information" },
    { slug: 'histoire', title: 'Histoire brève' },
  ],
  'algo-pensee-computationnelle': [
    { slug: 'decomposition', title: 'Décomposition de problèmes' },
    { slug: 'abstraction', title: 'Abstraction' },
    { slug: 'algorithmes', title: 'Algorithmes de base' },
    { slug: 'complexite', title: 'Évaluer la complexité' },
    { slug: 'animations', title: 'Animations interactives' },
  ],
  'maths-discretes': [
    { slug: 'logique', title: 'Logique' },
    { slug: 'ensembles-relations', title: 'Ensembles & relations' },
    { slug: 'graphes', title: 'Graphes' },
    { slug: 'modulaire', title: 'Arithmétique modulaire' },
    { slug: 'ressources', title: 'Ressources et cours complet' },
  ],
  'electronique-bases': [
    { slug: 'grandeurs-modeles', title: 'Grandeurs et modèles' },
    { slug: 'composants-passifs', title: 'Composants passifs' },
    { slug: 'semi-conducteurs', title: 'Semi-conducteurs et amplification' },
    { slug: 'logique-numerique', title: 'Logique numérique et interfaces' },
    { slug: 'instrumentation', title: 'Instrumentation et mesure' },
    { slug: 'applications', title: 'Études de cas (chaînes analogiques)' },
  ],
  'archi-systemes': [
    { slug: 'von-neumann', title: 'Architecture de Von Neumann' },
    { slug: 'memoire-cpu', title: 'Mémoire et processeur' },
    { slug: 'os', title: 'Systèmes d’exploitation' },
    { slug: 'processus-threads', title: 'Processus et threads' },
    { slug: 'ressources', title: 'Ressources et cours complet' },
  ],
  'prog-python': [
    { slug: 'variables', title: 'Variables et types' },
    { slug: 'boucles', title: 'Boucles et contrôle' },
    { slug: 'fonctions', title: 'Fonctions' },
    { slug: 'structures', title: 'Structures de données' },
    { slug: 'fichiers', title: 'Fichiers (I/O)' },
    { slug: 'exceptions', title: 'Exceptions' },
  ],
  'bases-sql': [
    { slug: 'modelisation', title: 'Modélisation' },
    { slug: 'select', title: 'SELECT' },
    { slug: 'join', title: 'JOIN' },
    { slug: 'aggregation', title: 'Agrégations' },
    { slug: 'indexes', title: 'Index' },
    { slug: 'transactions', title: 'Transactions' },
    { slug: 'algebre-relationnelle', title: 'Algèbre relationnelle' },
    { slug: 'normalisation', title: 'Normalisation' },
    { slug: 'plans-execution', title: 'Plans d’exécution (EXPLAIN)' },
  ],
  'reseaux-web': [
    { slug: 'tcp-ip', title: 'Modèle TCP/IP' },
    { slug: 'dns', title: 'DNS' },
    { slug: 'http', title: 'HTTP' },
    { slug: 'rest-apis', title: 'REST et APIs' },
    { slug: 'cors', title: 'CORS (approfondi)' },
  ],
  'systemes-exploitation-l2': [
    { slug: 'intro-systemes-exploitation', title: "Introduction aux systèmes d'exploitation" },
    { slug: 'processus', title: 'Processus' },
    { slug: 'synchronisation-processus', title: 'Synchronisation entre processus' },
    { slug: 'fichiers', title: 'Fichiers' },
    { slug: 'systeme-fichiers-unix', title: 'Système de fichiers sous Unix' },
    { slug: 'tubes-nommes', title: 'Tubes nommés' },
    { slug: 'introduction-reseaux', title: 'Introduction aux réseaux informatiques' },
    { slug: 'ipc-sockets', title: 'Sockets et IPC réseau' },
    { slug: 'gestion-memoire', title: 'Gestion de la mémoire' },
    { slug: 'ordonnancement', title: 'Ordonnancement des processus et des threads' },
    { slug: 'ressources', title: 'Ressources complémentaires' },
  ],
  'paradigmes-patterns': [
    { slug: 'imperatif-objet', title: 'Impératif et objet' },
    { slug: 'fonctionnel', title: 'Fonctionnel' },
    { slug: 'patterns', title: 'Patrons de conception' },
  ],
  'web-frontend': [
    { slug: 'html-css', title: 'HTML et CSS' },
    { slug: 'javascript', title: 'JavaScript' },
    { slug: 'accessibilite', title: 'Accessibilité (A11y)' },
    { slug: 'performance-web', title: 'Performance Web' },
    { slug: 'tooling', title: 'Outils et workflow' },
    { slug: 'ressources', title: 'Ressources' },
  ],
  'backend-pratique': [
    { slug: 'http-serveurs', title: 'HTTP et serveurs' },
    { slug: 'rest', title: 'Concevoir une API REST' },
    { slug: 'auth', title: 'Authentification et sessions' },
    { slug: 'persistence', title: 'Persistance des données' },
    { slug: 'tests', title: 'Tests et observabilité' },
    { slug: 'ressources', title: 'Ressources' },
  ],
  'unix-shell': [
    { slug: 'bases-shell', title: 'Bases du shell' },
    { slug: 'filesystem-permissions', title: 'Système de fichiers & permissions' },
    { slug: 'processus-jobs', title: 'Processus et jobs' },
    { slug: 'scripts-bash', title: 'Scripts Bash fiables' },
    { slug: 'reseau-ssh', title: 'Réseau et SSH' },
    { slug: 'ressources', title: 'Ressources' },
  ],
  'systemes-distribues': [
    { slug: 'modeles-pannes', title: 'Modèles de synchronie et pannes' },
    { slug: 'horloges-ordonnancement', title: 'Horloges logiques et ordre' },
    { slug: 'replication-coherence', title: 'Réplication et cohérence' },
    { slug: 'consensus', title: 'Consensus' },
    { slug: 'raft', title: 'Raft en pratique' },
    { slug: 'gossip-membership', title: 'Gossip et appartenance' },
    { slug: 'event-sourcing-cqrs', title: 'Event sourcing et CQRS' },
    { slug: 'transactions-sagas', title: 'Transactions distribuées et Sagas' },
    { slug: 'idempotence-exactly-once', title: 'Idempotence et exactly once' },
    { slug: 'partitionnement-routage', title: 'Partitionnement et routage' },
    { slug: 'observabilite-resilience', title: 'Observabilité et résilience' },
    { slug: 'ressources', title: 'Ressources' },
  ],
  'devops-cloud': [
    { slug: 'ci-cd', title: 'CI/CD' },
    { slug: 'conteneurs-images', title: 'Conteneurs et images' },
    { slug: 'orchestration', title: 'Orchestration' },
    { slug: 'infra-code', title: 'Infrastructure as Code' },
    { slug: 'feature-flags', title: 'Feature flags et livraisons progressives' },
    { slug: 'gestion-secrets', title: 'Gestion des secrets' },
    { slug: 'autoscaling', title: 'Autoscaling' },
    { slug: 'chaos-engineering', title: 'Chaos engineering' },
    { slug: 'rollbacks-incidents', title: 'Rollbacks et incidents' },
    { slug: 'observabilite', title: 'Observabilité' },
    { slug: 'securite-devsecops', title: 'Sécurité intégrée (DevSecOps)' },
    { slug: 'ressources', title: 'Ressources' },
  ],
  'data-science-ml': [
    { slug: 'pipeline-features', title: 'Pipeline et features' },
    { slug: 'apprentissage-supervise', title: 'Apprentissage supervisé' },
    { slug: 'apprentissage-non-supervise', title: 'Apprentissage non supervisé' },
    { slug: 'deep-learning', title: 'Apprentissage profond' },
    { slug: 'series-temporelles', title: 'Séries temporelles' },
    { slug: 'nlp-intro', title: 'Traitement du langage — intro' },
    { slug: 'evaluation-generalisation', title: 'Évaluation et généralisation' },
    { slug: 'regul-selection', title: 'Régularisation et sélection' },
    { slug: 'ethique-interpretabilite', title: 'Éthique et interprétabilité' },
    { slug: 'tp-pipeline', title: 'TP — Pipeline ML reproductible' },
    { slug: 'mise-en-production', title: 'Mise en production des modèles' },
    { slug: 'ressources', title: 'Ressources' },
  ],
  'probabilites-stats': [
    { slug: 'bases-probabilites', title: 'Bases des probabilités' },
    { slug: 'variables-aleatoires', title: 'Variables aléatoires' },
    { slug: 'lois-usuelles', title: 'Lois usuelles' },
    { slug: 'simulation-monte-carlo', title: 'Simulation Monte Carlo' },
    { slug: 'proportions-ic-tests', title: 'Proportions: IC et tests' },
    { slug: 'estimation-inference', title: 'Estimation et inférence' },
    { slug: 'tests-hypotheses', title: 'Tests d’hypothèses' },
    { slug: 'ic-tests-concrets', title: 'IC et tests — exemples concrets' },
    { slug: 'ressources', title: 'Ressources' },
  ],
  'git-collaboration': [
    { slug: 'commits-bases', title: 'Commits en pratique' },
    { slug: 'branches-fusions', title: 'Branches et fusions' },
    { slug: 'conflits', title: 'Résolution de conflits' },
    { slug: 'workflow', title: 'Workflow d’équipe et revues' },
    { slug: 'ressources', title: 'Ressources' },
  ],
  'automates-regex': [
    { slug: 'regex', title: 'Expressions régulières' },
    { slug: 'afn-afd', title: 'AFN et AFD' },
  ],
  'algo-avances': [
    { slug: 'dynamique', title: 'Programmation dynamique' },
    { slug: 'greedy', title: 'Algorithmes gloutons' },
    { slug: 'dijkstra', title: 'Plus courts chemins (Dijkstra)' },
    { slug: 'graphes-avances', title: 'Graphes avancés' },
  ],
  'systemes-exploitation': [
    { slug: 'ordonnancement', title: 'Ordonnancement' },
    { slug: 'memoire-virtuelle', title: 'Mémoire virtuelle' },
    { slug: 'fs', title: 'Systèmes de fichiers' },
    { slug: 'ipc', title: 'IPC & synchronisation' },
  ],
  'securite-appliquee': [
    { slug: 'principes', title: 'Principes et modèle de menace' },
    { slug: 'crypto', title: 'Cryptographie de base' },
    { slug: 'auth-web', title: 'Authentification & sécurité Web' },
  ],
  'compilation-wasm': [
    { slug: 'lexing', title: 'Lexing' },
    { slug: 'parsing', title: 'Parsing' },
    { slug: 'ast', title: 'AST' },
    { slug: 'codegen', title: 'Génération de code' },
    { slug: 'wasm', title: 'WebAssembly' },
    { slug: 'limitations', title: 'Limitations' },
  ],
}

const slidesSet = new Set([
  'intro-informatique','algo-pensee-computationnelle','maths-discretes','archi-systemes','prog-python','bases-sql','reseaux-web','systemes-exploitation-l2','paradigmes-patterns','automates-regex','algo-avances','systemes-exploitation','securite-appliquee','compilation-wasm','projet-synthese','unix-shell','git-collaboration','web-frontend','backend-pratique','probabilites-stats','systemes-distribues','devops-cloud','data-science-ml'
])

export const catalog: CatalogItem[] = modules.map((m:any) => ({
  id: m.id,
  title: m.title,
  level: m.level,
  sections: sectionsMap[m.id],
  hasSlides: slidesSet.has(m.id),
}))

export type SearchEntry = { type: 'module'|'section'|'slides'; title: string; moduleId: string; href: string }

export function buildSearchEntries(): SearchEntry[] {
  const entries: SearchEntry[] = []
  for (const m of catalog) {
    entries.push({ type: 'module', title: m.title, moduleId: m.id, href: `/modules/${m.id}` })
    if (m.hasSlides) entries.push({ type: 'slides', title: `${m.title} — Slides`, moduleId: m.id, href: `/modules/${m.id}/slides` })
    for (const s of m.sections || []) {
      entries.push({ type: 'section', title: `${m.title}: ${s.title}`, moduleId: m.id, href: `/modules/${m.id}/${s.slug}` })
    }
  }
  return entries
}
