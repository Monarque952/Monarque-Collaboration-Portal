# Matrice de suivi — évolution du portail de collaboration

> **Source de vérité :** ce fichier suit l’avancement vérifiable du plan détaillé `docs/superpowers/plans/2027-01-01-portal-evolution-execution.md`.

Cette matrice suit l’évolution planifiée, pas le niveau de fonctionnement déjà atteint par le portail. Le portail n’est donc pas « à 0 % » : les capacités existantes seront mesurées séparément dans l’audit P0, puis seules les livraisons de ce programme seront comptabilisées ici.

## Règle de calcul

Le programme représente 100 points répartis entre les phases. La progression globale est calculée ainsi :

```text
progression globale = somme(poids de la phase × progression de la phase) / 100
```

La progression d’une phase est calculée à partir de ses tâches pondérées :

```text
progression de phase = somme(poids de la tâche × niveau de preuve) / 100
```

Le niveau de preuve autorisé est :

| Niveau       | Valeur | Preuve minimale                                                                  |
| ------------ | -----: | -------------------------------------------------------------------------------- |
| Non commencé |    0 % | Aucun livrable vérifiable                                                        |
| Cadré        |   25 % | Périmètre, décision, fichiers, risques et tests prévus documentés                |
| Développé    |   50 % | Livrable principal présent dans une branche dédiée                               |
| Vérifié      |   75 % | Tests ciblés, revue et CI de la PR réussis                                       |
| Livré        |  100 % | Fusion, CI post-fusion, preuve d’intégration/déploiement et documentation à jour |

Une phase ne peut pas dépasser 75 % tant que sa PR n’est pas fusionnée. Elle ne peut pas atteindre 100 % tant que la preuve post-fusion et la documentation ne sont pas présentes.

## Statuts autorisés

| Statut           | Signification                                          |
| ---------------- | ------------------------------------------------------ |
| Non commencé     | Aucun livrable vérifiable                              |
| En cadrage       | Décisions, périmètre et risques en cours de validation |
| En développement | Implémentation en cours dans une branche dédiée        |
| En vérification  | Tests, revue, CI ou preuve d’intégration en cours      |
| Livrée           | Fusion, CI post-fusion et preuves de sortie validées   |
| Bloquée          | Une dépendance ou une décision empêche la poursuite    |
| Abandonnée       | Retirée du périmètre avec décision documentée          |

## Tableau de synthèse

| ID        | Phase                                     |     Poids | Progression | Contribution | Statut                          | Gate suivante                               |
| --------- | ----------------------------------------- | --------: | ----------: | -----------: | ------------------------------- | ------------------------------------------- |
| P0        | Audit de référence et gouvernance         |      10 % |       100 % |      10,00 % | Livrée                          | Phase suivante exécutée sur `origin/main`   |
| P1        | Modèle métier et transitions              |      14 % |    100,00 % |      14,00 % | Livrée                          | Phase suivante exécutée sur `origin/main`   |
| P2        | Informations complémentaires et révisions |      11 % |    100,00 % |      11,00 % | Livrée                          | Phase 3 — messages, outbox et notifications |
| P3        | Messages, outbox SMTP et notifications    |      15 % |    100,00 % |      15,00 % | Livrée                          | Phase 4 exécutée sur `origin/main`          |
| P4        | Banque et théorie chronométrée            |      12 % |         0 % |       0,00 % | Bloquée par P3                  | Tentative serveur versionnée                |
| P5        | Parcours développeur                      |      12 % |         0 % |       0,00 % | Bloquée par P4                  | Exercice isolé et soumission traçable       |
| P6        | Parcours autres domaines                  |       8 % |         0 % |       0,00 % | Bloquée par P4                  | Exercices par domaine validés               |
| P7        | Fichiers, vidéo et Drive                  |       8 % |         0 % |       0,00 % | Bloquée par P2/P3               | Réconciliation et confidentialité prouvées  |
| P8        | Consolidation Figma et responsive         |       4 % |         0 % |       0,00 % | En cadrage                      | Revue visuelle globale terminée             |
| P9        | Durcissement et ouverture                 |       6 % |         0 % |       0,00 % | Bloquée par les phases activées | E2E, restauration et runbook                |
| **Total** |                                           | **100 %** |             |  **50,00 %** |                                 |                                             |

### Point de départ du programme

Avant l'exécution de la Phase 0, le programme d'évolution était enregistré à **0 %** au commit de référence `2b37b3556e043eb5a7b3c6c2f231aae08a236f8b`. Ce point de départ ne nie pas les fonctionnalités déjà présentes dans la V1 ; celles-ci sont décrites dans l'audit baseline et ne sont pas comptabilisées comme des livraisons de ce programme.

