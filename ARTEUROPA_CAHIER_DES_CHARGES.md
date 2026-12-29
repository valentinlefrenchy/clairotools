# ArtEuropa — Cahier des charges produit et technique
Version 1.0 — 23 décembre 2026
Projet du réseau ClairOutils

## 1. Vision et principes

ArtEuropa est une plateforme européenne gratuite de découverte de la vie artistique et culturelle. Elle réunit dans un même service les expositions passées, en cours et à venir, les artistes, galeries, musées, écoles d'art, médias, magazines territoriaux, événements et communautés.

Principes :
- Consultation gratuite et sans compte.
- Revenus principaux : publicité classique et campagnes sponsorisées d'événements.
- Déploiement européen dès la conception, avec alimentation progressive des pays et territoires.
- Mobile-first, accessible sur le web et installable comme PWA sur iOS et Android.
- Informations sourcées, datées, traçables et révisables.
- Respect des licences, droits d'auteur, RGPD, règles publicitaires et obligations applicables dans chaque pays.

## 2. Modules fonctionnels

### 2.1 Découverte culturelle
- Expositions passées, en cours et à venir.
- Calendrier filtrable par dates, pays, région, département, ville et discipline.
- Carte des lieux et événements.
- Fiches d'exposition : titre, description, dates, horaires si disponibles, lieu, organisateur, artistes associés, source officielle, lien de réservation/visite.
- Archives historiques avec conservation des dates et de la provenance.

### 2.2 Répertoire des acteurs
- Artistes et collectifs.
- Galeries, musées, centres d'art et lieux indépendants.
- Écoles supérieures d'art, Beaux-Arts, universités et formations artistiques.
- Résidences, ateliers, associations et réseaux professionnels.
- Fiches d'organismes : territoire, disciplines, coordonnées publiques, site officiel et événements associés.

### 2.3 Médias et publications territoriales
- Magazines municipaux, départementaux et régionaux.
- Agendas culturels institutionnels.
- Revues artistiques, médias locaux et rubriques culturelles.
- Fiche par publication : éditeur, territoire couvert, périodicité si connue, URL officielle, flux/API disponibles, date de dernière vérification.
- Indexation des articles ou annonces uniquement lorsque les conditions de réutilisation le permettent ; privilégier titre, résumé original court, attribution et lien vers la source.

### 2.4 ArtEuropa Connect — forum public uniquement
Décisions validées :
- Tout le monde peut consulter le contenu public sans compte.
- Inscription obligatoire pour publier, commenter, répondre ou signaler.
- Profils publics ; pseudonymes autorisés.
- Forum public uniquement : aucune messagerie privée, aucun chat privé ni boîte de réception entre membres.
- Catégories possibles : artistes, galeries, écoles, appels à projets, expositions, matériel/compétences, questions culturelles, collaborations.
- Fils de discussion, réponses, réactions simples, recherche et filtres géographiques/thématiques.
- Contrôles anti-spam, signalement, blocage de publication, modération et journal d'actions.
- Les coordonnées personnelles ne doivent pas être exigées ni affichées par défaut. Les membres choisissent les informations de profil rendues publiques.
- Prévoir des règles communautaires, une procédure de retrait de contenu et une protection renforcée des mineurs.

### 2.5 ArtEuropa Promote — promotion payante d'événements
- Publication de base d'un événement gratuite, sous réserve de validation et de conformité.
- Campagnes payantes facultatives : mise en avant accueil, placement sponsorisé dans les recherches, ciblage par territoire/pays et discipline, bannière ou bloc sponsorisé.
- Les annonces payantes doivent être clairement étiquetées « Sponsorisé » ou « Publicité ».
- Aucune vente de classement organique : les résultats naturels et sponsorisés doivent être distingués.
- Tableau annonceur : campagne, budget, dates, statut, impressions, clics et visites de fiche.
- Paiement par prestataire adapté (ex. Stripe) après vérification des obligations fiscales, facturation, remboursements et conditions de vente.
- Tarifs indicatifs initiaux à tester, non contractuels : 9 € / 7 jours ; 19 € / 15 jours ; 39 € / 30 jours ; 79 € / campagne multi-territoires / 30 jours.
- Les tarifs et la disponibilité des formats doivent être configurables depuis l'administration, sans modification du code.

### 2.6 Publicité classique
- Emplacements publicitaires séparés des résultats éditoriaux.
- Régie compatible avec les règles de consentement applicables.
- Gestion du consentement cookies/traceurs avant tout dépôt non essentiel.
- ads.txt et configuration de la régie à compléter seulement après choix et validation du fournisseur.
- Limiter la densité publicitaire et exclure les formats trompeurs ou intrusifs.

## 3. Sources de données et partenariats

