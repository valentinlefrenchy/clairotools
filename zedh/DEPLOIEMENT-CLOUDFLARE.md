# Préparation Cloudflare Pages — ZEDH

## Décision déjà validée
- Hébergeur cible : Cloudflare Pages.
- Dépôt source conservé : valentinlefrenchy/clairotools.
- GitHub Pages ne doit pas être coupé pendant la migration.
- Déploiement isolé sur la branche zedh-prepublication-cloudflare.
- Aucun domaine personnalisé n'est configuré ou présumé.

## Configuration du projet Cloudflare Pages
- Nom de projet conseillé : zedh-galerie
- Dépôt : valentinlefrenchy/clairotools
- Branche de production : zedh-prepublication-cloudflare (branche de préparation, pas encore validée pour la production)
- Répertoire racine du projet : zedh
- Commande de build : aucune (site HTML/CSS/JS statique)
- Répertoire de sortie : .
- Fonctionnalités serveur : aucune requise pour la galerie actuelle.

## Contrôles avant bascule
1. Créer le projet Pages depuis le tableau de bord Cloudflare et connecter le dépôt GitHub.
2. Vérifier le domaine de prévisualisation *.pages.dev et tester mobile, navigation, images, liens et en-têtes.
3. Compléter les mentions légales et confirmer les coordonnées réelles de l'hébergeur.
4. Ne basculer aucun domaine et ne désactiver aucune publication GitHub Pages avant validation.
5. Après validation, définir le domaine personnalisé et mettre à jour canonical, Open Graph, sitemap et mentions d'hébergement.

## Blocages actuels
- Les 37 fichiers originaux sélectionnés ne sont pas encore présents dans le dépôt.
- La correspondance exacte entre les 37 numéros de la planche et les fichiers source n'est pas validée.
- Les mentions d'éditeur (adresse professionnelle, téléphone, statut/SIREN le cas échéant) sont incomplètes.
- Les coordonnées légales exactes de l'hébergement cible doivent être confirmées après création du projet.
- Pas de boutique, panier, commande, paiement ni publicité sur la galerie actuelle.
- Aucun domaine personnalisé ZEDH n'est confirmé.

## Politique de publication
Cette branche est une prépublication technique. Ne pas la présenter comme une boutique ouverte ou une conformité juridique finalisée tant que les blocages ci-dessus ne sont pas levés.
