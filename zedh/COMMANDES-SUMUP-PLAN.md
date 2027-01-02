# ZEDH — sécurisation des commandes SumUp

## Point de départ vérifié
- Hosted Checkout sandbox créé avec un panier A6 à 2,00 €.
- SumUp a affiché « Payment successful » pour le test.
- Retour navigateur vers `boutique.html?paiement=retour-test`.
- Cela valide la création et le paiement sandbox, pas l'enregistrement d'une commande.
- Les paiements réels restent désactivés.

## Les quatre étapes préparées

### 1. Vérification serveur du paiement
- À la création : créer une commande serveur en état `pending`, avec une référence unique imprévisible.
- Lier cette référence au `checkout_id` SumUp après création.
- Au retour client et à chaque notification : relire `GET /v0.1/checkouts/{checkout_id}` avec la clé serveur.
- Comparer strictement `id`, `checkout_reference`, `merchant_code`, `currency` et `amount` à la commande stockée.
- Seul `status = PAID` avec toutes les comparaisons exactes permet de passer à payée.
- Le retour navigateur ne transmet jamais une preuve de paiement.

Référence : https://developer.sumup.com/api/checkouts/get/

### 2. Stockage des commandes
- Schéma préparé dans `migrations/20270102_zedh_orders.sql`.
- Deux tables : `zedh_orders` et `zedh_payment_events`.
- Stockage des articles, du total en centimes, de la référence checkout, de l'identifiant SumUp, de l'état et des horodatages.
- RLS activée sans policy publique : lecture/écriture réservées au backend.
- Cette migration est un fichier préparatoire uniquement. Elle n'a PAS été appliquée : ne pas réutiliser une base ArtEuropa partagée sans décision explicite. Il faut une base Supabase dédiée ZEDH ou une base Cloudflare D1 dédiée et ses secrets serveur.

### 3. Idempotence et sécurité
- Unicité de `checkout_reference`, `sumup_checkout_id` et `provider_event_id`.
- Une notification déjà reçue ne doit pas produire une seconde commande ni un second effet.
- Le traitement d'événement doit être transactionnel : enregistrer l'événement, relire le checkout chez SumUp, comparer les montants et mettre à jour l'ordre de façon atomique.
- États non payés : `pending`, `failed`, `expired`, `cancelled`. En cas de divergence ou de statut inconnu : `review`, jamais payé.
- Les erreurs ne doivent jamais exposer les clés, les données brutes sensibles ou les détails d'authentification.
- Utiliser les notifications SumUp signées si le produit Events est configuré ; dans tous les cas, récupérer le checkout côté serveur avant toute mise à jour.

Référence : https://developer.sumup.com/resources/events/

### 4. Confirmation et suivi client
- La page de retour reçoit uniquement un identifiant public de commande non devinable.
- Elle appelle un endpoint serveur qui relit l'état de la commande ; elle n'affiche « paiement confirmé » qu'après vérification serveur.
- Réponse client minimale : numéro de commande, statut, montant, date et prochaine étape.
- Prévoir les états « paiement en vérification », « payé », « refusé/échoué » et « expiré/annulé ».
- L'e-mail de confirmation sera envoyé uniquement après passage fiable à `paid`.
- Aucun suivi d'expédition ne sera inventé : il sera ajouté après choix de l'imprimeur, des frais et zones de livraison.

## Configuration nécessaire avant activation
- Choisir une base de données dédiée ZEDH (ne pas mélanger avec ArtEuropa).
- Définir les secrets serveur : `SUMUP_SANDBOX_API_KEY`, `SUMUP_SANDBOX_MERCHANT_CODE`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (ou équivalent D1).
- Configurer le webhook/Events SumUp avec une URL HTTPS publique et vérifier la signature selon la documentation en vigueur.
- Décider des données client à collecter et des modalités de livraison avant toute vente réelle.
- Ne jamais placer de secret dans le HTML, le JavaScript navigateur ou Git.

## Tests obligatoires en sandbox
1. Paiement réussi : état passe une seule fois à paid.
2. Refus : reste failed, aucun e-mail de confirmation.
3. Abandon/expiration : état expiré ou en attente, jamais payé.
4. Retour navigateur forgé : aucun changement sans lecture SumUp.
5. Montant/devise/référence/merchant divergents : état review, pas de fulfillment.
6. Webhook rejoué : aucune duplication.
7. Notification reçue avant le retour navigateur : commande correctement mise à jour.
8. Retour navigateur avant notification : endpoint de statut interroge SumUp et se met à jour.
9. Timeout/erreur 5xx lors de création : réconciliation par checkout_reference avant toute nouvelle tentative.

## Déploiement
Cette branche de préparation n'est pas la branche de production Cloudflare. Le code de vente reste en mode sandbox et aucune migration n'a été appliquée. Après choix de la base dédiée et ajout sécurisé des secrets, implémenter les handlers, tests, puis publier une preview pour QA. Aucun basculement live avant validation complète et validation manuelle de l'impression/livraison.