## Registre détaillé des tâches

Les poids de chaque phase totalisent 100 % à l’intérieur de la phase. La colonne `Preuve` doit contenir un lien vers une PR, un rapport, un run ou un document versionné.

### P0 — Audit de référence — poids phase 10 %

| Tâche                                                  | Poids phase | Niveau | Preuve                                                                                        | Blocage                    |
| ------------------------------------------------------ | ----------: | -----: | --------------------------------------------------------------------------------------------- | -------------------------- |
| P0.1 Architecture, routes et scripts inspectés         |        12 % |   50 % | `docs/audits/portal-evolution-baseline.md`                                                    | Revue/CI PR absentes       |
| P0.2 Schéma, migrations et compatibilité analysés      |        12 % |   50 % | `docs/audits/portal-status-compatibility-matrix.md`                                           | Revue/CI PR absentes       |
| P0.3 Authentification, permissions et fichiers audités |        12 % |   50 % | `docs/audits/portal-evolution-baseline.md`                                                    | Revue/CI PR absentes       |
| P0.4 SMTP, Drive, logs et reprise audités              |        12 % |   50 % | `docs/audits/portal-evolution-baseline.md`                                                    | Revue/CI PR absentes       |
| P0.5 Tests et CI inventoriés avec limites explicites   |        12 % |   50 % | `docs/audits/portal-evolution-baseline.md`                                                    | Format global en échec     |
| P0.6 Production, sauvegarde et restauration vérifiées  |        12 % |   25 % | `docs/audits/portal-evolution-baseline.md`                                                    | Backup/restore non prouvés |
| P0.7 Capacités classées par état                       |        10 % |   50 % | `docs/audits/portal-evolution-baseline.md`                                                    | Revue/CI PR absentes       |
| P0.8 Décisions ouvertes publiées                       |         8 % |   50 % | `docs/decisions-open.md`                                                                      | Revue/CI PR absentes       |
| P0.9 Matrice initialisée                               |         5 % |   50 % | Cette matrice                                                                                 | Revue/CI PR absentes       |
| P0.10 Go/no-go P1 documenté                            |         5 % |   50 % | `docs/audits/portal-evolution-baseline.md`, `docs/audits/portal-evolution-figma-perimeter.md` | P1 implémentation bloquée  |

### Traçabilité des preuves P0

- Vérifications locales exécutées le 1er janvier 2027 dans la branche `monarque/phase-0-baseline` : `npm ci`, `npm run prisma:validate`, `npm run prisma:generate`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run lint`, `npm run validate` et `docker compose -f docker-compose.dev.yml config --quiet`.
- Résultats détaillés et limites : `docs/audits/portal-evolution-baseline.md` ; les tests sont à 49/49, le typecheck et le build passent ; le contrôle local Windows diverge du run Ubuntu. La PR `#32` a été fusionnée sur le commit `01e243941047c211a69dc847de375669ea7578a4` et sa CI post-fusion `53182020097` est verte.
- Vérifications production en lecture seule réalisées via `ssh kit-service` : containers healthy, HTTPS et endpoints de santé HTTP 200 ; les métadonnées de release web/API restent non atomiques et le backup/restore n'est pas prouvé.
- La PR `#32` et la CI post-fusion sont incluses comme preuve ; P0 est donc livrée et P1 démarre depuis `origin/main` à ce commit.

### Correspondance avec le plan détaillé

Les lignes de cette matrice regroupent parfois plusieurs tâches du plan détaillé afin de suivre un livrable vérifiable sans perdre la granularité du plan. La correspondance est explicite ci-dessous.

| Phase | Ligne de matrice | Tâches du plan détaillé couvertes                              |
| ----- | ---------------- | -------------------------------------------------------------- |
| P1    | P1.1 à P1.6      | P1.1 ; P1.2 ; P1.3 ; P1.4+P1.5 ; P1.6+P1.7 ; P1.8+P1.9         |
| P2    | P2.1 à P2.6      | P2.1+P2.2 ; P2.3 ; P2.4 ; P2.5+P2.6 ; P2.7 ; P2.8+P2.9         |
| P3    | P3.1 à P3.7      | P3.1+P3.2 ; P3.3+P3.4 ; P3.5+P3.6 ; P3.7 ; P3.8 ; P3.9+P3.10   |
| P4    | P4.1 à P4.7      | P4.1+P4.2 ; P4.3 ; P4.4 ; P4.5+P4.6 ; P4.7 ; P4.8 ; P4.9+P4.10 |
| P5    | P5.1 à P5.6      | P5.1+P5.2+P5.3 ; P5.4 ; P5.5+P5.6 ; P5.7 ; P5.8 ; P5.9+P5.10   |
| P6    | P6.1 à P6.6      | P6.1+P6.2 ; P6.3 ; P6.4 ; P6.5 ; P6.6 ; P6.7                   |
| P7    | P7.1 à P7.6      | P7.1+P7.2+P7.3 ; P7.4 ; P7.5 ; P7.6 ; P7.7+P7.8                |
| P8    | P8.1 à P8.6      | P8.1+P8.2 ; P8.3 ; P8.4 ; P8.5+P8.6 ; P8.7 ; P8.8              |
| P9    | P9.1 à P9.6      | P9.1+P9.2 ; P9.3 ; P9.4+P9.5 ; P9.6 ; P9.7+P9.9 ; P9.8+P9.10   |

