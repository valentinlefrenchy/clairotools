# Paiement SumUp — boutique ZEDH

## État
Préparation technique uniquement. Aucun paiement n'est accepté.
`POST /api/checkout` est fermé par défaut et ne crée aucune transaction.

## Architecture cible
1. Le navigateur envoie des références de produits et quantités.
2. La fonction Cloudflare Pages valide les références et recalcule les prix côté serveur.
3. La fonction crée un checkout SumUp avec la clé API conservée dans les secrets Cloudflare.
4. Le client est redirigé vers le parcours hébergé par SumUp.
5. Le serveur vérifie le statut auprès de SumUp avant de marquer une commande comme payée.

## Tarifs validés
- Carte postale A6 : 2 € ; offre de 3 : 5 €.
- Affiche A4 : 10 € ; offre de 2 : 17 €.
- Affiche A3 : 16 € ; offre de 2 : 29 €.

Les frais de livraison ne sont pas définis. Ils ne doivent pas être inventés.
La commande restera indisponible tant que livraison, impression, remboursements
et mentions de vente à distance ne sont pas validés.

## Secrets Cloudflare — sandbox uniquement
- `SUMUP_API_KEY` : clé API sandbox, secret.
- `SUMUP_MERCHANT_CODE` : code marchand sandbox.
- `SUMUP_ENVIRONMENT=sandbox`.
- `SUMUP_CHECKOUT_ENABLED=false` par défaut.
- `SITE_ORIGIN` : origine exacte autorisée du site.

Ne jamais commiter une clé API, la mettre dans du JavaScript navigateur, ni la
transmettre dans une conversation.

## Tests avant ouverture
- Sans configuration : réponse 503.
- Origine étrangère : réponse 403.
- Secret absent : réponse 503.
- Checkout sandbox accepté, refusé et annulé.
- Vérification serveur du statut final auprès de SumUp.
- Un retour navigateur ne suffit jamais à confirmer une commande.

## Limites actuelles
Pas de panier, stockage de commandes, webhook validé ni checkout SumUp actif.
Les schémas détaillés des endpoints et les conditions commerciales doivent être
vérifiés avant d'implémenter le traitement réel.
