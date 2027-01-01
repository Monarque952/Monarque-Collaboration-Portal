# Matrice de compatibilité des statuts de candidature

**Date :** 1er janvier 2027
**Base auditée :** `origin/main` à `2b37b3556e043eb5a7b3c6c2f231aae08a236f8b`
**Statut :** décision D-001 clôturée pour P1 ; valeurs historiques conservées

Cette matrice compare les valeurs actuellement présentes dans `CandidateStatus` avec le vocabulaire de workflow envisagé pour les phases suivantes. Pour P1, la décision est de conserver ces valeurs comme vocabulaire canonique et de séparer les libellés de présentation. Elle ne constitue pas une migration de renommage.

## Règle de compatibilité

Le statut historique doit rester lisible après toute évolution. Aucun renommage automatique, aucune conversion silencieuse et aucune suppression de valeur historique ne sont autorisés. La décision `D-001` valide une couche de présentation et de règles versionnées, sans modification des valeurs persistées.

| Valeur actuelle          | Sens observé                                | Cible proposée  | Action de migration                                                                   | Confiance | Décision         |
| ------------------------ | ------------------------------------------- | --------------- | ------------------------------------------------------------------------------------- | --------- | ---------------- |
| `RECEIVED`               | Candidature reçue                           | `RECEIVED`      | Conserver la valeur                                                                   | Élevée    | Confirmée        |
| `IN_REVIEW`              | Dossier en analyse                          | `PRE_SCREENING` | Mapping sémantique à valider ; ne pas renommer automatiquement                        | Moyenne   | `D-001`          |
| `INFORMATION_REQUESTED`  | Informations complémentaires demandées      | `INFO_REQUIRED` | Alias de lecture puis migration réversible si validé                                  | Élevée    | `D-001`          |
| `SHORTLISTED`            | Profil présélectionné                       | Non déterminée  | Distinguer présélection métier et invitation à une évaluation                         | Faible    | `D-001`          |
| `EVALUATION_PENDING`     | Évaluation à organiser                      | Non déterminée  | Choisir entre invitation théorique, pratique ou générique                             | Faible    | `D-001`          |
| `EVALUATION`             | Évaluation active ou en cours de traitement | Non déterminée  | Séparer l'état de l'invitation, de la tentative et de la revue                        | Faible    | `D-001`          |
| `EVALUATION_IN_PROGRESS` | Évaluation en cours                         | Non déterminée  | Conserver l'historique et définir les expirations serveur                             | Moyenne   | `D-001`, `D-005` |
| `DISCUSSION_REQUESTED`   | Échange demandé                             | Non déterminée  | Préciser si l'échange est un entretien, une défense ou une revue finale               | Faible    | `D-001`          |
| `COLLABORATION_PROPOSED` | Collaboration proposée                      | Non déterminée  | Ne pas assimiler automatiquement à une acceptation ; définir les décisions distinctes | Moyenne   | `D-001`          |
| `NOT_SELECTED`           | Candidature non retenue                     | `REJECTED`      | Conserver l'ancien libellé en lecture et journaliser le mapping                       | Élevée    | `D-001`          |
| `TO_RECONTACT`           | À recontacter                               | Non déterminée  | Évaluer un état de vivier distinct d'un refus ou d'une attente                        | Moyenne   | `D-001`          |
| `WITHDRAWN`              | Candidature retirée                         | `WITHDRAWN`     | Conserver la valeur et son caractère terminal                                         | Élevée    | Confirmée        |
| `ARCHIVED`               | Dossier archivé                             | `ARCHIVED`      | Conserver la valeur et son caractère terminal                                         | Élevée    | Confirmée        |

## Conditions de passage à P1

Avant toute migration ou nouveau endpoint :

1. valider `D-001` avec le vocabulaire public, interne et historique — fait pour P1 ;
2. définir les transitions autorisées, les rôles et les états terminaux ;
3. choisir une stratégie de compatibilité API et de lecture des historiques ;
4. ajouter les tests de conversion, d'autorisation, de concurrence et de retour arrière ;
5. faire passer la CI de la branche de travail avant toute fusion.
