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
