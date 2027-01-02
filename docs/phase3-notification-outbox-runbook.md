# Runbook — notifications et outbox P3

## Rôle des composants

- `NotificationJob` est la file durable, avec une clé `idempotencyKey` unique.
- `NotificationAttempt` conserve une trace technique par tentative, sans
  secret ni contenu complet du message.
- `NotificationWorkerService` revend les jobs `PENDING` toutes les cinq
  secondes et appelle `EmailSender`.
- `CommunicationDelivery` et `InformationRequestReminder` restent des
  projections de compatibilité consultables dans le dossier candidat.

## États et reprise

`PENDING` signifie que le job attend son premier envoi ou son prochain backoff.
`PROCESSING` est un verrou temporaire ; un verrou de plus de cinq minutes est
automatiquement remis en file. `SENT` termine le job. `FAILED` signifie qu’un
nouvel essai est planifié. Après cinq essais, le job devient `DEAD`.

L’opérateur consulte :

```text
GET  /api/admin/operations/notifications
POST /api/admin/operations/notifications/:id/retry
```

La relance est disponible pour `FAILED` et `DEAD`, réutilise le même job et
augmente seulement le budget d’essais. Elle ne renvoie jamais le payload du
message au navigateur.

## Diagnostic

1. Vérifier `/api/health/ready`. Un `503` indique une dépendance obligatoire
   indisponible, notamment SMTP ; ce n’est pas une preuve qu’une candidature
   ou un message n’a pas été enregistré.
2. Consulter `GET /admin/operations/notifications?status=FAILED` puis `DEAD`.
3. Vérifier `lastErrorCode`, `lastErrorMessage`, `attemptCount` et la dernière
   tentative. Ne jamais demander ni copier `SMTP_PASSWORD` dans un ticket.
4. Corriger la configuration SMTP via le mécanisme de secrets du déploiement.
5. Relancer le job depuis l’espace interne ou avec la route d’administration.
6. Vérifier que le statut passe à `SENT` et que la projection de livraison est
   mise à jour.

## Cas particulier des codes d’accès

Les codes d’accès ne sont pas placés dans l’outbox générique : les stocker en
clair dans une file de reprise augmenterait leur exposition. Une panne SMTP
est auditée et la réponse reste non révélatrice ; le candidat peut demander un
nouveau code.

## Vérification locale

La migration `0018_notification_outbox` doit être appliquée avec
`prisma migrate deploy`. Les tests API couvrent l’enqueue idempotent, l’envoi,
le backoff, l’épuisement, les projections de livraison, les demandes P2, les
changements de statut et la panne SMTP.
