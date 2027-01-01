# Politique de statuts et transitions — Phase 1

**Version de règle :** `phase-1.v1`
**Date :** 1er janvier 2027
**Statut :** contrat backend validé pour implémentation

## Vocabulaire canonique

Les valeurs de stockage existantes restent les valeurs canoniques. Elles ne sont
pas renommées afin de préserver les candidatures et historiques déjà enregistrés.
Les libellés publics et internes sont une couche de présentation séparée.

| Valeur backend           | Libellé officiel                       | Nature                   |
| ------------------------ | -------------------------------------- | ------------------------ |
| `RECEIVED`               | Candidature reçue                      | Ouvert                   |
| `IN_REVIEW`              | En analyse                             | Ouvert                   |
| `INFORMATION_REQUESTED`  | Informations complémentaires demandées | Action attendue          |
| `SHORTLISTED`            | Présélectionnée                        | Progression              |
| `EVALUATION_PENDING`     | Évaluation à réaliser                  | Action attendue          |
| `EVALUATION`             | Évaluation à réaliser                  | Alias historique interne |
| `EVALUATION_IN_PROGRESS` | Évaluation en cours                    | En cours                 |
| `DISCUSSION_REQUESTED`   | Échange demandé                        | Action attendue          |
| `COLLABORATION_PROPOSED` | Retenue pour discussion                | Décision finale          |
| `NOT_SELECTED`           | Non retenue                            | Décision finale          |
| `TO_RECONTACT`           | À recontacter                          | Vivier                   |
| `WITHDRAWN`              | Retirée                                | Retrait                  |
| `ARCHIVED`               | Archivée                               | Conservation             |

`EVALUATION` est conservé pour les historiques et les intégrations qui le
renvoient déjà. Il est présenté comme `EVALUATION_PENDING` jusqu'à ce qu'une
phase d'évaluation dédiée lui donne un comportement distinct.

## Graphe autorisé

Une transition absente de cette table est refusée côté serveur. La transition
vers le même statut est également refusée.

| Statut actuel            | Statuts suivants autorisés                                                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RECEIVED`               | `IN_REVIEW`, `INFORMATION_REQUESTED`, `TO_RECONTACT`, `NOT_SELECTED`, `WITHDRAWN`, `ARCHIVED`                                                     |
| `IN_REVIEW`              | `INFORMATION_REQUESTED`, `SHORTLISTED`, `TO_RECONTACT`, `NOT_SELECTED`, `WITHDRAWN`, `ARCHIVED`                                                   |
| `INFORMATION_REQUESTED`  | `IN_REVIEW`, `SHORTLISTED`, `TO_RECONTACT`, `NOT_SELECTED`, `WITHDRAWN`, `ARCHIVED`                                                               |
| `SHORTLISTED`            | `EVALUATION_PENDING`, `DISCUSSION_REQUESTED`, `COLLABORATION_PROPOSED`, `TO_RECONTACT`, `NOT_SELECTED`, `WITHDRAWN`, `ARCHIVED`                   |
| `EVALUATION_PENDING`     | `EVALUATION`, `EVALUATION_IN_PROGRESS`, `DISCUSSION_REQUESTED`, `COLLABORATION_PROPOSED`, `TO_RECONTACT`, `NOT_SELECTED`, `WITHDRAWN`, `ARCHIVED` |
| `EVALUATION`             | `EVALUATION_IN_PROGRESS`, `DISCUSSION_REQUESTED`, `COLLABORATION_PROPOSED`, `TO_RECONTACT`, `NOT_SELECTED`, `WITHDRAWN`, `ARCHIVED`               |
| `EVALUATION_IN_PROGRESS` | `DISCUSSION_REQUESTED`, `COLLABORATION_PROPOSED`, `TO_RECONTACT`, `NOT_SELECTED`, `WITHDRAWN`, `ARCHIVED`                                         |
| `DISCUSSION_REQUESTED`   | `COLLABORATION_PROPOSED`, `TO_RECONTACT`, `NOT_SELECTED`, `WITHDRAWN`, `ARCHIVED`                                                                 |
| `COLLABORATION_PROPOSED` | `WITHDRAWN`, `ARCHIVED`                                                                                                                           |
| `NOT_SELECTED`           | `ARCHIVED`                                                                                                                                        |
| `TO_RECONTACT`           | `IN_REVIEW`, `SHORTLISTED`, `NOT_SELECTED`, `WITHDRAWN`, `ARCHIVED`                                                                               |
| `WITHDRAWN`              | `ARCHIVED`                                                                                                                                        |
| `ARCHIVED`               | Aucune                                                                                                                                            |

## Rôles et motifs

- `REVIEWER` peut appliquer les transitions non finales autorisées.
- `DECISION_MAKER` peut appliquer toutes les transitions autorisées.
- `NOT_SELECTED`, `COLLABORATION_PROPOSED` et `ARCHIVED` sont des décisions
  finales réservées au décideur humain et exigent un motif non vide.
- `INFORMATION_REQUESTED` et `WITHDRAWN` exigent également un motif.
- chaque transition enregistrée conserve l'auteur, son rôle, la version de la
  règle, le motif éventuel et l'état précédent.

## Atomicité et idempotence

`PATCH /admin/candidates/:reference/status` exécute la vérification, la mise à
jour conditionnelle, l'historique et l'audit dans une transaction PostgreSQL
isolée en `Serializable`.

Le header optionnel `Idempotency-Key` est limité à une transition. Une nouvelle
requête avec la même clé, la même candidature et le même statut retourne le
résultat initial sans créer un nouvel historique. La réutilisation de la clé
pour une autre candidature ou un autre statut retourne `409 Conflict`.

Une collision de concurrence PostgreSQL (`P2034`) est également exposée comme
`409 Conflict` contrôlé. Une collision de clé unique d’idempotence (`P2002`)
est relue après la transaction : si elle correspond à la même transition, le
résultat déjà engagé est retourné comme idempotent ; sinon la requête est
refusée.

Les historiques existants reçoivent les valeurs techniques par défaut
`changedByRole=LEGACY` et `ruleVersion=legacy.v1`. Aucune donnée historique n'est
réécrite et aucun statut n'est converti silencieusement.