Sources à étudier et connecter selon disponibilité, conditions d'accès et licences :
- OpenAgenda : agendas et événements.
- Europeana : métadonnées et collections patrimoniales.
- Wikidata : entités, artistes et institutions.
- ELIA : réseau d'établissements d'enseignement artistique.
- NEMO : réseau des organisations de musées.
- Sites officiels des villes, départements, régions, offices de tourisme, écoles, galeries et organisateurs.
- Magazines et médias culturels locaux.

Règles :
- Chaque donnée importée conserve la source, l'URL, la licence/condition de réutilisation, la date de collecte et la date de dernière vérification.
- Ne pas recopier intégralement des articles, biographies, descriptions ou images protégés.
- Dédupliquer les événements et les personnes sans fusionner automatiquement des homonymes incertains.
- Les connecteurs doivent respecter les quotas, conditions d'API, robots.txt et conditions d'utilisation.
- Les partenaires potentiels ne sont pas présentés comme partenaires acquis avant accord explicite.

## 4. Collecte et révision automatisées

Pipeline :
1. Collecte planifiée via API, flux RSS autorisés ou connecteurs approuvés.
2. Normalisation des champs et des fuseaux horaires.
3. Détection des doublons (identifiants source, URL canonique, similarité titre/lieu/dates).
4. Validation des champs obligatoires et de la cohérence des dates.
5. Attribution d'un niveau de confiance et d'un statut : brouillon, à vérifier, vérifié, expiré, archivé, rejeté.
6. Publication automatique uniquement pour les sources et règles jugées fiables ; sinon file de modération.
7. Recontrôle des liens, changements de dates et annulations.
8. Historique des changements et possibilité de restaurer une version antérieure.

Cadence initiale configurable :
- Expositions à venir/en cours : contrôle quotidien.
- Sources événementielles : synchronisation selon les quotas, au minimum quotidienne lorsque possible.
- Galeries, écoles et organismes : contrôle hebdomadaire.
- Magazines et publications : contrôle hebdomadaire.
- Liens morts : vérification périodique avec temporisation et seuil avant dépublication.

Ne jamais inventer une date, un artiste, un lieu ou une annulation. En cas d'incertitude, signaler et demander validation.

## 5. Rôles et autorisations

- Visiteur anonyme : lecture des fiches, recherches, calendrier, cartes et forum public.
- Membre inscrit : profil public/pseudonyme, publication et participation au forum, signalement.
- Contributeur vérifié (organisateur, galerie, école, média) : soumission et revendication de fiches, soumission d'événements.
- Annonceur : création et suivi de campagnes payantes liées à ses événements.
- Modérateur : examen des signalements, masquage/restauration, gestion des discussions selon procédure.
- Administrateur : gestion globale, sources, taxonomies, rôles, campagnes, paramètres et journaux.

La vérification professionnelle est un indicateur facultatif distinct de l'inscription et ne doit pas être obtenue à partir de simples métadonnées modifiables par l'utilisateur.

## 6. Modèle de données Supabase — première proposition

Tables principales :
- countries, regions, departments, cities
- venues, organizations, organization_types
- people, artist_profiles, schools, galleries, museums
- exhibitions, exhibition_artists, events, event_venues
- publications, publication_territories, articles_or_announcements
- sources, source_licenses, import_runs, source_records
- data_change_log, review_queue
- profiles, forum_categories, forum_topics, forum_posts, forum_reports, moderation_actions
- advertisers, ad_campaigns, ad_creatives, ad_placements, ad_metrics, ad_payments
- consent_records, audit_logs

Principes de schéma :
- UUID comme clés primaires.
- created_at et updated_at sur les tables éditables.
- Slugs uniques par langue/entité lorsque nécessaire.
- Champs source_id, source_url, source_updated_at, last_checked_at et verification_status pour les données importées.
- Dates stockées en timestamptz avec fuseau explicite lorsque connu.
- Langue ISO 639-1/BCP 47 et pays ISO 3166-1.
- Relations plusieurs-à-plusieurs pour artistes/expositions, organisations/territoires et publications/territoires.
- Les données historiques ne sont pas supprimées automatiquement : elles sont archivées.

### Sécurité Supabase
- RLS activée sur toutes les tables du schéma exposé.
- Lecture publique limitée aux contenus publiés et aux profils explicitement publics.
- Écriture du forum réservée aux utilisateurs authentifiés ; un utilisateur ne peut modifier/supprimer que ses propres contenus, sous réserve des règles de modération.
- Les actions de modération et d'administration sont réservées à des rôles internes contrôlés côté serveur, jamais via user_metadata modifiable.
- Les clés service_role/secret restent exclusivement côté serveur.
- Les vues exposées doivent utiliser security_invoker lorsque supporté et être auditées.
- Limitation de débit et protections anti-spam sur les soumissions et le forum.
- Aucun endpoint public ne doit révéler les données privées, les emails ou les données de paiement.