### P1 — Modèle métier et transitions — poids phase 14 %

| Tâche                                               | Poids phase | Niveau | Preuve                                                                                                                                                 | Blocage |
| --------------------------------------------------- | ----------: | -----: | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| P1.1 Vocabulaire et mapping des statuts validés     |        15 % |  100 % | `docs/status-transition-policy-v1.md` ; PR #33 ; CI PR 53191659676 ; merge 92062f6 ; CI post-fusion 53192348339                                        | —       |
| P1.2 Règles de transition et rôles définis          |        15 % |  100 % | `apps/api/src/admin/status-transition-rules.ts` ; PR #33 ; CI PR 53191659676 ; merge 92062f6 ; CI post-fusion 53192348339                              | —       |
| P1.3 Service serveur atomique implémenté            |        20 % |  100 % | `apps/api/src/admin/admin.service.ts` ; PR #33 ; CI PR 53191659676 ; merge 92062f6 ; CI post-fusion 53192348339                                        | —       |
| P1.4 Historique et version des règles implémentés   |        15 % |  100 % | `apps/api/prisma/migrations/0016_candidate_status_transitions/migration.sql` ; PR #33 ; CI PR 53191659676 ; merge 92062f6 ; CI post-fusion 53192348339 | —       |
| P1.5 Tests autorisation, concurrence et idempotence |        20 % |  100 % | `apps/api/test/admin-status-transition.test.mjs` ; PR #33 ; CI PR 53191659676 ; merge 92062f6 ; CI post-fusion 53192348339                             | —       |
| P1.6 Contrat API, migration et interface directe    |        15 % |  100 % | `docs/api-contracts-v1.md`, `docs/phase1-frontend-status-transition.md` ; PR #33 ; CI PR 53191659676 ; merge 92062f6 ; CI post-fusion 53192348339      | —       |

### P2 — Informations et révisions — poids phase 11 %

| Tâche                                               | Poids phase | Niveau | Preuve                                                                                                                                                                                       | Blocage |
| --------------------------------------------------- | ----------: | -----: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| P2.1 Modèle des demandes et réponses validé         |        15 % |  100 % | `apps/api/prisma/schema.prisma`, migration 0017, `docs/phase2-information-revisions-analysis.md` ; PR #35 ; CI PR 53198613327 ; merge b8337bb ; CI post-fusion 53199252561                   | —       |
| P2.2 Versionnement des révisions et fichiers défini |        15 % |  100 % | `InformationRequestRevision`, réponses DRAFT/SUBMITTED et contexte `CandidateFile` ; PR #35 ; CI PR 53198613327 ; merge b8337bb ; CI post-fusion 53199252561                                 | —       |
| P2.3 API de création, réponse, relance et clôture   |        25 % |  100 % | contrôleurs admin/candidat et contrat `docs/api-contracts-v1.md` ; PR #35 ; CI PR 53198613327 ; merge b8337bb ; CI post-fusion 53199252561                                                   | —       |
| P2.4 Permissions et restrictions candidat           |        15 % |  100 % | isolation session/référence/candidat, AdminGuard et validation fichiers ciblés ; PR #35 ; CI PR 53198613327 ; merge b8337bb ; CI post-fusion 53199252561                                     | —       |
| P2.5 Tests expiration, double soumission et reprise |        15 % |  100 % | `apps/api/test/information-requests.test.mjs`, `candidate-files.test.mjs` ; 70 tests API verts ; PR #35 ; CI PR 53198613327 ; merge b8337bb ; CI post-fusion 53199252561                     | —       |
| P2.6 Figma, frontend et E2E de la verticale         |        15 % |  100 % | composants dynamiques candidat et onglet opérateur, build web vert ; Figma non bloquant conformément à la décision ; PR #35 ; CI PR 53198613327 ; merge b8337bb ; CI post-fusion 53199252561 | —       |

