# Décisions ouvertes — évolution du portail

Ce registre évite d’inventer une règle métier pendant l’implémentation. Une décision est clôturée uniquement lorsque la règle, son impact sur les données et son test de non-régression sont documentés.

| ID    | Décision à prendre                                                                                                            | Pourquoi elle est bloquante                                                                                          | Propriétaire attendu       | État          |
| ----- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------- | ------------- |
| D-001 | Quel mapping officiel relie les statuts actuels (`IN_REVIEW`, `SHORTLISTED`, `EVALUATION_PENDING`, etc.) aux statuts cibles ? | Une migration sans mapping peut rendre les candidatures existantes illisibles ou modifier leur signification.        | Décision produit + backend | Clôturée — P1 |
| D-002 | Quels événements notifient le candidat, lesquels restent silencieux et lesquels exigent une action ?                          | La notification doit être utile, non anxiogène et idempotente.                                                       | Produit + opérateur        | Ouverte       |
| D-003 | Quelle clé d’idempotence et quelle politique de retry/backoff faut-il appliquer aux messages SMTP ?                           | Il faut éviter les doublons sans perdre un message après une panne SMTP.                                             | Backend + opérations       | Ouverte       |
| D-004 | Quels champs et fichiers un candidat peut-il modifier dans une révision, et jusqu’à quel statut ?                             | Une révision doit corriger un dossier sans permettre de modifier une décision ou une information interne.            | Produit + sécurité         | Ouverte       |
| D-005 | Quelle durée, quel nombre de tentatives, quels seuils et quelle politique d’expiration pour la théorie ?                      | Ces paramètres affectent l’équité et les transitions automatiques.                                                   | Responsable d’évaluation   | Ouverte       |
| D-006 | Quels domaines nécessitent GitHub/GitLab, un fichier, une présentation ou un autre support ?                                  | Les contraintes développeur ne doivent pas être imposées aux autres profils.                                         | Responsables de domaine    | Ouverte       |
| D-007 | Quelle politique de hash, scan de contenu, réconciliation Drive et reprise d’upload ?                                         | Les fichiers sont sensibles et PostgreSQL/Drive peuvent diverger.                                                    | Backend + opérations       | Ouverte       |
| D-008 | Quelle procédure garantit une release atomique web/API depuis un commit unique ?                                              | La production est actuellement healthy mais les services proviennent de deux releases différentes.                   | Déploiement                | Ouverte       |
| D-009 | Quel plan de traitement pour les vulnérabilités `nodemailer`, Prisma/effect/deepmerge-ts et `uuid` ?                          | Les mises à niveau proposées incluent des changements majeurs ; un correctif automatique pourrait casser le runtime. | Backend + sécurité         | Ouverte       |
| D-010 | Quelle preuve de sauvegarde/restauration PostgreSQL et de réconciliation Drive sera exigée avant ouverture ?                  | L’état de production ne doit pas être considéré récupérable sans exercice documenté.                                 | Opérations                 | Ouverte       |

## Règles de clôture

- Une décision clôturée mentionne la règle retenue, les modèles/API concernés, les tests attendus et le risque accepté.
- Une décision non clôturée bloque la migration ou la fonctionnalité qui en dépend.
- Toute décision qui modifie la collecte de données, les notifications ou le consentement doit mettre à jour les documents publics concernés.
- Les décisions ne doivent pas être remplacées silencieusement par le code.

## D-001 — Décision retenue pour la Phase 1

Les 14 valeurs existantes de `CandidateStatus` restent les valeurs canoniques
de stockage et d’API. Elles ne sont ni renommées ni converties silencieusement.
Le mapping validé est une couche de libellés et de règles de transition :
`EVALUATION` et `EVALUATION_PENDING` sont présentés comme « Évaluation à
réaliser » jusqu’à l’existence d’une verticale d’évaluation distincte. Les
transitions et les rôles sont versionnés dans `phase-1.v1` et les historiques
existants reçoivent uniquement les valeurs techniques par défaut `LEGACY` et
`legacy.v1`.

Impact : aucune donnée candidate n’est réécrite par la migration 0016 ; la
lecture opérateur reste compatible et les nouveaux endpoints exposent les
valeurs historiques avec leurs règles explicites. Tests de non-régression :
compatibilité de lecture, transitions interdites, permissions, concurrence et
idempotence dans `apps/api/test/admin-status-transition.test.mjs`.