## 7. Architecture applicative

- Frontend : application web mobile-first, PWA, composants accessibles et internationalisés.
- Backend : Supabase Postgres, Auth, Storage et Edge Functions.
- Automatisation : tâches planifiées et fonctions de collecte idempotentes, avec reprise sur erreur.
- Dépôt et CI/CD : GitHub, tests automatisés et déploiement contrôlé.
- Recherche : recherche plein texte multilingue et filtres géographiques ; évaluer Postgres avant d'ajouter un service externe.
- Cartographie : fournisseur à choisir selon coût, couverture et conditions d'utilisation.
- Paiement : prestataire externe ; ne jamais stocker de données de carte bancaire.
- Mesure d'audience : solution minimisant les données personnelles et respectant le consentement.

## 8. Conformité, confiance et qualité

À traiter avant ouverture au public :
- Mentions légales, CGU, politique de confidentialité et politique cookies.
- Registre des traitements et durées de conservation.
- Consentement aux traceurs non essentiels et gestion du retrait.
- Conditions de contribution, licences de contenus et procédure de signalement.
- Droits d'auteur et droits à l'image ; preuve de licence pour les médias importés.
- DSA et obligations applicables aux services d'hébergement/plateformes, selon le rôle et la taille du service.
- Protection des mineurs et règles de modération adaptées.
- Conditions commerciales, facturation, TVA et remboursements pour les campagnes payantes.
- Accessibilité et sécurité applicables.

Ce document est un cahier des charges produit, pas un avis juridique. Une revue spécialisée sera nécessaire avant lancement commercial.

## 9. Phasage recommandé

Phase 0 — cadrage : étude concurrentielle approfondie, choix du nom/domaine, licences, partenaires, budget et pays pilotes.

Phase 1 — socle : identité, navigation, pays/villes, sources, fiches lieux/organisations, événements et expositions.

Phase 2 — données : connecteurs initiaux, dédoublonnage, file de vérification, archives et pages SEO.

Phase 3 — Connect : comptes, profils publics/pseudonymes, forum public uniquement, modération et signalements.

Phase 4 — Promote : annonceurs, campagnes sponsorisées, paiement, facturation et statistiques.

Phase 5 — publicité classique : consentement, régie, emplacements et mesure.

Phase 6 — extension européenne : langues, nouveaux pays, médias locaux, écoles et réseaux professionnels.

## 10. Critères d'acceptation avant lancement

- Consultation anonyme opérationnelle sur mobile et desktop.
- Aucun accès anonyme à la publication ou aux actions du forum.
- Aucun système de messagerie privée.
- Profils publics uniquement selon les choix de visibilité explicites ; pseudonymes acceptés.
- RLS testée pour chaque rôle et chaque table exposée.
- Chaque événement importé possède une provenance traçable.
- Les événements annulés/expirés sont mis à jour sans perdre l'archive.
- Les campagnes payantes sont identifiées comme sponsorisées et séparées des résultats organiques.
- Paiements testés en mode sandbox, remboursements et factures vérifiés.
- Consentement et retrait testés.
- Tests de sécurité, performance, accessibilité et sauvegarde réalisés.

## 11. Décisions déjà validées

- Nom de travail : ArtEuropa.
- Marque ombrelle : ClairOutils.
- Gratuité pour les visiteurs.
- Monétisation : publicité classique + promotion payante facultative des événements.
- Portée : Europe entière dès la conception, déploiement progressif des données.
- ArtEuropa Connect : consultation libre, inscription pour publier/participer, profils publics avec pseudonymes possibles, forum public uniquement.
- Actualisation automatisée avec vérification, traçabilité et modération en cas d'incertitude.


## 12. État réel de l'implémentation — 23 décembre 2026

### Supabase
- Projet indépendant créé : `arteuropa` (région `eu-west-3`, Paris), statut opérationnel.
- Projet distinct de `champi-de-demain`.
- URL du projet : https://xyiwbxmajeuoinctvrar.supabase.co
- Schéma public initial : 21 tables avec RLS activée.
- Tables déjà créées : countries, regions, cities, sources, organizations, artists, exhibitions, exhibition_artists, events, profiles, forum_categories, forum_topics, forum_posts, forum_reports, moderation_actions, advertisers, ad_campaigns, import_runs, source_records, review_queue, data_change_log.
- 27 États membres de l'Union européenne sont chargés dans countries. Les pays européens hors UE restent à ajouter pour couvrir toute l'Europe.
- Sept catégories de forum initiales ont été créées.
- 4 sources de référence sont enregistrées. Eurostat/GISCO et la page officielle de l'Union européenne sont activés comme sources de référence ; OpenAgenda et Europeana sont en attente de vérification des conditions d'accès et de réutilisation.
- Sept migrations appliquées : schéma initial, optimisation RLS/index, verrouillage des sources et de la modération, fondation géographique et registre des sources, puis suivi des imports et file de revue.
- Contrôles Supabase après corrections : aucun problème de sécurité, performance ou santé signalé par les contrôles exécutés.

