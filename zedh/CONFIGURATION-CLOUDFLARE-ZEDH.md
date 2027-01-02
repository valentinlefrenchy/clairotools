# Configuration Cloudflare — commandes ZEDH

Implémentation préparée sur la branche `zedh-commandes-securisees`.

## Base D1 dédiée

- Projet Cloudflare Pages : `zedh-galerie`
- Base : `zedh-orders`
- ID : `f3fdb4f3-10a4-4634-bf09-a5eb051242dd`
- Binding attendu dans le code : `ZEDH_ORDERS_DB`

La liaison est déclarée dans `wrangler.toml` sous `[env.preview]` uniquement. Elle n'est pas déclarée au niveau top-level ni sous `env.production`, afin de ne pas configurer ce binding en Production. Le fichier Wrangler doit être pris en compte par le déploiement Pages Preview issu de cette branche pour que le binding existe réellement à l'exécution.

Ne pas utiliser la base Supabase d'ArtEuropa.

## Migration

Appliquer uniquement `migrations/20270102_zedh_orders_d1.sql` à la base D1 ci-dessus, après confirmation du binding Preview. Ne pas appliquer `migrations/20270102_zedh_orders.sql` (ancienne migration Supabase).

## Secrets sandbox

- `SUMUP_SANDBOX_API_KEY` : secret de la clé API sandbox du marchand ZEDH.
- Marchand sandbox actuellement attendu dans le code : `MPDC3V28`.

Aucune clé de production ne doit être utilisée dans Preview. Ne jamais afficher ou copier une clé secrète dans Git.

## Routes

- `POST /api/checkout` : création checkout sandbox et pré-enregistrement D1.
- `GET /api/order-status?token=...` : statut de commande par jeton secret ; relecture du checkout auprès de SumUp.
- `POST /api/sumup-callback` : callback de retour, déduplication et vérification API serveur.

Le callback de retour n'est pas une notification signée. Ne pas raccorder une Event Destination signée à cette route sans implémenter la vérification cryptographique de `X-SumUp-Webhook-Signature`.

## Validation restant à faire

1. Déployer la branche en Preview Pages et vérifier dans l'environnement déployé que `env.ZEDH_ORDERS_DB` est réellement présent (la seule présence du fichier Wrangler ne suffit pas).
2. Appliquer la migration D1 à la base `zedh-orders`.
3. Vérifier les routes GET et POST, puis exécuter des scénarios sandbox : paiement réussi, échec/expiration, incohérence de montant/devise/marchand/référence, callback rejoué et nouvelle tentative après incident temporaire.
4. Ne pas activer les paiements live avant revue complète de la sécurité, de l'idempotence concurrente, des frais de livraison et du fulfilment.

## Historique du blocage UI

Le bouton « Ajouter » dans Pages > Preview > Paramètres > Liaisons était inerte malgré plusieurs essais. Aucun binding Production, secret, déploiement ou SQL n'a été modifié lors de ces essais.

La configuration Wrangler Preview-only a depuis été ajoutée à cette branche. Elle doit maintenant être validée sur un déploiement Preview effectif avant d'appliquer la migration ou de lancer des paiements de test.
