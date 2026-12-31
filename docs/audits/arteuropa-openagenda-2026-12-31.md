# Audit du catalogue OpenAgenda — 31 décembre 2026

## Périmètre et précautions

Audit en lecture seule du projet Supabase ArtEuropa `xyiwbxmajeuoinctvrar`.
Aucune fiche, source, validation ou donnée de production n'a été modifiée.
Aucune publication en masse n'a été effectuée.

## Résultats observés

- 902 événements sont au statut `pending`.
- Les 902 événements proviennent d'OpenAgenda.
- 88 agendas OpenAgenda sont au statut `approved`; 118 restent au statut `discovered`.
- 902 identifiants externes sont présents et uniques dans les événements en attente.
- Aucun événement en attente n'a de source_id manquant, d'URL source manquante, de licence événementielle manquante, de date de début manquante ou de source orpheline.
- Aucune date de début n'est antérieure de plus de deux ans ni située à plus de trois ans dans le futur ; aucune plage de dates inversée n'a été détectée.
- 890 événements sont classés `cultural` et 12 `exhibition`.
- La source principale « OpenAgenda – catalogue à étudier » est désactivée (`active=false`) et n'a jamais été contrôlée (`last_checked_at=NULL`). Elle porte une référence documentaire à la licence OpenAgenda, tandis que les événements conservent individuellement leur licence et leur URL de licence.

## Interprétation

La présence de métadonnées et d'identifiants complets ne constitue pas une validation éditoriale. Le statut de source désactivée et l'absence de contrôle initial sont des raisons suffisantes pour ne pas rendre ces événements publics automatiquement.

La catégorie `cultural` est très large : elle peut contenir des concerts, spectacles et autres événements qui ne relèvent pas nécessairement du périmètre artistique prioritaire d'ArtEuropa. Les 890 fiches de cette catégorie doivent être triées avant publication. Les 12 événements `exhibition` doivent également faire l'objet d'une vérification de contenu, de lieu, de dates, de source et de droits.

## Contrôles recommandés avant publication

1. Vérifier les conditions et le périmètre de réutilisation de la source OpenAgenda et documenter la date de contrôle.
2. Examiner un échantillon représentatif par agenda, territoire et type d'événement.
3. Exclure les événements hors périmètre ArtEuropa, les annulations et les fiches trop incomplètes.
4. Vérifier les dates, lieux, liens canoniques, crédits d'image et licences sur les fiches individuelles.
5. N'activer la source et ne publier que des lots explicitement validés par un administrateur, après vérification des règles de modération.
6. Conserver une trace des décisions d'approbation et de rejet.

## Limite fonctionnelle relevée

L'interface d'administration actuelle permet de découvrir, approuver ou rejeter des agendas, puis d'importer les événements en attente. Elle ne propose pas encore d'écran dédié à la modération individuelle des événements importés. La politique RLS actuelle n'accorde pas de droit direct UPDATE sur `events` aux utilisateurs connectés ; une future fonction de modération devra donc vérifier côté serveur l'identité et le rôle administrateur, valider strictement les identifiants et les statuts, et journaliser les décisions. Ne pas contourner la RLS depuis le navigateur.

## Conclusion

Le catalogue contient un volume exploitable pour une future sélection, mais il n'est pas prêt à être publié en bloc. L'état reste inchangé après cet audit.