### Référentiel géographique — décision de version
- Le modèle regions accepte une classification, un niveau, des dates de validité, une hiérarchie parent/enfant et un versionnement NUTS distinct.
- Le référentiel NUTS 2024 reste valable jusqu'au 31 décembre 2026 ; NUTS 2027 entre en vigueur le 1er janvier 2027.
- Prévoir l'import du millésime NUTS 2027 à partir de sa date d'effet, plutôt que d'installer des codes régionaux qui deviendraient immédiatement obsolètes.
- Source officielle : https://ec.europa.eu/eurostat/web/nuts/
- Fichiers GISCO NUTS 2027 désormais publiés : https://gisco-services.ec.europa.eu/distribution/v2/nuts/nuts-2027-files.html. Prévoir l'import depuis la table attributaire et les géométries GeoJSON adaptées.

### Vérifications effectuées après la dernière migration
- Structure de regions relue dans information_schema : hiérarchie, code, classification, niveau et version présents.
- Contrôles Supabase sécurité, performance et santé : aucun problème signalé après cette migration.

### Points non réalisés
- Aucun événement, artiste, musée, galerie ou école n'a encore été importé.
- Aucun connecteur d'import automatique n'est encore déployé.
- Le frontend, la PWA, l'authentification, les écrans d'administration, le forum utilisateur et les campagnes publicitaires restent à construire.
- Les contrôles automatisés ne remplacent pas une revue de sécurité approfondie ni des tests de bout en bout.


## 13. Décision de licence géographique — 23 décembre 2026

### NUTS 2027 / Eurostat-GISCO
- Le catalogue officiel NUTS 2027 est publié et la classification prend effet le 1er janvier 2027.
- Les conditions officielles GISCO pour les unités statistiques (dont NUTS) limitent l'usage des données téléchargées à des usages non commerciaux ; l'usage commercial nécessite une licence auprès d'EuroGeographics.
- ArtEuropa étant destiné à être financé par la publicité et des campagnes sponsorisées, aucun import ni usage commercial des géométries/attributs NUTS GISCO ne sera effectué avant obtention d'une autorisation écrite adaptée.
- La source NUTS GISCO est donc désactivée dans le registre ; la version NUTS 2027 est enregistrée avec le statut de licence `non_commercial_only`.
- Conditions officielles : https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units
- Catalogue NUTS 2027 : https://gisco-services.ec.europa.eu/distribution/v2/nuts/nuts-2027-files.html

### Alternative géographique autorisée
- Natural Earth Admin 1 States and Provinces 5.1.1 est enregistré comme source approuvée : Natural Earth indique que ses données sont dans le domaine public et utilisables commercialement.
- Fiche source : https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/
- Conditions : https://www.naturalearthdata.com/about/terms-of-use/
- Précaution de provenance : exclure les champs `type_en`, `valid_from` et `valid_to`, dont la dépendance à GADM/provenance incertaine est signalée par Natural Earth. Ne pas traiter les limites généralisées comme un référentiel administratif juridique.
- La table `regions` a été étendue pour conserver la version géographique, la source, le code source et le nom anglais.

### Couverture des pays
- 50 pays/entités ont été inscrits dans le répertoire : 27 États membres de l'UE et 23 autres pays européens ou transcontinentaux retenus pour le périmètre produit.
- Cette sélection est un périmètre éditorial de départ, pas une affirmation de statut diplomatique uniforme. Kosovo (XK) est conservé comme code pratique non ISO officiel.
- Les codes propres aux fournisseurs seront stockés dans `source_country_codes` et ne remplaceront pas les codes ISO canoniques.

### État d'import
- Aucun polygone ou région NUTS n'a été importé.
- Aucun polygone Natural Earth n'a encore été importé.
- L'import Natural Earth fera l'objet d'un contrôle des colonnes, des pays, des doublons, des codes ISO et des limites avant insertion.


## 14. Renforcement sécurité forum et indexation — 23 décembre 2026

### Protection des champs de modération
- Les auteurs peuvent corriger le titre/le contenu de leurs sujets et le contenu de leurs réponses.
- Un déclencheur SQL empêche un auteur de modifier lui-même le statut de modération, la catégorie, le rattachement à un sujet, l'auteur ou la date de création.
- Les changements de statut de modération restent réservés aux opérations de confiance (service role / fonctions serveur autorisées).
- Les deux déclencheurs ont été installés sur `forum_topics` et `forum_posts`.

### Performance
- Index partiels ajoutés pour le calendrier public des événements et expositions publiés.
- Index ajouté pour récupérer les réponses publiées d'un sujet dans l'ordre chronologique.

