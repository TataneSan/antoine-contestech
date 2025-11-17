# Déploiement Vercel

1. Créer un projet Vercel et connecter le repo Git.
2. Build command: `npm run build`; Output: `.next` (par défaut Next.js).
3. Variables: aucune requise pour la démo; CDN Pyodide/sql.js utilisés côté client.
4. Vérifier les headers de sécurité via `next.config.mjs`.
5. Optionnel: activer Analytics/Speed Insights.

Checklist rapide
- Page d'accueil liste les modules L1→L3.
- Pages modules/sections s'affichent.
- Playgrounds Python/SQL/WASM exécutent localement dans le navigateur.

