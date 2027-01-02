# ArtEuropa — moteur interne de vérification documentaire

Version 1.0 — 29 décembre 2026

## Objectif

Construire un moteur interne qui collecte des sources publiques, extrait des affirmations vérifiables, recherche des corroborations indépendantes, détecte les contradictions et produit un dossier de preuve traçable. Le moteur assiste la rédaction et la modération ; il ne transforme jamais automatiquement une information en fait confirmé sur la seule base d'un score.

## Principes non négociables

1. Priorité aux sources primaires : pages et communiqués officiels des mairies, collectivités, ministères, musées, centres d'art, écoles, organisateurs, artistes ou institutions directement concernés.
2. Une source n'est pas indépendante parce qu'elle a une URL différente. Les reprises d'une même dépêche, d'un même communiqué ou d'un même flux sont regroupées en une seule famille de provenance.
3. Chaque affirmation doit conserver l'URL, le titre, l'éditeur, la date de publication, la date de collecte, l'extrait probant, la langue et une empreinte de contenu.
4. Le système doit pouvoir dire « non vérifié », « contradictoire » ou « trop ancien ». Il ne doit jamais inventer une confirmation.
5. Le score est une aide au tri, pas une preuve ni une validation juridique.
6. La publication publique nécessite une décision éditoriale humaine, notamment pour les dates, lieux, annulations, personnes, prix, financements et allégations sensibles.
7. Respect des droits d'auteur : conserver métadonnées, liens et extraits strictement nécessaires ; ne pas recopier des articles ou images protégés.
8. Respect des conditions d'utilisation, robots.txt, quotas et licences des sources. Ne pas contourner les accès, paywalls ou protections.

## Pipeline de vérification

### A. Définir les affirmations atomiques

Transformer une fiche en affirmations distinctes, par exemple :
- « L'exposition X se tient au musée Y » ;
- « elle ouvre le 12 juin 2027 » ;
- « l'artiste Z y participe » ;
- « l'entrée est gratuite ».

Une validation globale ne doit pas masquer une date erronée ou un lieu non confirmé.

### B. Construire le registre des sources

Pour chaque source, conserver :
- domaine, URL canonique, éditeur et type d'éditeur ;
- pays, ville, langue, disciplines couvertes ;
- type : institution officielle, organisateur direct, média reconnu, association, agrégateur, encyclopédie, réseau social ;
- statut de confiance initial et motif ;
- politique de licence, conditions d'accès, méthode de collecte ;
- dernière vérification, disponibilité et éventuelle famille de syndication.

Les sources institutionnelles doivent être vérifiées à partir de leur domaine officiel et de leur identité, pas simplement parce que leur nom contient « mairie » ou « musée ».

### C. Découverte multi-sources

Pour chaque affirmation, lancer plusieurs recherches ciblées :
1. domaine officiel de l'institution concernée ;
2. mairie, agenda culturel municipal, département, région ou ministère compétent ;
3. musée, centre d'art, école, galerie ou organisateur concerné ;
4. média culturel indépendant reconnu ;
5. source de contexte secondaire seulement si nécessaire.

Connecteurs recommandés : flux RSS/Atom autorisés, API officielles, OpenAgenda avec statut de validation, pages institutionnelles publiques et données ouvertes. La recherche web généraliste sert à découvrir des pistes, pas à certifier seule un fait.

### D. Extraction et rapprochement

Extraire les éléments structurés : nom, lieu, date de début/fin, organisateur, participants, prix, URL de réservation, statut de l'événement. Normaliser les noms, accents, adresses, fuseaux horaires et dates. Rapprocher les entités avec des identifiants stables lorsque disponibles.

Chaque affirmation extraite doit être reliée à un passage précis de la source. Une similarité sémantique ou un titre identique ne suffit pas.

### E. Détection des conflits et fraîcheur

Comparer les valeurs par champ. Exemple : une mairie indique le 12 juin, l'organisateur le 13 juin. Le dossier passe en « contradictoire » et ne peut pas être publié comme confirmé tant que le conflit n'est pas résolu.

La fraîcheur dépend du type de donnée :
- dates/horaires/annulations : recontrôle rapproché avant l'événement ;
- programmation et participants : recontrôle à chaque nouvelle annonce ;
- biographies et historique institutionnel : recontrôle périodique ;
- adresses et coordonnées : recontrôle périodique et en cas de signalement.

