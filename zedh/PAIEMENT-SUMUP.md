# Intégration SumUp — boutique ZEDH

## État
Préparation technique uniquement. Aucun paiement n'est activé et aucune commande payante ne doit être acceptée à ce stade.

## Architecture cible
- Le navigateur envoie au serveur uniquement les références des œuvres, le format et les quantités.
- La fonction Cloudflare Pages valide les références et recalcule le total à partir du catalogue tarifaire côté serveur.
- La fonction crée le checkout SumUp avec la clé API conservée dans un secret Cloudflare (jamais dans HTML, JavaScript client, Git ou journaux).
- Le client est redirigé vers le parcours de paiement SumUp.
- Le serveur vérifie ensuite l'état du checkout/transaction auprès de SumUp avant de marquer une commande comme payée. Le retour navigateur seul ne constitue jamais une preuve de paiement.

## Tarifs validés à intégrer côté serveur
| Référence | Prix unitaire |
| --- | ---: |
| Carte postale A6 | 2 EUR |
| Affiche A4 | 10 EUR |
| Affiche A3 | 16 EUR |

Offres groupées :
- 3 cartes postales A6 : 5 EUR
- 2 affiches A4 : 17 EUR
- 2 affiches A3 : 29 EUR

Les règles de cumul entre lots et unités supplémentaires devront être définies avant la mise en vente.

## Variables Cloudflare à prévoir
À configurer comme secrets/variables côté serveur, jamais dans le dépôt :
- `SUMUP_API_KEY` — secret
- `SUMUP_MERCHANT_CODE` — identifiant marchand
- `SUMUP_ENV` — sandbox puis production, après validation
- `PUBLIC_SITE_URL` — origine autorisée pour les retours

Aucune valeur réelle n'est enregistrée dans ce dépôt.

