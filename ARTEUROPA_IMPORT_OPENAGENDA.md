# ArtEuropa — import OpenAgenda

## Architecture
- Edge Function : `openagenda-import` (JWT obligatoire + rôle `admin` dans `profiles`).
- `discover` : recherche des agendas et les range dans `source_agendas` avec statut `discovered`.
- `approve` : validation explicite d'une liste d'identifiants d'agendas.
- `import` : importe uniquement les agendas approuvés et les événements sous licence commerciale compatible.
- Les fiches importées sont créées en `pending`; elles ne deviennent jamais publiques automatiquement.
- Les mises à jour préservent les statuts éditoriaux existants. Une annulation amont devient `cancelled`.
- Licence, concédant, date de mise à jour et crédits image sont conservés. Les images ne sont pas publiées automatiquement.

## Prérequis manuels
1. Créer une clé API publique OpenAgenda (préfixe `oa_pk_`) depuis les paramètres du compte OpenAgenda, section API.
2. Dans Supabase > Project Settings > Edge Functions > Secrets, créer `OPENAGENDA_PUBLIC_KEY` avec cette clé. Ne jamais utiliser une clé `oa_sk_` dans le site.
3. Créer/activer un compte administrateur ArtEuropa et définir son profil `role = 'admin'`. Ne jamais rendre cette opération accessible au public.
4. Appeler la fonction avec le JWT de cet administrateur.

## Endpoint
`https://xyiwbxmajeuoinctvrar.supabase.co/functions/v1/openagenda-import`

Découvrir :
```json
{"mode":"discover"}
```
Approuver après examen humain :
```json
{"mode":"approve","agendaUids":[123456,234567],"status":"approved"}
```
Importer les agendas approuvés :
```json
{"mode":"import","agendaUids":[123456,234567]}
```

## Licences autorisées
Liste blanche : Etalab 2.0, CC0 / domaine public, CC BY et CC BY-SA (versions 2.0 à 4.0). Toute licence inconnue ou non compatible est ignorée. CC BY-NC et licences à restrictions commerciales ne sont pas importées. Les images sont exclues de l'affichage tant que leurs droits spécifiques ne sont pas vérifiés.

## Limites et contrôles
- 12 termes maximum lors de la découverte, 30 agendas maximum par terme.
- 10 agendas maximum par import; 300 événements par page, 3 pages maximum par agenda et exécution.
- Événements publiés, en cours ou à venir uniquement.
- L'accès transverse OpenAgenda `GET /v2/events` n'est pas utilisé : OpenAgenda demande une autorisation spécifique.
- Les agendas découverts doivent être vérifiés avant approbation : territoire, pertinence artistique, qualité des données et licence événement par événement.
- Une synchronisation incrémentale et la prise en compte des retraits seront ajoutées avant automatisation récurrente.