Un événement passé ne doit pas être présenté comme à venir. Une date de collecte ne doit jamais être confondue avec une date de publication.

## Score de confiance proposé (0–100)

Score initial indicatif, calculé par affirmation :

- Autorité et proximité de la source : 0–30
  - institution responsable ou organisateur direct : haut de plage ;
  - institution publique compétente : haut de plage ;
  - média reconnu : moyen/haut ;
  - agrégateur, blog non sourcé ou réseau social : faible.
- Corroboration indépendante : 0–25
  - confirmations provenant de familles de provenance réellement indépendantes ;
  - reprises du même communiqué : aucune corroboration supplémentaire.
- Preuve directe et précision : 0–20
  - passage clair contenant la donnée exacte, et non simple mention du sujet.
- Fraîcheur : 0–15
  - adaptée au caractère évolutif de l'information.
- Cohérence : 0–10
  - concordance des dates, lieux, noms et identifiants.

Pénalités et plafonds :
- contradiction non résolue : statut « contradictoire » et score plafonné à 49 ;
- source inaccessible ou preuve insuffisante : statut « à vérifier » ;
- une seule source secondaire : score plafonné à 69 ;
- source anonyme ou non traçable : ne peut pas confirmer seule ;
- contenu généré automatiquement ou texte repris sans provenance : aucun bonus de corroboration.

Interprétation :
- 90–100 : forte corroboration, revue humaine requise ;
- 75–89 : corroboré mais revue humaine requise ;
- 50–74 : plausible / incomplet, non publiable comme confirmé ;
- 0–49 : faible ou contradictoire, bloqué.

Aucun seuil ne déclenche seul une publication.

## États éditoriaux

- discovered : élément collecté, non vérifié ;
- checking : dossier de vérification en cours ;
- needs_review : preuves réunies, décision humaine nécessaire ;
- approved : validé par un éditeur habilité ;
- rejected : rejeté ;
- disputed : contradiction ou contestation ouverte ;
- stale : information devenue trop ancienne ;
- withdrawn : retiré après correction ou annulation.

Les contenus « discovered », « checking », « needs_review », « disputed », « stale » et « rejected » ne sont jamais exposés dans les recherches publiques.

## Dossier de preuve

Chaque dossier doit afficher à l'équipe :
- affirmation exacte et champ concerné ;
- valeur retenue ;
- score et détail de calcul ;
- sources et familles de provenance ;
- citations courtes ou extraits probants ;
- dates de publication et de collecte ;
- contradictions et éléments manquants ;
- historique des décisions, auteur et horodatage ;
- prochaine date de recontrôle.

## Architecture technique proposée

1. Registre des sources et de leurs règles de collecte.
2. File de collecte planifiée (Edge Functions / tâches serveur) avec limites de débit et journal d'exécution.
3. Extraction déterministe des métadonnées, puis extraction assistée par IA des affirmations, avec provenance obligatoire.
4. Moteur de rapprochement et de détection de conflits.
5. Calcul du score explicable et classement dans la file de revue.
6. Interface de modération ArtEuropa : approuver, rejeter, demander une source supplémentaire, marquer une contradiction, fixer une date de recontrôle.
7. Publication uniquement après approbation explicite.

Les secrets d'API et clés privilégiées restent côté serveur. Les fonctions de collecte et de validation ne doivent pas être exposées comme fonctions publiques exécutables sans authentification et contrôle de rôle. Les appels coûteux doivent être plafonnés et journalisés.

## Tests d'acceptation obligatoires

- Une annonce confirmée par le site officiel de l'organisateur et la mairie est mieux classée que deux reprises du même communiqué.
- Deux dates incompatibles déclenchent « disputed ».
- Une page ancienne n'est pas présentée comme une confirmation actuelle.
- Un article « discovered » ne peut pas apparaître dans les résultats publics.
- Une source supprimée ou inaccessible fait baisser la fraîcheur et déclenche un contrôle.
- Chaque score peut être expliqué et recalculé à partir des preuves stockées.
- Aucun contenu n'est auto-publié par le seul score.

