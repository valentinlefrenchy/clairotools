# Inventaire avant séparation des projets — 30 décembre 2026

## Règle de conservation
Aucun fichier, dépôt, branche, site publié ou donnée Supabase ne doit être supprimé ou écrasé pendant la séparation. Conserver les dépôts sources comme archives jusqu'à validation complète des nouveaux sites.

## État GitHub constaté
- `valentinlefrenchy/clairotools` — branche `main`, commit inventorié : `52fcd30d5519871d5f12f23b5ce54b8bd306c952`.
  - Contient ClairOutils à la racine.
  - Contient ArtEuropa dans `arteuropa/`.
  - Contient ZEDH dans `zedh/`, avec 33 fichiers image WebP numérotés et plusieurs SVG de préparation.
  - Contient `supabase/functions/` et `supabase/migrations/` pour ArtEuropa.
- `valentinlefrenchy/champi-de-demain` — dépôt indépendant, branche `main`.
- `valentinlefrenchy/valentinlefrenchy.github.io` — contient une version ClairOutils distincte, très proche de la racine de `clairotools`; les différences de fichiers et de déploiement doivent être comparées avant choix de la version de référence.
- `valentinlefrenchy/browser-use-stagehand` — dépôt d'outillage privé, hors périmètre des quatre sites.

## Sauvegardes GitHub créées
Branche `sauvegarde-avant-separation-2026-12-30` créée depuis `main` dans :
- `valentinlefrenchy/clairotools`
- `valentinlefrenchy/champi-de-demain`
- `valentinlefrenchy/valentinlefrenchy.github.io`

Ces branches conservent l'état antérieur au tri. Aucune branche `main` n'a été modifiée.

## État Supabase constaté
- Champi de Demain : projet `bydkbesdjrfcrsivmoru`, actif, 13 tables publiques inventoriées, RLS activée sur chacune. Données observées : 18 champignons, 24 sources, 145 relations champignon-source, 21 éléments de preuve régionale, 1 région.
- ArtEuropa : projet `xyiwbxmajeuoinctvrar`, actif, 30 tables publiques inventoriées, RLS activée sur chacune. Données observées : 50 pays, 30 villes, 69 sources, 69 organisations, 7 artistes, 2 expositions, 902 événements, 204 agendas, 2 454 articles de recherche, 5 exécutions de recherche.
- Aucun projet Supabase dédié à ClairOutils ou ZEDH n'a été trouvé dans l'organisation consultée. Ne pas en créer sans besoin fonctionnel établi.

## Architecture cible proposée
1. ClairOutils : dépôt indépendant, sans base Supabase tant qu'aucune fonctionnalité serveur ne le justifie.
2. Champi de Demain : conserver son dépôt et son projet Supabase existants.
3. ArtEuropa : extraire `arteuropa/` et les migrations/fonctions Supabase correspondantes vers un dépôt dédié ; conserver le projet Supabase existant.
4. ZEDH : extraire `zedh/` vers un dépôt dédié. Conserver les fichiers d'œuvres exactement tels quels ; aucun traitement d'image. Aucun Supabase nécessaire pour une galerie statique simple.

## Points bloquants avant migration
- Le connecteur GitHub disponible permet de lire et modifier les fichiers/dépôts existants mais ne fournit pas d'action de création de dépôt dans les outils accessibles ici. Il faudra créer les deux dépôts vides ArtEuropa et ZEDH dans GitHub avant de pousser les copies.
- ZEDH : le catalogue JSON indique 37 œuvres sélectionnées, mais 0 original transféré dans les assets et une correspondance numéro/fichier à vérifier. Les 33 fichiers image actuellement dans `zedh/assets/oeuvres/` ne doivent pas être considérés automatiquement comme les 37 originaux sélectionnés.
- ArtEuropa : le chemin public actuel et les chemins relatifs doivent être révisés lors de l'extraction. Ne pas déplacer ni renommer les fonctions/migrations avant d'avoir vérifié les références de déploiement.
- ClairOutils : comparer les deux versions de la racine et les workflows Pages avant de choisir la source canonique.

## Prochaine séquence sûre
1. Comparer les fichiers et workflows des deux versions ClairOutils.
2. Préparer les copies indépendantes ArtEuropa et ZEDH sans modifier les sources.
3. Créer les dépôts vides ArtEuropa et ZEDH, puis y copier les fichiers avec historique/sauvegarde disponible.
4. Vérifier les chemins, secrets publics, URLs Supabase, politiques RLS, workflows et sites publiés.
5. Basculer les publications seulement après tests et validation des sauvegardes.