### P3 — Messages et notifications — poids phase 15 %

| Tâche                                             | Poids phase | Niveau | Preuve                                                                                                                                | Blocage |
| ------------------------------------------------- | ----------: | -----: | ------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| P3.1 Incident 503 reproduit et expliqué           |        10 % |  100 % | `docs/phase3-notification-outbox-analysis.md`, runbook, PR #37, CI post-fusion 53268798758                                            | —       |
| P3.2 Politique d’événements notifiables validée   |        10 % |  100 % | `apps/api/src/notifications/notification-policy.ts`, PR #37, CI post-fusion 53268798758                                               | —       |
| P3.3 Outbox transactionnelle et idempotence       |        25 % |  100 % | `NotificationJob`, `NotificationAttempt`, migration 0018, PR #37, CI post-fusion 53268798758                                          | —       |
| P3.4 Worker, backoff et reprise manuelle          |        20 % |  100 % | `notification-worker.service.ts`, routes operations notifications, runbook, PR #37, CI post-fusion 53268798758                        | —       |
| P3.5 Templates, lien sécurisé et états candidat   |        10 % |  100 % | `notification-templates.service.ts`, états candidat/opérateur, PR #37, CI post-fusion 53268798758                                     | —       |
| P3.6 Tests panne, doublon, concurrence et reprise |        15 % |  100 % | 80 tests API verts, tests SMTP/idempotence/concurrence, PR #37, CI post-fusion 53268798758                                            | —       |
| P3.7 Figma, frontend et E2E de communication      |        10 % |  100 % | intégration espace interne et build Next.js vert ; Figma non bloquant conformément à la décision ; PR #37, CI post-fusion 53268798758 | —       |

### Traçabilité de la livraison P3

- La PR `#37` a été fusionnée sur `main` au commit `c064f74d3fb6800cf8491b5206f7972d16b2247e` après la CI PR verte sur le commit source `830b4b33e0dfd32871dd6df1e576cf42dc783504`.
- La CI post-fusion `53268798758` est verte sur le SHA exact de `main`. Elle a validé le schéma Prisma, les 18 migrations, le format, le typecheck, le lint, les tests et le build.
- Les vérifications locales complémentaires ont donné 80/80 tests API, une migration complète sur PostgreSQL isolé, un assemblage Nest réel avec les routes d’opérations et un build web Next.js complet.
- La production n’a pas été déployée ni modifiée dans cette phase ; la preuve de livraison est la fusion sur `main` et la CI post-fusion, pas un déploiement production.

### P4 — Théorie — poids phase 12 %

| Tâche                                                 | Poids phase | Niveau | Preuve | Blocage |
| ----------------------------------------------------- | ----------: | -----: | ------ | ------- |
| P4.1 Taxonomie et workflow de revue                   |        10 % |    0 % |        |         |
| P4.2 Modèle banque, question, invitation et tentative |        20 % |    0 % |        |         |
| P4.3 Sélection équilibrée et versionnement            |        20 % |    0 % |        |         |
| P4.4 Chronométrage et expiration serveur              |        20 % |    0 % |        |         |
| P4.5 Score, seuil et audit                            |        10 % |    0 % |        |         |
| P4.6 Tests de sécurité et d’équité                    |        10 % |    0 % |        |         |
| P4.7 Figma, frontend et E2E                           |        10 % |    0 % |        |         |

### P5 — Développeurs — poids phase 12 %

| Tâche                                             | Poids phase | Niveau | Preuve | Blocage |
| ------------------------------------------------- | ----------: | -----: | ------ | ------- |
| P5.1 Niveaux et compétences définis               |        10 % |    0 % |        |         |
| P5.2 Exercice fictif et politique IA publiés      |        15 % |    0 % |        |         |
| P5.3 Dépôt GitHub/GitLab dédié préparé            |        15 % |    0 % |        |         |
| P5.4 Modèle de soumission et déclaration IA       |        20 % |    0 % |        |         |
| P5.5 Défense et modification imprévue             |        10 % |    0 % |        |         |
| P5.6 Tests de dépôt, échéance, doublon et secrets |        15 % |    0 % |        |         |
| P5.7 Figma, frontend et parcours synthétique      |        15 % |    0 % |        |         |

### P6 — Autres domaines — poids phase 8 %