## Déploiement progressif

Phase 1 : schéma de données, registre des sources et file de revue.
Phase 2 : connecteurs officiels prioritaires et collecte limitée.
Phase 3 : extraction des affirmations, rapprochement, score et conflits.
Phase 4 : interface de validation humaine et historique.
Phase 5 : extension pays/langues, contrôles qualité, métriques et audits.

## Indicateurs qualité

- part des fiches avec au moins une source primaire ;
- part avec deux familles de provenance indépendantes ;
- taux de contradictions détectées ;
- taux de corrections après publication ;
- âge médian des preuves ;
- délai de revue humaine ;
- part des éléments refusés ou retirés ;
- taux de liens morts et sources non accessibles.

## Limites

L'algorithme ne peut pas prouver la vérité absolue. Il estime la fiabilité documentaire des affirmations selon les preuves accessibles, leur indépendance, leur autorité et leur fraîcheur. Les documents municipaux internes ne sont utilisables que s'ils sont effectivement accessibles et autorisés ; aucun accès privé ou non autorisé n'est supposé.

## État d'implémentation vérifié — 2 janvier 2027

### Déjà présent dans le projet

- Table `research_articles` : 2 454 articles collectés par Google News RSS, actuellement tous au statut `discovered`.
- Les articles conservent une URL canonique unique, le titre, un extrait, le média/domaine, les dates de publication et de collecte, la langue, le pays, les thèmes, le fournisseur et le payload d'origine.
- RLS sur `research_articles` : lecture publique limitée aux lignes `approved`, lecture et modification des articles par les administrateurs authentifiés.
- L'administration ArtEuropa dispose désormais d'une file de veille dédiée : filtres par statut, pays, langue et titre, pagination, ouverture de la source originale, approbation ou rejet manuel.
- Les décisions de cette interface mettent à jour uniquement les articles encore `discovered`. Aucun lot n'est approuvé automatiquement.
- Les champs de titre et d'extrait sont affichés comme texte, sans interprétation HTML ; seuls les liens HTTPS sont proposés comme liens externes.

### Limites restant à traiter

- La file de veille `research_articles` n'est pas encore reliée à `source_records` et `review_queue`. Ne pas prétendre que le circuit générique de relecture traite ces articles.
- La collecte RSS actuelle est une découverte d'articles, pas une preuve documentaire. Un article ou un flux ne suffit pas à confirmer une affirmation.
- Le regroupement des reprises syndiquées, l'extraction d'affirmations atomiques, les preuves par passage, le contrôle des contradictions, le score explicable et les dates de recontrôle restent à implémenter.
- L'approbation d'un article signifie qu'un éditeur accepte cet élément de veille dans le registre consultable ; elle ne confère aucun droit de reproduire son texte ou ses images.
- Les 2 454 articles existants restent en attente tant qu'un éditeur n'a pas examiné les éléments sélectionnés.

### Règle de déploiement

L'interface de validation peut être livrée indépendamment du moteur de corroboration. Toute nouvelle source primaire, extraction de preuve ou modification du schéma devra être testée séparément. Ne jamais modifier les statuts en masse pour vider la file.


### Qualité géographique de la veille — 2 janvier 2027

Contrôle agrégé de `research_articles` : 2 454 articles, répartis sur 28 marchés (`feed_market`), tous renseignés. Le champ `source_country` est vide sur les 2 454 lignes ; il ne faut donc pas l'utiliser comme filtre opérationnel. Le filtre pays du panneau d'administration s'appuie désormais sur `feed_market` (code de marché du flux), sans prétendre que cela identifie le pays réel de chaque média. 911 articles ont une date de publication antérieure de plus de deux ans : ils sont conservés, car leur ancienneté ne suffit pas à justifier une suppression dans des archives culturelles. Aucun statut éditorial n'a été modifié par cet audit.


### Nettoyage des fiches anciennes — 2 janvier 2027

Politique de tri : une fiche de veille de plus d'un an n'est pas conservée par défaut si elle ne présente plus d'utilité éditoriale. Les contenus explicitement marqués `breaking` et âgés de plus d'un an sont classés `rejected` afin de sortir de la file active ; 27 fiches ont été ainsi écartées. Aucune ligne n'a été supprimée physiquement. Les sujets de fond (`street-art`, `rap-hip-hop`, etc.) restent à examiner individuellement : leur ancienneté seule ne suffit pas à les éliminer d'archives artistiques. Les fiches sans thème et les autres articles anciens ne sont pas rejetés automatiquement sans examen de leur intérêt.


