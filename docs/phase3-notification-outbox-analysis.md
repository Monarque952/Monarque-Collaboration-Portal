# Phase 3 — analyse et décision d’architecture

## Diagnostic vérifié

Le portail possède déjà `CandidateMessage` et `CommunicationDelivery`, mais
`CommunicationsService.sendOfficialMessage` appelle directement SMTP après la
création du message. Les relances P2 font la même chose. Le statut est donc
enregistré, mais le transport est encore couplé à la requête HTTP.

Le `503` de `/api/health/ready` est intentionnel : cette sonde indique que le
service ne doit pas recevoir de trafic quand PostgreSQL, Drive, le secret
d’accès ou SMTP ne sont pas prêts. Ce comportement ne doit pas être réutilisé
pour les actions métier. Une candidature, un message ou une demande doivent
rester enregistrés même si SMTP est indisponible.

## Politique de notification P3

| Événement                           | Destinataire          | Notification                              | Idempotence                              |
| ----------------------------------- | --------------------- | ----------------------------------------- | ---------------------------------------- |
| `CANDIDATE_MESSAGE_CREATED`         | candidat              | oui, message officiel                     | `message:<id>`                           |
| `INFORMATION_REQUEST_CREATED`       | candidat              | oui, action attendue                      | `information-request:<id>:created`       |
| `INFORMATION_REQUEST_REMINDER`      | candidat              | oui, relance                              | `information-request:<id>:reminder:<id>` |
| `CANDIDATE_STATUS_CHANGED`          | candidat              | seulement statuts publiables/actionnables | `status:<historyId>`                     |
| `APPLICATION_RECEIVED`              | candidat              | oui, accusé de réception                  | `candidate:<id>:received`                |
| `APPLICATION_INTERNAL_NOTIFICATION` | opérateurs configurés | oui                                       | `candidate:<id>:internal-notification`   |
| transitions purement internes       | personne              | silencieux                                | aucune                                   |

Les statuts candidat notifiables sont `INFORMATION_REQUESTED`, `SHORTLISTED`,
`EVALUATION_PENDING`, `EVALUATION_IN_PROGRESS`, `DISCUSSION_REQUESTED`,
`COLLABORATION_PROPOSED`, `NOT_SELECTED` et `TO_RECONTACT`. Les transitions
`RECEIVED`, `IN_REVIEW`, `WITHDRAWN` et `ARCHIVED` restent silencieuses, sauf
les notifications dédiées déjà prévues par leur événement.

## Modèle retenu

- `NotificationJob` est l’outbox durable et porte une clé d’idempotence unique,
  le template versionné, les données nécessaires, le statut et le prochain
  essai.
- `NotificationAttempt` est append-only et ne contient jamais de mot de passe,
  token, code d’accès ou contenu SMTP complet.
- Les demandes P2, leurs relances et les messages officiels créent leur job
  dans la même transaction PostgreSQL que la mutation métier. Les notifications
  issues de la création initiale d’une candidature et d’un changement de statut
  sont enqueued immédiatement après la mutation, avec une clé unique et une
  trace d’audit ; elles ne sont jamais envoyées synchroniquement par SMTP.
- Le worker revendique les jobs par mise à jour conditionnelle, traite un job
  une seule fois à la fois et applique un backoff borné.
- Après le nombre maximal d’essais, le job devient `DEAD` et reste relançable
  manuellement. Une relance manuelle augmente le budget d’essais sans créer de
  second job ni de doublon de livraison.
- Les vues historiques `CommunicationDelivery` restent alimentées pour ne pas
  casser l’espace interne existant.

## Limite volontaire

Les codes d’accès sont des secrets à usage unique. Ils restent traités par le
service d’accès dédié et ne sont pas placés en clair dans l’outbox générique.
Une panne SMTP n’efface pas le code hashé ni la possibilité de demander un
nouveau code ; l’API retourne désormais une réponse non révélatrice et audite
l’échec au lieu de transformer l’action en erreur serveur.

## Critères de sortie

1. message officiel et demande P2 visibles même si SMTP tombe en panne ;
2. aucune double livraison pour une même clé d’idempotence ;
3. tentatives et erreurs techniques récupérables par l’opérateur ;
4. worker avec backoff, verrouillage conditionnel et reprise manuelle ;
5. tests de panne, doublon, concurrence, épuisement et relance ;
6. documentation du contrat et de l’exploitation ;
7. CI PR et CI post-fusion vertes.
