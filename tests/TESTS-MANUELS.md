# Vérifications avant utilisation

- [ ] Le Worker répond sur `/api/health`.
- [ ] La connexion refuse un mauvais mot de passe.
- [ ] Un utilisateur authentifié peut enregistrer une vente.
- [ ] Une vente porte le bon identifiant de caissier.
- [ ] Une vente hors connexion reste dans IndexedDB.
- [ ] La synchronisation ne crée pas de doublon après une réponse réseau perdue.
- [ ] Un utilisateur désactivé ne peut plus se connecter.
- [ ] Les secrets ne sont pas enregistrés dans Git.