### Vérification de livraison et périmètre de la prochaine revue — 2 janvier 2027

Le workflow GitHub Actions n°172, déclenché sur le commit de documentation `49c1cac4cf7f08eca39f534e3eeaad39880ac674`, s'est terminé avec succès. La revue des fiches anciennes encore en attente distingue 488 entrées Rap/Hip-hop, 477 Street Art, 107 sans thème et 8 Dancehall/Urban Dance. Les 965 entrées classées Rap/Hip-hop ou Street Art sont conservées provisoirement pour leur potentiel d'archive ; les 107 sans thème et 8 Dancehall sont à examiner par titre avant toute décision. Le contrôle a montré que les anciennes fiches examinées n'ont pas d'extrait et utilisent des URL de redirection Google News : elles ne doivent donc pas être publiées sans vérification de la source originale. Aucun nouvel article n'a été approuvé ni supprimé pendant cette revue.


### Rejet ciblé de fiches hors périmètre — 2 janvier 2027

Après lecture d'un échantillon de fiches anciennes sans thème, six entrées manifestement hors périmètre culturel/artistique ont été passées de `discovered` à `rejected` : actualité institutionnelle sans lien avec l'art, programme scolaire généraliste, article sur une activité alimentaire, tendance beauté et actualité people/musique sans contenu culturel exploitable. Le rejet est limité aux six identifiants examinés ; aucune suppression physique n'a été effectuée. Les articles de street art, fresques, expositions, portraits d'artistes et contenus historiques repérés dans le même échantillon sont conservés pour une vérification ultérieure, même lorsqu'ils sont anciens.


## Vérification humaine assistée des sources — 2 janvier 2027

- Le champ `provider_payload.source_url` ne contient que la page d'accueil du média (et non l'URL de l'article) sur les 2 454 fiches observées. Le champ `canonical_url` renvoie dans les 2 454 cas vers un lien Google News RSS. Les extraits sont absents sur l'ensemble des fiches observées. Les fiches ne disposent donc pas encore d'une URL éditeur directe exploitable automatiquement.
- Contrôle web manuel par recherche du titre et lecture de pages sources : l'article Rap Mídia sur le Tiny Desk de Criolo est bien retrouvé et consultable sur le site éditeur ; l'article Skyrock relatif aux Votes Planète Rap est bien présent sur le site officiel Skyrock. Les pages sont pertinentes pour l'actualité musicale/rap. Un article El Diario Vasco sur une fresque solidaire a également été retrouvé, mais le résultat accessible était servi par un relais tiers : provenance directe à reconfirmer. Une fiche attribuée à Billboard a été retrouvée sur Billboard Daily, qui renvoie explicitement vers Billboard.com ; ne pas considérer le relais comme l'éditeur original.
- Conséquence éditoriale : un résultat de recherche ou une page d'accueil de média ne vaut pas preuve de l'article original. Les fiches avec redirection Google News restent à vérifier individuellement avant approbation. Aucun article n'a été approuvé sur la seule base de ce contrôle.
- Échantillon récent (40 titres) examiné : rejet ciblé de quatre fiches hors périmètre (astuce de jeu vidéo GTA, actualité sportive NBC Sports, actualité de Formule 1 sans lien avec les arts, article centré sur un fait divers de foule lié à un concert). Les autres fiches de l'échantillon sont conservées en attente, notamment les sujets sur les fresques, artistes, albums, scènes rap et agendas de concerts.
- Amélioration du panneau d'administration : affichage du lien de veille, du site du média issu de `provider_payload.source_url`, et d'une recherche Google préremplie par titre + média pour retrouver l'article exact. Avertissement explicite quand le lien est une redirection Google News et que l'URL éditeur directe n'a pas été extraite. Cette aide ne remplace pas la vérification humaine et n'autorise pas une approbation automatique.
- Les modifications de statut sont des rejets éditoriaux réversibles, sans suppression physique des données.
