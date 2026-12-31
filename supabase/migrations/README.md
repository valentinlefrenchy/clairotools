# Historique des migrations ArtEuropa

Dernier inventaire contrôlé : 31 décembre 2026.

## État constaté

La base Supabase de production `xyiwbxmajeuoinctvrar` déclare 29 migrations appliquées.
Le dépôt Git ne contient actuellement que deux fichiers SQL dans ce dossier.

**Ne pas réinitialiser la base et ne pas rejouer une migration reconstruite à partir de son seul nom.**
Le registre Supabase conserve les versions et noms, mais cet inventaire ne reconstitue pas le SQL historique manquant.

## Migrations déclarées dans Supabase

| Version | Nom | SQL suivi dans Git |
|---|---|---|
| 20261223010014 | initial_arteuropa_core_schema | Non |
| 20261223010028 | rls_performance_and_fk_indexes | Non |
| 20261223010033 | source_visibility_and_moderation_lockdown | Non |
| 20261223010312 | european_geography_foundation_and_sources | Non |
| 20261223010322 | source_import_and_review_workflows | Non |
| 20261223010341 | seed_forum_categories | Non |
| 20261223010629 | versioned_hierarchical_regions | Non |
| 20261223012003 | europe_scope_and_geography_licence_controls | Non |
| 20261223012020 | commercially_usable_admin1_source | Non |
| 20261223012219 | forum_author_field_protection_and_public_query_indexes | Non |
| 20261223102551 | openagenda_event_provenance_and_safe_upsert | Non |
| 20261223102603 | openagenda_discovery_queue | Non |
| 20261228162828 | optimize_source_agenda_admin_rls_and_fk_indexes | Oui, fichier daté 20261228010000 |
| 20261228205912 | add_european_street_culture_research_index | Non |
| 20261228205919 | schedule_weekly_european_street_culture_research | Non |
| 20261228205958 | respect_gdelt_rate_limit_and_filter_europe | Non |
| 20261228210034 | switch_to_weekly_european_google_news_rss | Non |
| 20261228210100 | preserve_language_and_country_on_news_index | Non |
| 20261228210106 | add_feed_country_and_language_mapping | Non |
| 20261228210154 | expand_news_search_to_european_markets | Non |
| 20261228210222 | limit_weekly_news_discovery_to_recent_coverage | Non |
| 20261228225443 | add_toulouse_art_gallery_directory | Non |
| 20261229092205 | optimize_research_rls_policies | Non |
| 20261229182009 | add_editorial_relationships_and_source_coverage | Non |
| 20261229182030 | refine_editorial_relationship_rls_and_indexes | Non |
| 20261229184906 | add_artists_city_fk_index | Non |
| 20261229212410 | restrict_public_research_to_approved | Non |
| 20261230075457 | arteuropa_restrict_unsafe_table_privileges | Non |
| 20261230075807 | arteuropa_remove_anonymous_table_writes | Non |

Le second fichier SQL suivi est `20261223010000_openagenda_import.sql`.
Il correspond à la fonction et au socle d'import OpenAgenda, mais son nom de fichier ne reproduit pas exactement le nom/version du registre.

## Procédure de remise en cohérence

1. Rechercher les SQL originaux dans l'historique Git, les sauvegardes locales et les exports antérieurs.
2. Pour chaque version retrouvée, comparer son contenu au schéma et aux fonctions actuellement déployés.
3. Ne remettre dans ce dossier que le SQL original ou un équivalent vérifié, avec un nom/version non ambigu.
4. Si une reconstruction est nécessaire, créer une migration de référence distincte pour les environnements neufs ; ne pas la présenter comme l'historique exact et ne pas la rejouer sur la production.
5. Tester une reconstruction complète sur un projet Supabase séparé avant toute procédure de déploiement.

## Contrôles de sécurité complémentaires

L'inventaire du 31 décembre confirme que toutes les tables publiques contrôlées ont RLS activée.
Les règles d'écriture du forum sont complétées par le trigger `prevent_forum_author_privilege_escalation()`, qui empêche les auteurs de modifier les champs de modération.