### Audit vérifié
- 23 tables publiques avec RLS activé.
- 0 table publique sans RLS.
- 35 politiques RLS recensées.
- 2 déclencheurs de protection du forum.
- 3 index de requête ajoutés.
- Contrôles Supabase sécurité et performance : aucune alerte retournée au contrôle effectué le 23 décembre 2026.

### Limites du référentiel Natural Earth
- Les conditions officielles autorisent les usages commerciaux des données Natural Earth dans le domaine public.
- La fiche Admin-1 avertit que le thème est encore en bêta, que la couverture ne comprend pas quelques micro-États/territoires, que les codes statistiques sont incomplets et que les limites administratives peuvent évoluer.
- Les données sont donc adaptées à une première visualisation cartographique indicative, pas à une affirmation juridique des frontières ni à une base administrative officielle exhaustive.
- Avant import, contrôler les champs, les codes, la provenance des attributs et les entités européennes manquantes.
- Conditions : https://www.naturalearthdata.com/about/terms-of-use/
- Fiche et avertissements : https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/


## 14. Publicité — intégration frontend initiale — 29 décembre 2026

- Emplacements réservés et identifiés « Espace publicitaire » sur l'accueil et le répertoire des ressources.
- Page publique `arteuropa/publicite.html` présentant les principes de publicité classique et de campagnes sponsorisées.
- Aucun script de régie, cookie publicitaire ou pixel de suivi n'est chargé à ce stade. Aucune annonce réelle n'est diffusée.
- Avant activation : choisir la régie, obtenir et vérifier le compte éditeur, mettre en place une CMP certifiée Google adaptée aux territoires ciblés, documenter les finalités et durées, publier les mentions et politiques nécessaires, créer et vérifier `ads.txt`, puis tester les signaux de consentement et les formats sur mobile et desktop.
- Les campagnes ArtEuropa Promote nécessitent un module annonceur, des règles de validation, un prestataire de paiement, une facturation conforme et des statistiques distinctes du référencement organique.
- Ne pas insérer d'identifiant AdSense fictif ni activer la diffusion avant validation juridique et technique.


## 15. Audit de reprise et positionnement — 29 décembre 2026

### État vérifié de l'infrastructure
- Projet Supabase `arteuropa` actif et sain, région `eu-west-3` (Paris), PostgreSQL 17.
- Les tables du schéma public contrôlées ont RLS activé ; l'audit Supabase sécurité du 29 décembre 2026 ne retourne aucune alerte.
- Les politiques RLS de `research_articles` et `research_runs` ont été optimisées : appel stable de `auth.uid()`, séparation des droits SELECT/INSERT/UPDATE/DELETE et suppression du chevauchement de politiques SELECT.
- L'audit performance ne signale plus les anciennes alertes d'initialisation RLS ni les politiques permissives multiples. Il reste 46 index signalés « inutilisés » ; ne pas les supprimer avant d'avoir observé une période de trafic réel.
- Fonction Edge `openagenda-import` active, JWT obligatoire. Elle nécessite toujours la clé publique OpenAgenda dans les secrets Supabase avant utilisation.
- La veille de presse culturelle compte 2 454 articles détectés, non encore éditorialisés ni publiés automatiquement.
- Catalogue : 69 organisations publiées, 1 artiste publié, 1 exposition publiée, 0 événement publié et 0 agenda OpenAgenda enregistré. Les volumes doivent être augmentés avant de présenter ArtEuropa comme un agenda européen complet.
- Le site statique comporte une recherche connectée au catalogue Supabase et aux sources documentaires Wikipédia/veille de presse. Le moteur ne doit pas présenter les résultats externes comme des fiches ArtEuropa vérifiées.
- Sitemap XML créé dans `arteuropa/sitemap.xml`. La page d'administration reçoit une directive `noindex,nofollow`. Le sous-répertoire ArtEuropa ne peut pas imposer son propre fichier robots.txt aux moteurs : la politique robots globale relève de la racine du domaine GitHub Pages et ne doit pas être modifiée sans audit du site ClairOutils parent.

### Repérage concurrentiel (consulté le 29 décembre 2026)
- **Museums.EU** : répertoire européen historique axé musées, galeries, informations visiteurs, événements et collections ; l'éditeur annonce environ 15 000 institutions dans sa présentation. https://museums.eu/about/index
- **IXART** : plateforme art contemporain avec carte, expositions, espaces, artistes et communauté ; sa page de présentation annonce plusieurs milliers d'espaces dans 79 pays et près d'un millier de profils d'artistes. https://ixart.net/en/about/
- **Artsupp** : offre aux institutions des profils et outils de diffusion d'expositions, événements, expériences et contenus ; la page partenaires annonce plus d'un millier de lieux/organisations. https://artsupp.com/en/partners
- **Euromuse.net** : portail de recherche d'expositions et de musées européens, alimenté par les institutions participantes. https://www.euromuse.net/en/home.html
- **FestivalFinder.eu** : découverte de festivals dans de nombreux pays européens, avec un périmètre plus large que les seuls arts visuels. https://www.festivalfinder.eu/

