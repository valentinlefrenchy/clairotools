# Audit du catalogue OpenAgenda — 31 décembre 2026

## Périmètre et précautions

Audit du catalogue OpenAgenda du projet ArtEuropa. Les opérations de publication ont été limitées à des fiches individuellement vérifiées et autorisées par le responsable du projet. Aucune publication en masse n'a été effectuée. La source master OpenAgenda reste désactivée.

## État initial observé

- 902 événements étaient au statut `pending`.
- Les 902 événements provenaient d'OpenAgenda.
- 88 agendas OpenAgenda étaient au statut `approved`; 118 restaient au statut `discovered`.
- Les 902 identifiants externes étaient présents et uniques.
- Aucun événement en attente n'avait de source_id, d'URL source, de licence événementielle, de date de début ou de source manquants.
- Aucune date de début n'était antérieure de plus de deux ans ni située à plus de trois ans dans le futur ; aucune plage de dates inversée n'avait été détectée.
- 890 événements étaient classés `cultural` et 12 `exhibition`.
- La source principale « OpenAgenda – catalogue à étudier » était désactivée (`active=false`) et n'avait jamais été contrôlée (`last_checked_at=NULL`).

## État après modération ciblée

Au dernier contrôle du 31 décembre 2026 :

- 4 événements OpenAgenda sont publiés.
- 898 événements restent en attente.
- Les 4 publications sont journalisées dans `moderation_actions`.
- Répartition des 902 fiches par agenda : 900 issues de « Seeticket » et 2 de « Saison 2027 - 2028 ».
- La source master reste inactive ; aucune activation de source ni import supplémentaire n'a été lancé.

### Fiche ajoutée lors de cette passe

- **NELSON AIRES – Materia prima**, Le Village d'Artistes, Bellevigne-en-Layon.
- Dates : 29 janvier au 11 avril 2027.
- Exposition de pratique picturale et sculpturale.
- Source OpenAgenda, licence ouverte Etalab 2.0, crédit/producteur et adresse présents.
- Vérification croisée avec le programme 2027 du Village d'Artistes et une fiche de l'office de tourisme : l'exposition et ses dates sont confirmées.
- La publication a été journalisée avec une justification éditoriale.

## Résultat du tri éditorial

Une recherche lexicale stricte sur les 898 fiches en attente a renvoyé 13 résultats, mais ce filtre n'est pas une validation éditoriale :

- plusieurs résultats sont des spectacles d'humour ou des concerts dont le texte contient des termes ambigus comme « galerie » ou « arts visuels » ;
- deux résultats Angoulême sont des produits de billetterie « Pass 1 jour » et « Pass 2 jours », pas des fiches éditoriales complètes du festival ;
- l'exposition Belmondo avait déjà commencé avant la date du contrôle et n'a donc pas été publiée ;
- la fiche Nelson Aires a été retenue après vérification indépendante.

Le festival Angoulême · Bande Dessinée 2027 est bien confirmé par son site officiel et par des sources culturelles institutionnelles ; les entrées Seeticket de type pass restent en attente, car il vaut mieux créer ou importer une fiche événement/festival complète plutôt que publier un produit de billetterie comme s'il s'agissait d'une exposition.

## Fonctionnalités de modération

- La fonction Edge `openagenda-moderate` est active en version 2 avec vérification JWT.
- Elle vérifie le rôle administrateur côté serveur et journalise les décisions.
- Le panneau de modération individuelle est intégré dans `arteuropa/admin/index.html`.
- Le déploiement GitHub Pages associé au commit de correction du panneau a terminé avec succès ; les contrôles de syntaxe JavaScript et de liens internes ont réussi.
- Les mises à jour directes de la table `events` depuis le navigateur restent interdites par la RLS. La clé `service_role` ne doit jamais être exposée côté client.

## Interprétation et décisions

La présence de métadonnées et d'identifiants complets ne constitue pas une validation éditoriale. La catégorie `cultural` est très large et la source Seeticket est généraliste. Les termes de recherche seuls génèrent des faux positifs ; les fiches doivent être vérifiées individuellement, en privilégiant expositions, galeries, musées, photographie, sculpture, peinture, design, arts visuels et bande dessinée.

Les événements humoristiques, concerts et produits de billetterie ne doivent pas être publiés automatiquement. Les fiches moins détaillées peuvent être retenues si leur nature artistique, leur lieu, leurs dates, leur source et leurs droits sont établis.

## Contrôles restant à effectuer

1. Tester le panneau et la fonction de modération dans une vraie session administrateur.
2. Contrôler l'affichage public des quatre fiches publiées, notamment lieux, villes, dates et crédits.
3. Continuer le tri manuel des événements restants par agenda et discipline artistique.
4. Vérifier les licences et crédits d'image individuellement avant toute publication.
5. Garder la source master inactive tant que le périmètre et la qualité de son flux ne sont pas validés.
6. Ne pas publier les 898 fiches en bloc.

## Conclusion

Le catalogue n'est pas prêt à être publié en bloc. Le panneau de modération est déployé, quatre fiches ont été publiées de manière ciblée et tracée, et 898 restent en attente d'une sélection éditoriale.
