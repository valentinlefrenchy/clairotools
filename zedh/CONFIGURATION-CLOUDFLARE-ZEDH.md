# Configuration Cloudflare — commandes ZEDH

Implémentation préparée sur la branche `zedh-commandes-securisees`.

## Binding D1 Preview — validé au runtime

- Projet Cloudflare Pages : `zedh-galerie`
- Déploiement Preview : `https://4a1704a2.zedh-galerie.pages.dev`
- Branche : `zedh-commandes-securisees`
- Base : `zedh-orders`
- ID : `f3fdb4f3-10a4-4634-bf09-a5eb051242dd`
- Binding : `ZEDH_ORDERS_DB`

La liaison est déclarée dans `wrangler.toml` sous `[env.preview]` uniquement, sans binding top-level ni `env.production`. Le déploiement Preview a lu le fichier Wrangler et compilé les Functions. La validation runtime de `GET /api/order-status?token=000...000` (64 zéros) a renvoyé `ORDER_NOT_FOUND`, ce qui prouve que le handler a passé le contrôle du binding et a exécuté un SELECT D1.

## Migration D1 — appliquée et vérifiée

Le fichier `migrations/20270102_zedh_orders_d1.sql` a été exécuté dans la console SQL de la seule base `zedh-orders`. Vérification `sqlite_master` : tables `orders` et `payment_events`, index `orders_status_created_idx` et `payment_events_checkout_idx`, plus les auto-index de contraintes, présents.

Ne pas appliquer `migrations/20270102_zedh_orders.sql` (ancienne migration Supabase). Ne pas utiliser la base Supabase d'ArtEuropa.

## Routes

- `POST /api/checkout` : création checkout sandbox et pré-enregistrement D1.
- `GET /api/order-status?token=...` : statut public par jeton secret ; relecture du checkout auprès de SumUp.
- `POST /api/sumup-callback` : callback de retour, déduplication et vérification API serveur.

Le callback de retour n'est pas une notification signée. Ne pas raccorder une Event Destination signée à cette route sans implémenter la vérification cryptographique de `X-SumUp-Webhook-Signature`.

## Tests exécutés

- `GET /api/checkout` : HTTP 200, `mode=sandbox-only`, `production_payments=false`.
- `GET /api/order-status?token=` + 64 zéros : HTTP 200, `ORDER_NOT_FOUND` (requête D1 réussie, aucune commande factice créée).
- Test réel du bouton de panier avec 1 carte A6 à 2,00 € : l'API a répondu « Le paiement test n'est pas configuré. » Aucun checkout SumUp n'a été créé et aucune donnée de carte n'a été saisie.
- Diagnostic : le secret `SUMUP_SANDBOX_API_KEY` n'est pas présent dans l'environnement Preview. Le handler retourne cette erreur avant de traiter le panier. Aucun secret Production n'a été lu, copié ou modifié.

## Prochaine action requise — secret sandbox Preview

Ajouter dans Cloudflare Pages > `zedh-galerie` > Preview > Variables et secrets un secret nommé exactement `SUMUP_SANDBOX_API_KEY`, contenant la clé API sandbox du marchand ZEDH. Ne jamais utiliser `SUMUP_API_KEY` (live) et ne jamais mettre la valeur dans Git ou dans le chat. Après ajout, relancer un déploiement Preview puis le test A6 2 €.

## Garde-fous

Aucun binding, secret, déploiement ni paramètre Production n'a été modifié dans cette opération. Ne pas activer les paiements live avant revue complète de la sécurité, de l'idempotence concurrente, des frais de livraison et du fulfilment.
