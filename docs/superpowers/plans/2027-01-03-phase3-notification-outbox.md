# Plan d’exécution — Phase 3 notifications et outbox

## Tâches

1. [x] Audit, politique d’événements, modèle Prisma et ledger.
2. [x] Outbox, templates versionnés et service d’enqueue idempotent.
3. [x] Worker SMTP, backoff, états d’échec et reprise manuelle opérateur.
4. [x] Migration des messages officiels, demandes P2, statuts et notifications de candidature.
5. [x] Tests panne, doublon, concurrence, épuisement, relance et accès candidat.
6. [ ] Contrats, documentation, vérification complète, PR, fusion et nettoyage.

## Contraintes

- ne jamais stocker de secrets SMTP, codes d’accès ou tokens dans Git ;
- ne jamais bloquer l’enregistrement métier sur SMTP ;
- conserver les historiques existants `CandidateMessage` et `CommunicationDelivery` ;
- aucun parcours d’évaluation ne sera activé par cette phase ;
- Figma reste non bloquant : l’API et l’espace interne existant reçoivent les états réels.

## Sortie attendue

Un message enregistré reste visible dans l’espace candidat même quand SMTP est
indisponible, un job est unique par événement, l’opérateur peut voir et
relancer les échecs, et les tests prouvent la reprise sans double envoi.