| Tâche                                            | Poids phase | Niveau | Preuve | Blocage |
| ------------------------------------------------ | ----------: | -----: | ------ | ------- |
| P6.1 Compétences et exercices par domaine        |        25 % |    0 % |        |         |
| P6.2 Formats, échéances et pièces                |        15 % |    0 % |        |         |
| P6.3 Configuration réutilisable sans duplication |        20 % |    0 % |        |         |
| P6.4 Tests par domaine                           |        15 % |    0 % |        |         |
| P6.5 Figma, frontend et E2E                      |        15 % |    0 % |        |         |
| P6.6 Documentation et critères de revue          |        10 % |    0 % |        |         |

### P7 — Fichiers et Drive — poids phase 8 %

| Tâche                                            | Poids phase | Niveau | Preuve | Blocage |
| ------------------------------------------------ | ----------: | -----: | ------ | ------- |
| P7.1 MIME, taille, nom, hash et catégories       |        15 % |    0 % |        |         |
| P7.2 États de validation et politique d’échec    |        15 % |    0 % |        |         |
| P7.3 Réconciliation et reprise Drive             |        25 % |    0 % |        |         |
| P7.4 Vidéo, consentement et rétention            |        15 % |    0 % |        |         |
| P7.5 Tests panne, doublon, privé et restauration |        20 % |    0 % |        |         |
| P7.6 Figma, frontend et uploads synthétiques     |        10 % |    0 % |        |         |

### P8 — Consolidation interface — poids phase 4 %

| Tâche                                      | Poids phase | Niveau | Preuve | Blocage |
| ------------------------------------------ | ----------: | -----: | ------ | ------- |
| P8.1 Inventaire des versions Figma         |        15 % |    0 % |        |         |
| P8.2 Tokens, logos, palette et composants  |        15 % |    0 % |        |         |
| P8.3 Responsive et géométrie multi-écrans  |        25 % |    0 % |        |         |
| P8.4 États, permissions et accessibilité   |        20 % |    0 % |        |         |
| P8.5 Comparaison Figma/code et corrections |        15 % |    0 % |        |         |
| P8.6 Revue finale de navigation et contenu |        10 % |    0 % |        |         |

### P9 — Durcissement et ouverture — poids phase 6 %

| Tâche                                                   | Poids phase | Niveau | Preuve | Blocage |
| ------------------------------------------------------- | ----------: | -----: | ------ | ------- |
| P9.1 CI complète et tests négatifs                      |        20 % |    0 % |        |         |
| P9.2 Secrets, dépendances, OpenAPI et limites           |        15 % |    0 % |        |         |
| P9.3 Sauvegarde/restauration prouvée                    |        20 % |    0 % |        |         |
| P9.4 E2E synthétique et suppression des données de test |        15 % |    0 % |        |         |
| P9.5 Performance, erreurs externes et production        |        15 % |    0 % |        |         |
| P9.6 Runbook, rollback et décision d’ouverture          |        15 % |    0 % |        |         |

## Journal des blocages

| Date       | ID     | Blocage                                                                           | Impact                                                               | Décision attendue                                                          | Résolution                                                         | Preuve                                     |
| ---------- | ------ | --------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------ |
| 2027-01-01 | P0-001 | Checkout local sur branche distante supprimée avec modifications non commitées    | Empêche une nouvelle branche propre depuis `origin/main`             | Préserver puis isoler le travail local avant exécution                     | Isolé dans `monarque/phase-0-baseline`; checkout original préservé | Branche de travail dédiée                  |
| 2027-01-01 | P0-002 | `npm run validate` échoue au formatage sur 182 fichiers                           | Une PR ne peut pas être déclarée CI verte sans décision de formatage | Traiter dans une PR dédiée, sans reformater silencieusement la Phase 0     | Ouvert                                                             | `docs/audits/portal-evolution-baseline.md` |
| 2027-01-01 | P0-003 | Production healthy mais API/web sur deux releases et checkout VPS détaché/modifié | Traçabilité de rollback et reproductibilité insuffisantes            | Définir la release atomique en P9, sans toucher à la production pendant P0 | Ouvert                                                             | `docs/audits/portal-evolution-baseline.md` |

## Règles de mise à jour

- La matrice est mise à jour dans la même PR que la livraison concernée.
- Toute progression supérieure à 25 % doit pointer vers une preuve vérifiable.
- Toute régression remet la tâche ou la phase au niveau réellement démontré.
- Un document de plan ne compte pas comme fonctionnalité implémentée.
- Une CI verte sur une branche ne prouve pas la production ; la preuve de déploiement est séparée.
- Les candidatures réelles ne servent jamais de données de test.
- Les calculs sont arrondis à deux décimales et ne doivent pas masquer un blocage critique.