### Positionnement à privilégier
ArtEuropa ne doit pas chercher à gagner immédiatement par le volume brut de musées ou d'expositions. Les concurrents ont déjà des catalogues importants. La différenciation défendable est un répertoire transversal et traçable, qui relie :
1. arts visuels et contemporains, art urbain, photographie, design et métiers d'art ;
2. lieux, galeries, écoles, associations, collectifs et médias locaux ;
3. expositions, appels à projets, résidences, festivals et agendas territoriaux ;
4. magazines municipaux, départementaux et régionaux, sans recopier les articles protégés ;
5. ArtEuropa Connect, forum public sans messagerie privée, avec pseudonymes possibles ;
6. fiches dont la source, la licence, la date de vérification et le niveau de confiance sont visibles.

### Priorités opérationnelles
1. Finaliser l'identité légale, les mentions légales, CGU et politique de confidentialité avant collecte de comptes ou activation publicitaire.
2. Configurer la clé OpenAgenda, tester la découverte d'agendas sur un territoire pilote, puis étendre pays par pays.
3. Développer une file de validation pour les 2 454 articles de veille et un système de détection/dédoublonnage des artistes.
4. Alimenter en priorité un territoire pilote complet (lieux, artistes, écoles, médias, événements) avant d'ouvrir la couverture européenne à grande échelle.
5. Construire les pages de résultats, fiches individuelles indexables, filtres géographiques, calendrier et carte ; la page d'accueil actuelle est une vitrine et un moteur de recherche minimal, pas encore l'application complète.
6. Reprendre le test de performance après usage réel avant de retirer ou conserver les index signalés inutilisés.
7. N'activer ni AdSense ni campagnes payantes avant CMP, consentement, mentions et validation de l'éditeur.

### Conditions de lancement
Le site est publiable comme prototype/vitrine, mais il n'est pas prêt pour un lancement commercial complet : le catalogue d'événements est vide, la CMP n'est pas installée, AdSense n'est pas intégré, les mentions légales complètes restent à renseigner, l'administration n'a pas encore de compte admin confirmé et le connecteur OpenAgenda attend sa clé API.


## Audit éditorial et répertoire médias (29 décembre 2026)

### Constat sur le produit actuel
- La page d'accueil est une vitrine et une recherche basique, pas encore un portail éditorial complet : elle interroge événements, expositions, artistes et organisations, puis ajoute Wikipédia et la table de veille presse.
- L'interface n'offre pas encore de pages de détail indexables pour chaque artiste, galerie, association, exposition ou article ; les relations entre ces objets ne sont pas toutes exposées dans le parcours public.
- Les résultats d'articles sont encore principalement recherchés par titre ; il faut ajouter recherche plein texte contrôlée, filtres par discipline, pays, ville, période, langue, média et type de source.
- Les contenus de presse collectés ne doivent pas être considérés comme des faits validés ni des fiches artistes automatiquement établies. La fréquence d'apparition d'un nom est un signal de veille, pas une mesure de qualité ou de notoriété.
- Les fiches doivent distinguer les liens confirmés (source primaire ou validation) des liens suggérés par rapprochement automatique.

### Répertoire médias vérifié pour la veille initiale
Les éditeurs ci-dessous ont été repérés sur leurs propres pages de présentation ou leurs pages éditoriales. Leur présence dans le répertoire n'implique aucun partenariat ni droit de republication.

