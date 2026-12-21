# LA RÉSILIENCE ERP — V1.0

Base de reconstruction du système ERP/PWA.

## Fonctionnalités préparées
- PWA installable (manifest + service worker).
- Authentification individuelle via API Worker.
- Espace commercial partagé entre utilisateurs autorisés.
- Caisse principale et attribution de chaque opération au caissier.
- Enregistrement local des ventes hors connexion, avec file de synchronisation.
- Base Cloudflare D1 et journal des opérations.

## Structure
- `frontend/` : interface PWA.
- `backend/` : Cloudflare Worker API.
- `database/` : schéma D1.
- `tests/` : notes de vérification.

## Déploiement
1. Créer une base D1 Cloudflare.
2. Exécuter `database/schema.sql` dans cette base.
3. Dans `backend/wrangler.toml`, remplacer `database_id` par l'identifiant réel de la base.
4. Déployer le Worker depuis le dossier `backend/` avec Wrangler.
5. Publier le contenu de `frontend/` sur un hébergement HTTPS (par exemple Cloudflare Pages).
6. Modifier `frontend/app.js` : `API_BASE` doit pointer vers l'URL réelle du Worker.

## Première utilisation
Le système ne crée volontairement aucun compte administrateur avec un mot de passe par défaut.
La création du premier compte propriétaire doit être réalisée par une procédure d'initialisation sécurisée côté serveur avant mise en service. Ne mettez jamais un mot de passe dans GitHub.

## Important
Cette archive est une fondation technique V1.0, pas encore un ERP prêt pour la production. Avant d'utiliser de l'argent ou des stocks réels, il faut compléter et tester la création du premier propriétaire, les rôles/permissions, les achats, dépenses, inventaires, clôtures de caisse, sauvegardes et les règles de synchronisation.
