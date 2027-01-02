# Configuration Cloudflare — commandes ZEDH

Cette implémentation est préparée sur la branche `zedh-commandes-securisees`, non publiée.

## Base dédiée
Créer une base Cloudflare D1 distincte nommée `zedh-orders`, puis lier le binding `ZEDH_ORDERS_DB` au projet Pages `zedh-galerie` en environnement Preview. Ne pas utiliser la base Supabase d'ArtEuropa.

Appliquer `migrations/20270102_zedh_orders_d1.sql` avec Wrangler sur cette base D1 uniquement.

## Secrets / variables Preview
- `SUMUP_SANDBOX_API_KEY` : clé API du marchand sandbox Zedh.
- `SUMUP_SANDBOX_MERCHANT_CODE` : `MPDC3V28` (valeur codée en dur dans le vérificateur de cette première version, à externaliser avant production).
Aucune clé de production ne doit être configurée dans Preview.

## Routes ajoutées
- `POST /api/checkout` : création checkout et commande pending.
- `GET /api/order-status?token=...` : statut public à jeton secret non devinable ; relit le checkout chez SumUp tant que la commande n'est pas payée.
- `POST /api/sumup-callback` : callback SumUp, déduplication d'événement puis vérification API serveur.

## Important : callback vs webhook signé
Le callback `return_url` de checkout n'est pas un webhook signé. La vérification cryptographique est requise si l'on configure les Event Destinations SumUp. Cette version utilise le callback de checkout comme signal non fiable et relit toujours le checkout côté serveur. Ne pas connecter une Event Destination signée à cette route sans ajouter la validation de `X-SumUp-Webhook-Signature` avec le SDK SumUp.

## Non encore terminé
- Le panier client doit conserver le jeton de commande et afficher la page de statut.
- Le checkout endpoint doit être remplacé par la version D1 de cette branche.
- Ajouter tests automatisés pour paid/failed/expired, mismatch, retry, webhook doublé.
- Configurer le binding D1 sur Preview et exécuter les tests.
- Emails, adresse de livraison, taxes/expédition, imprimeur et fulfilment non implémentés.
- Aucune mise en production live.