## Étapes restant à réaliser
1. Obtenir les spécifications complètes de création, traitement et consultation du checkout (le ZIP fourni contient la page d'index des endpoints, pas les schémas détaillés de chaque opération).
2. Définir les règles de panier, les lots, les quantités, les frais et zones d'expédition.
3. Ajouter un stockage de commandes côté serveur avec identifiants non devinables et états contrôlés.
4. Implémenter les fonctions de création et de vérification du checkout à partir du schéma SumUp officiel.
5. Configurer les secrets Cloudflare via l'interface sécurisée.
6. Tester refus, annulation, paiement réussi, montant altéré, doublon et rejeu en sandbox.
7. N'activer la production qu'après validation des tests, de l'impression, de l'expédition et des pages légales.

## Garde-fou actuel
`functions/api/checkout.js` renvoie volontairement `503 PAYMENTS_NOT_CONFIGURED` aux demandes de paiement. Il ne crée aucun checkout et ne contacte pas SumUp. La route GET permet uniquement de constater que le service est désactivé.

## Distinction importante — Cloud API des terminaux
La documentation `cloud-api.zip` concerne les paiements en personne sur un lecteur SumUp appairé (par exemple Solo), et non le checkout d'une boutique web.

Elle décrit notamment :
- l'appairage du lecteur et la récupération de son identifiant ;
- la création d'un paiement sur lecteur via `POST /v0.1/merchants/{merchant_code}/readers/{reader_id}/checkout` ;
- un montant `total_amount` avec devise et valeur ;
- un `return_url` HTTPS pour recevoir l'événement `solo.transaction.updated` ;
- l'utilisation de `client_transaction_id` pour rapprocher le résultat du paiement ;
- la terminaison d'un paiement en cours et la lecture de l'état du lecteur.

La réponse 201 indique que le lecteur a accepté la demande de checkout, pas que le paiement est réussi. La commande ne doit être marquée payée qu'après réception et validation du résultat `successful`. La documentation indique également que le lecteur doit être en ligne et que le démarrage du paiement doit intervenir dans la fenêtre prévue par SumUp.

**Décision pour ZEDH :** ne pas utiliser cette Cloud API pour le paiement en ligne du site. Elle sera pertinente uniquement si une vente en personne avec un terminal SumUp est ajoutée ultérieurement. Pour la boutique web, poursuivre avec les endpoints de Checkouts en ligne de la documentation `api.zip` (création, traitement et consultation du checkout).


## Spécification vérifiée — Hosted Checkout en ligne (01/01/2027)

Documentation officielle consultée :
- Création : https://developer.sumup.com/api/checkouts/create/
- Parcours Hosted Checkout : https://developer.sumup.com/online-payments/checkouts/hosted-checkout/
- Ressource Checkout : https://developer.sumup.com/api/schemas/Checkout/

La voie retenue pour une première version est Hosted Checkout : le serveur appelle `POST https://api.sumup.com/v0.1/checkouts` avec `Authorization: Bearer <SUMUP_API_KEY>` et un corps JSON contenant au minimum :
- `checkout_reference` : référence unique générée côté serveur (64 caractères maximum) ;
- `amount` : montant en euros, recalculé côté serveur ;
- `currency: "EUR"` ;
- `merchant_code` : identifiant marchand ;
- `hosted_checkout: { "enabled": true }` ;
- `redirect_url` : URL HTTPS de retour du site.

La réponse fournit notamment `id`, `status` et `hosted_checkout_url`. Le site redirige le client vers cette URL. Une création de checkout ne débite pas le client : le paiement doit ensuite être vérifié auprès de SumUp (checkout/transaction), et jamais sur la seule base du retour navigateur. Une session Hosted Checkout est annoncée valable 30 minutes.

## État des prérequis Cloudflare

- `SUMUP_API_KEY` : présence du secret confirmée dans l'environnement Production de `zedh-galerie`, valeur non consultée.
- `SUMUP_MERCHANT_CODE` : non confirmé/configuré à ce stade.
- `SUMUP_ENV` : non confirmé/configuré. Les tests doivent utiliser un compte et une clé sandbox, jamais la clé de production.
- `PUBLIC_SITE_URL` : à confirmer avant d'autoriser les URL de retour.

**Blocage actuel :** la présence d'une clé API ne permet pas à elle seule de lancer un test sûr. Il faut confirmer que la clé est une clé sandbox et configurer le merchant code sandbox. Tant que ces éléments ne sont pas confirmés, le endpoint reste fermé et aucun checkout n'est créé.

## Règles panier non encore figées

Les tarifs unitaires et lots sont connus, mais le calcul de paniers mixtes (lots multiples, reliquats et unités supplémentaires) n'est pas encore spécifié. Aucun total côté client ne doit être accepté comme source de vérité. Les frais et zones d'expédition ne sont pas définis ; aucun paiement réel ne peut donc être ouvert.


## Première implémentation sandbox (branche de préparation)

Le endpoint `functions/api/checkout.js` crée désormais un Hosted Checkout avec le seul secret `SUMUP_SANDBOX_API_KEY`. Il ne lit jamais `SUMUP_API_KEY` et le mode GET annonce `sandbox-only` / `production_payments: false`.

Le code marchand sandbox affiché dans le tableau de bord Zedh est `MPDC3V28`. Il est utilisé comme identifiant du marchand sandbox dans cette version. Le panier transmis au serveur est limité aux formats A6, A4 et A3 ; les quantités et prix sont recalculés côté serveur à partir des prix et lots validés. Les frais de livraison sont exclus, donc cette route sert uniquement à des essais techniques sans commande réelle.

Le serveur renvoie l'URL Hosted Checkout uniquement si SumUp répond correctement et si l'URL renvoyée utilise HTTPS sur `checkout.sumup.com`. Les erreurs brutes de SumUp et les secrets ne sont pas transmis au navigateur.

**Limites avant essai réel du sandbox :**
- Le endpoint est commité sur la branche de préparation ; il faut encore vérifier le déploiement Cloudflare de cette branche.
- Il n'y a pas encore d'interface panier connectée à cette API.
- Il n'y a pas encore de stockage de commande ni de vérification serveur du paiement final ; aucun article ne doit être expédié et aucune commande ne doit être marquée payée.
- Les deux secrets sont actuellement présents dans l'environnement Cloudflare Production. Le code n'utilise que `SUMUP_SANDBOX_API_KEY`, mais il faudra idéalement déplacer la clé sandbox dans un environnement de préproduction dédié si celui-ci est configuré, et garder la clé live séparée.
- Ne pas utiliser `SUMUP_API_KEY` pour ce test. Ne pas activer les paiements live.

Références officielles :
- https://developer.sumup.com/online-payments/checkouts/hosted-checkout/
- https://developer.sumup.com/api/checkouts/create/
- https://developer.sumup.com/online-payments/testing/