| Domaine | Sources à suivre |
|---|---|
| Art contemporain | 02 / Zérodeux (https://www.zerodeux.fr/), Beaux Arts (https://www.beauxarts.com/), Art Absolument (https://www.artabsolument.com/), ArtReview (https://artreview.com/), Frieze (https://www.frieze.com/), e-flux (https://www.e-flux.com/), Spike (https://www.spikeartmagazine.com/), KUNSTFORUM (https://www.kunstforum.de/), Art Monthly (https://www.artmonthly.co.uk/), Flash Art (https://flash---art.com/), EXIT Media (https://exitmedia.net/), The Art Newspaper (https://www.theartnewspaper.com/) |
| Photographie | Fisheye (https://fisheyemagazine.fr/), L'Œil de la Photographie (https://loeildelaphotographie.com/), European Photography (https://www.equivalence.com/), Photography in Europe (https://www.photographyineurope.com/), Italian Street Photography / CITIES (https://www.italianstreetphotography.com/), EXIT Media (https://exitmedia.net/) |
| Street art | Graffiti Art Magazine (https://www.graffitiartmagazine.com/), Fédération de l'Art Urbain (https://www.federationdelarturbain.fr/), Street Art Cities (https://streetartcities.com/), Widewalls (https://www.widewalls.ch/) |
| Céramique & métiers d'art | Ceramics Now (https://www.ceramicsnow.org/), Ceramic Review (https://www.ceramicreview.com/), European Crafts Alliance (https://europeancraftsalliance.org/), Ateliers d'Art de France (https://ateliersdart.com/) |
| Territoires français | L'Art-vues / Occitanie (https://www.lartvues.com/), Le Jour & La Nuit / Marseille-Provence (https://lejouretlanuit.com/), La belle revue / Clermont-Ferrand et Centre-France (https://labellerevue.org/), Marseille Revue Culturelle (https://www.marseille.fr/index.php/decouvrir-marseille/la-revue-marseille/presentation), réseaux Vivre (https://vivremarseille.fr/a-propos/) |
| Associations & opportunités | Fraap (https://fraap.org/), CIPAC (https://cipac.net/), Res Artis (https://resartis.org/), Culture Action Europe (https://cultureactioneurope.org/), Air de Midi (https://www.airdemidi.org/), d.c.a (https://dca-art.com/) |

Une page publique de répertoire a été créée : arteuropa/medias.html. Elle est liée depuis la navigation du site et le sitemap. Les informations sont des points d'entrée éditoriaux ; chaque source doit être revalidée périodiquement avant toute collecte automatisée.

### Modèle de relations à compléter
1. Artiste ↔ exposition : table de jonction `exhibition_artists`, avec rôle (artiste, collectif, commissaire), ordre d'affichage et source de la relation.
2. Artiste ↔ organisation : table de jonction à créer pour représenter galerie représentante, collectif, association, école, atelier, résidence ou employeur, avec type de relation, dates et niveau de preuve.
3. Organisation ↔ organisation : table de jonction pour réseau, membre, antenne, partenaire déclaré ou fédération ; ne jamais déduire un partenariat d'une simple mention.
4. Article ↔ artiste / lieu / événement : table `article_entities` à créer avec type d'entité, identifiant, extrait de contexte, score de rapprochement, état de validation et provenance.
5. Source ↔ territoire / discipline / langue : table de couverture des sources à créer pour savoir quels médias suivent quelle ville, région, pays et discipline.
6. Chaque relation doit conserver `source_id`, URL de preuve, date de collecte, méthode (manuelle/automatique), confiance et statut de validation.

### Plan de recherche et d'enrichissement
- Phase 1 : consolider un répertoire éditorial par pays et par grandes villes, en commençant par Paris, Lyon, Marseille, Toulouse, Bordeaux, Lille, Nantes, Strasbourg, Montpellier, puis Londres, Berlin, Madrid, Barcelone, Milan, Rome, Amsterdam, Bruxelles, Vienne, Prague, Lisbonne, Varsovie, Copenhague et Stockholm.
- Phase 2 : recenser les magazines municipaux, départementaux, régionaux, les agendas de villes et les newsletters de lieux culturels ; privilégier flux RSS, API ouvertes, calendriers officiels et soumissions directes.
- Phase 3 : enrichir les disciplines avec photographie documentaire et de rue, céramique, poterie, arts du feu, graffiti, muralisme, art urbain, illustration, sculpture, peinture, design, arts numériques, artisanat d'art et pratiques hybrides.
- Phase 4 : extraire des entités à partir des titres et extraits d'articles, normaliser les noms, détecter homonymes et collectifs, proposer des liens à valider par un humain.
- Phase 5 : créer une page de veille par ville et discipline, un agenda filtrable, des profils d'artistes et des pages de lieux avec leurs expositions passées et à venir.

### Critères d'acceptation avant achat du domaine
- 20 à 30 grandes villes européennes couvertes par au moins un média local fiable, un agenda institutionnel et des lieux référencés.
- Répertoire médias enrichi et vérifié, avec langue, territoire, discipline, URL officielle, RSS/API si disponible, licence/conditions et dernière date de vérification.
- Relations artiste–exposition–galerie–association documentées et traçables.
- Pages détaillées indexables, filtres utilisables sur mobile, recherche avec résultats pertinents et liens internes cohérents.
- Import automatisé testé sur un territoire pilote, sans publication automatique des contenus non vérifiés.
- Mentions légales, CGU, politique de confidentialité et CMP terminées avant publicité.

### Limites et précautions
- Une liste de magazines ne signifie pas que leurs articles sont librement réutilisables. Conserver métadonnées et liens, respecter robots/conditions d'accès, licences, droits d'auteur et droits voisins.
- Les sources trouvées dans une recherche ponctuelle ne constituent pas une liste exhaustive de tous les médias locaux européens. L'annuaire doit rester vivant et documenter les sources inactives ou fermées.
- La présence dans un article ne prouve ni la représentation d'un artiste par une galerie, ni une affiliation associative, ni un partenariat. Ces relations exigent une preuve explicite.
- La couverture européenne complète est un objectif progressif ; ne pas afficher une ville ou une discipline comme couverte si aucun flux de données fiable n'y est disponible.


## Dossier prioritaire Toulouse : Monsieur Pop Factory (29 décembre 2026)

### Fiche du lieu
- Nom : Monsieur Pop Factory ; type : atelier-galerie indépendant.
- Adresse publiée : 1 place Arnaud-Bernard, 31000 Toulouse.
- Ouverture annoncée le 5 octobre 2026 ; vernissage le 8 octobre à 18 h.
- Fondateur / porteur cité par La Dépêche : Patrick Vieira.
- Concept : espace de création, de rencontre et d'exposition pluridisciplinaire, avec un mur d'exposition ; dessin, peinture, graffiti, photographie, broderie sur photographie et sculpture.
- Équipements mentionnés : toiles, bombes aérosol, postes à souder.
- Durée annoncée des expositions : environ trois semaines ; possibilité de réceptions professionnelles hors programmation.
- À vérifier directement : horaires d'ouverture, téléphone, email, site officiel, compte Instagram du lieu, modalités de candidature, accessibilité et calendrier postérieur à décembre 2026.

### Artistes et niveau de preuve
- Participation inaugurale documentée (8–31 octobre 2026) : Pierre Mortel, Zwalé, Jeunes_Ignar.
- Programmation de novembre annoncée dans l'article du 5 octobre, mais tenue effective à confirmer : Prank, Rony Grafiks, Nikko.K.K.O.
- Présentation en décembre annoncée directement par l'artiste : Nikita Andester (publication personnelle sur Substack). Date et intitulé à compléter.
- Une « Nocturne » à Monsieur Pop Factory le 10 décembre 2026 à 18 h est listée par Clutch ; artistes participants non précisés.

### Sources et liens de recherche
- La Dépêche, 5 octobre 2026 : https://www.ladepeche.fr/2026/10/05/plus-quune-galerie-jai-voulu-proposer-un-atelier-un-nouvel-espace-dart-ouvre-a-toulouse-pierre-mortel-y-exposera-en-premier-13579922.php
- Clutch City Guide : https://clutchmag.fr/city-guide/monsieur-pop-factory
- Portrait de Zwalé, Culture 31 : https://blog.culture31.com/2026/09/10/zwale-quand-je-peins-je-perds-la-notion-du-temps/
- Publication de Nikita Andester : https://nikitaandester.substack.com/p/2026-7-making-pickles-for-the-end
- Pierre Mortel : https://pierremortel.com/ ; Instagram https://instagram.com/pierremortel
- Jeunes_Ignar : https://www.instagram.com/jeunes_ignar/
- Rony Pictures : https://www.ronypictures.fr/ ; Instagram https://www.instagram.com/Rony.pictures/

Une page publique de dossier a été créée : arteuropa/lieux/monsieur-pop-factory.html, mise en avant sur l'accueil et ajoutée au sitemap.

### Suite du travail prioritaire
1. Identifier le compte Instagram officiel de Monsieur Pop Factory et parcourir toutes les publications publiques depuis l'ouverture : posts, carrousels, reels, légendes, mentions et tags d'artistes. Ne pas contourner les protections de la plateforme ; utiliser les pages publiques accessibles ou les liens que le lieu fournit.
2. Établir un registre de toutes les expositions : date du vernissage, période, titre, artistes, disciplines, source, lien du post et preuve de réalisation.
3. Créer une fiche par artiste et rapprocher les homonymes à l'aide de sites officiels, portfolios, réseaux publics et articles fiables.
4. Ajouter les relations artiste–lieu et artiste–exposition avec source_url et niveau de preuve. Les annonces restent « suggested » jusqu'à confirmation.
5. Enrichir la fiche du lieu : horaires, contact public, réseaux officiels, conditions de visite, accès, accessibilité, candidature, location et événements.
6. Ajouter au parcours visiteur un accès direct depuis Toulouse, une frise chronologique, une liste d'artistes, les expositions archivées et des suggestions d'autres lieux liés.

### Règles éditoriales
- Ne pas recopier des légendes Instagram ou des biographies sans droit ; conserver métadonnées, citations courtes, attribution et lien original.
- Ne pas réutiliser les photos d'œuvres sans autorisation ou licence ; privilégier des liens sortants ou des images fournies par les artistes avec autorisation.
- Distinguer « exposé », « annoncé », « mentionné » et « lien suggéré ».
- Ne pas affirmer que tous les artistes sont toulousains : le lieu est toulousain, ce qui ne prouve pas le lieu de résidence de chaque artiste.
