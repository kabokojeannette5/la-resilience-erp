# LA RÉSILIENCE ERP

Squelette technique initial — PWA multi-utilisateurs, API Cloudflare Workers, Cloudflare D1 et stockage local IndexedDB.

## Prérequis
- Node.js 20+
- npm
- Compte Cloudflare
- Dépôt GitHub `la-resilience-erp`

## Structure
- `frontend/` : PWA statique
- `backend/` : API Worker
- `database/` : schéma et migrations D1
- `tests/` : premiers tests de validation

## Installation locale
```bash
npm install
npm run dev
```
L'API Worker est lancée avec Wrangler. Pour servir le frontend en local, ouvrir `frontend/index.html` avec un serveur statique (par exemple `npx wrangler pages dev frontend` selon la configuration choisie).

## Configuration Cloudflare
1. Créer une base D1 nommée `la-resilience-db`.
2. Récupérer son `database_id`.
3. Remplacer `REPLACE_WITH_D1_DATABASE_ID` dans `backend/wrangler.toml`.
4. Définir un secret `SESSION_SECRET` avec `npx wrangler secret put SESSION_SECRET`.
5. Appliquer le schéma : `npm run db:migrate:local`, puis `npm run db:migrate:remote`.
6. Déployer l'API : `npm run deploy`.

## Important — état du squelette
Ce dépôt constitue une fondation de développement, pas encore une application prête pour la production. L'initialisation sécurisée du premier propriétaire, la gestion complète des sessions, les modules commerciaux, les contrôles d'accès détaillés et la synchronisation robuste devront être développés et testés avant utilisation avec de l'argent ou du stock réel.

Ne jamais publier de mots de passe, secrets, jetons ou identifiants de base de données dans Git.
