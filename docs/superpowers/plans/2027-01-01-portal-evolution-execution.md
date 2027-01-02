# MonarQue Collaboration Portal — Plan d’exécution détaillé

> **Pour les agents d’exécution :** utiliser `superpowers:executing-plans` ou `superpowers:subagent-driven-development` pour exécuter ce plan tâche par tâche. Chaque tâche doit être vérifiée avant de passer à la suivante.

**Objectif :** transformer le plan maître d’évolution du portail en un programme exécutable, mesurable et réversible, capable de faire évoluer le backend, les intégrations, les évaluations et les interfaces sans casser les candidatures existantes ni la production.

**Architecture :** PostgreSQL reste la source des données structurées, Google Drive reste le stockage documentaire privé, l’API NestJS porte les règles métier et le frontend Next.js consomme exclusivement les contrats API validés. Chaque verticale est livrée d’abord côté backend, puis conçue dans Figma, puis intégrée au frontend et vérifiée de bout en bout.

**Stack :** TypeScript, NestJS, Prisma, PostgreSQL, Next.js, Google Drive, SMTP Hostinger, Docker Compose, GitHub Actions, Figma.

**Spécification de référence :** `docs/codex-execution-master-plan.md`, `docs/codex-phase-checklists.md`, `docs/functional-runtime-audit.md`, `docs/decisions-log.md`.

## Contraintes globales

- Aucun code de nouvelle fonctionnalité ne commence avant l’audit de référence de la Phase 0.
- Aucune migration ne doit écraser silencieusement une donnée ou modifier un statut historique sans stratégie de compatibilité.
- Le backend et le contrat API sont validés avant le frontend de la verticale correspondante.
- Chaque nouvelle interface et chaque nouvel état sont validés dans Figma avant intégration frontend.
- Les exercices candidats sont fictifs, isolés et non réutilisables dans un produit MonarQue Group.
- L’IA peut assister l’analyse, mais ne prend jamais seule une décision finale.
- Les notes internes, scores internes, secrets et détails des projets ne sont jamais exposés au candidat.
- Aucun secret ne doit être écrit dans Git, les logs, les captures de tests ou les erreurs HTTP.
- Les fichiers candidats restent privés et ne sont pas stockés sur le disque applicatif du VPS.
- Une phase n’est considérée terminée qu’après tests, CI verte, documentation, fusion et validation post-fusion.
- Une branche fusionnée et vérifiée est supprimée après conservation de la preuve de livraison.
- Les données de test et les candidatures synthétiques doivent être identifiables et supprimables sans toucher aux candidatures réelles.

## Méthode de pilotage

Le document maître définit la direction. Ce document définit l’exécution. La matrice `docs/portal-evolution-tracking-matrix.md` est la source de vérité du pourcentage d’avancement.

Une verticale suit toujours cet ordre :

1. clarifier les décisions métier et les règles de permission ;
2. auditer le code existant concerné ;
3. définir le modèle de données et les contrats API ;
4. implémenter le backend et ses tests ;
5. vérifier la compatibilité et les migrations ;
6. concevoir les écrans et états dans Figma ;
7. faire valider la version Figma ;
8. intégrer le frontend ;
9. exécuter les parcours E2E et les tests responsive/accessibilité ;
10. déployer progressivement et vérifier la production ;
11. documenter la décision et fermer la phase.

Figma n’est donc pas reporté à la fin du programme. La Phase 8 est uniquement la consolidation visuelle, l’harmonisation et la revue globale des écrans déjà validés verticalement.

## Carte des fichiers et responsabilités

Ces chemins sont les points d’entrée connus au moment de la préparation. La Phase 0 doit confirmer les chemins exacts avant toute modification et compléter les chemins de tests propres à chaque module.

| Zone           | Fichiers/modules de référence                                  | Responsabilité                                              |
| -------------- | -------------------------------------------------------------- | ----------------------------------------------------------- |
| Données        | `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/` | Modèles, contraintes et migrations                          |
| Candidatures   | `apps/api/src/candidates/`                                     | Candidature, accès candidat, brouillons et révisions        |
| Administration | `apps/api/src/admin/`                                          | Permissions opérateur, lecture et transitions               |
| Communications | `apps/api/src/communications/`                                 | Messages, SMTP, outbox et livraisons                        |
| Évaluations    | `apps/api/src/assessments/`                                    | Invitations, questions, tentatives et soumissions           |
| Fichiers       | `apps/api/src/files/`                                          | Validation, métadonnées, Drive et réconciliation            |
| Opérations     | `apps/api/src/operations/`                                     | Santé, exploitation, audit et contrôles transversaux        |
| Frontend       | `apps/web/`                                                    | Parcours publics, candidat et interfaces validées par Figma |
| CI             | `.github/workflows/ci.yml`                                     | Vérifications automatiques et gates de fusion               |
| Documentation  | `docs/`, `docs/superpowers/plans/`                             | Décisions, audits, preuves et exécution                     |

Chaque phase doit annoncer précisément les fichiers modifiés dans sa PR. Une restructuration de modules n’est autorisée que si elle est justifiée par l’audit et couverte par une non-régression.

## Niveaux de progression

Le pourcentage n’est jamais estimé à partir d’une impression.

- **0 % — non commencé :** aucun livrable vérifiable.
- **25 % — cadré :** périmètre, décisions, risques et fichiers concernés validés dans la documentation.
- **50 % — développé :** code ou livrable principal présent dans une branche, mais la preuve complète n’est pas encore disponible.
- **75 % — vérifié :** tests ciblés, revue de sécurité et CI de la PR réussis.
- **100 % — livré :** PR fusionnée, CI post-fusion verte, documentation à jour, preuve de déploiement ou de non-régression disponible et branche supprimée.

Une tâche bloquée ne peut pas être comptée comme terminée. Une phase ne peut pas être marquée à 100 % si un de ses critères de sortie obligatoires est en échec.

## Ordre optimisé des phases

| Phase     | Priorité | Poids programme | Finalité                                                                  |
| --------- | -------: | --------------: | ------------------------------------------------------------------------- |
| P0        | Critique |            10 % | Audit de référence, décisions, matrice et préparation des preuves         |
| P1        | Critique |            14 % | Modèle métier, compatibilité et moteur de transitions                     |
| P2        | Critique |            11 % | Demandes d’informations, révisions et modifications contrôlées            |
| P3        | Critique |            15 % | Messages officiels, outbox SMTP et notifications idempotentes             |
| P4        |    Haute |            12 % | Banque de questions et évaluation théorique chronométrée                  |
| P5        |    Haute |            12 % | Parcours développeur et exercice pratique isolé                           |
| P6        |  Moyenne |             8 % | Parcours d’évaluation des domaines non développeurs                       |
| P7        |    Haute |             8 % | Fichiers avancés, vidéo privée, consentements et réconciliation Drive     |
| P8        |  Moyenne |             4 % | Consolidation Figma, cohérence responsive et intégration visuelle globale |
| P9        | Critique |             6 % | Durcissement, E2E, restauration, performance et ouverture contrôlée       |
| **Total** |          |       **100 %** |                                                                           |

P3 est volontairement placé avant les évaluations : une invitation, une demande d’information ou une décision ne doit jamais dépendre d’un système de notification fragile.

---

## Phase 0 — Audit de référence et gouvernance

**Objectif :** savoir exactement ce qui existe, ce qui fonctionne, ce qui est incomplet et ce qui doit être décidé avant toute migration.

**Dépendances :** aucune.

**Livrables :**

- `docs/audits/portal-evolution-baseline.md` ;
- `docs/decisions-open.md` ;
- `docs/portal-evolution-tracking-matrix.md` ;
- inventaire des routes, modèles, migrations, tests, workflows et intégrations ;
- matrice de compatibilité des statuts et candidatures existantes ;
- liste des preuves manquantes en production ;
- périmètre Figma par verticale.

**Tâches :**

- [ ] P0.1 — inspecter l’architecture réelle, les scripts, routes, modules API, pages frontend et dépendances ;
- [ ] P0.2 — comparer le schéma Prisma, les migrations et le workflow cible ;
- [ ] P0.3 — auditer l’authentification candidat/opérateur, les permissions et les accès fichiers ;
- [ ] P0.4 — auditer Google Drive, SMTP, erreurs, tentatives, rate limiting et logs ;
- [ ] P0.5 — inventorier les tests actuels et leurs limites, sans confondre smoke HTTP et E2E authentifié ;
- [ ] P0.6 — vérifier Docker, variables d’environnement, sauvegarde, restauration et déploiement ;
- [ ] P0.7 — classer chaque capacité : implémentée/testée, incomplète, documentée/non implémentée, à décider, hors périmètre ;
- [ ] P0.8 — ouvrir les décisions non résolues au lieu d’inventer des règles ;
- [ ] P0.9 — créer la matrice de suivi et enregistrer le point de départ à 0 % ;
- [ ] P0.10 — publier une décision de go/no-go pour P1.

**Tests et preuves :** commandes d’inventaire, résultats de CI disponibles, preuves de santé, rapport de sauvegarde/restauration si disponible, rapport de compatibilité et absence de secret dans les artefacts.

**Critères de sortie :** aucune ambiguïté critique non documentée, aucun risque de migration ignoré, aucun nouveau code métier commencé, matrice validée et Phase 1 découpée en tâches exécutables.

**Blocage obligatoire :** si la production, les candidatures existantes ou les migrations ne sont pas suffisamment observables, on reste en P0.

## Phase 1 — Modèle métier et moteur de transitions

**Objectif :** rendre le cycle de vie d’une candidature explicite, compatible et contrôlé côté serveur.

**Dépendances :** P0 validée.

**Fichiers/modules à traiter après audit :** schéma Prisma, migrations, module candidatures, module admin, module audit, DTO/contrats API, tests d’autorisation et tests de transitions.

**Tâches :**

- [ ] P1.1 — arrêter le vocabulaire officiel des statuts et mapper les statuts historiques sans perte d’information ;
- [ ] P1.2 — définir les transitions autorisées, les rôles autorisés et les motifs obligatoires ;
- [ ] P1.3 — créer le service serveur de transition avec validation atomique et historique immuable ;
- [ ] P1.4 — versionner les règles de transition et journaliser la règle appliquée ;
- [ ] P1.5 — rendre les décisions finales explicitement humaines et historisées ;
- [ ] P1.6 — ajouter les tests positifs, négatifs, concurrents et idempotents ;
- [ ] P1.7 — vérifier la compatibilité avec les candidatures existantes et la lecture opérateur ;
- [ ] P1.8 — publier le contrat API et la documentation de migration ;
- [ ] P1.9 — préparer les écrans Figma des statuts, erreurs et confirmations, sans coder le frontend avant validation.

**Critères de sortie :** aucune transition interdite n’est possible par l’API, chaque transition critique laisse une trace, les anciennes candidatures restent lisibles, les tests de permission et de concurrence passent.

## Phase 2 — Informations complémentaires et révisions candidat

**Objectif :** demander et recevoir des informations supplémentaires sans créer une nouvelle candidature ni écraser l’historique.

**Dépendances :** P1 validée.

**Modèles cibles à confirmer en P0 :** `AdditionalInfoRequest`, `AdditionalInfoResponse`, `CandidateRevision`, versionnement contrôlé des fichiers et événements d’audit.

**Tâches :**

- [ ] P2.1 — définir les types de demandes, contraintes, échéances, obligations et motifs de clôture ;
- [ ] P2.2 — modéliser les demandes, réponses, versions et états ;
- [ ] P2.3 — limiter côté serveur les champs et fichiers modifiables par le candidat ;
- [ ] P2.4 — implémenter création, relance, réponse, soumission, expiration et clôture ;
- [ ] P2.5 — empêcher doublons, modifications de statut ou accès à une autre candidature ;
- [ ] P2.6 — ajouter confirmation candidat et historique opérateur ;
- [ ] P2.7 — écrire tests de permissions, expiration, double soumission, reprise et upload ;
- [ ] P2.8 — concevoir puis faire valider dans Figma les états opérateur/candidat ;
- [ ] P2.9 — intégrer le frontend seulement après validation du contrat et de Figma.

**Critères de sortie :** une demande complète peut être créée, répondue, relancée et clôturée ; l’ancienne valeur reste auditée ; aucune réponse ne crée une candidature parallèle.

## Phase 3 — Messages officiels, outbox SMTP et notifications

**Objectif :** rendre les communications fiables même en cas d’indisponibilité ou d’échec temporaire du SMTP.

**Dépendances :** P1 validée ; P2 nécessaire pour les notifications de demandes complémentaires.

**Modèles cibles à confirmer en P0 :** `NotificationJob`, `NotificationAttempt`, clé d’idempotence, templates versionnés et état de livraison.

**Tâches :**

- [x] P3.1 — reproduire et diagnostiquer l’incident 503 avant de déclarer le correctif ;
- [x] P3.2 — définir la politique des événements notifiables et silencieux ;
- [x] P3.3 — séparer l’enregistrement du message de son transport SMTP ;
- [x] P3.4 — créer l’outbox transactionnelle et la clé d’idempotence ;
- [x] P3.5 — implémenter worker, backoff limité, état d’échec et reprise manuelle ;
- [x] P3.6 — enregistrer chaque tentative sans secret ni contenu excessif ;
- [x] P3.7 — fournir au candidat un message visible et un lien sécurisé ;
- [x] P3.8 — ajouter les tests SMTP simulés, panne, reprise, doublon et concurrence ;
- [x] P3.9 — créer les templates et états d’interface des communications ; Figma reste non bloquant ;
- [x] P3.10 — intégrer le frontend existant aux états réels sans attendre Figma.

**Critères de sortie :** un message ne disparaît jamais à cause d’un SMTP indisponible, il n’est jamais envoyé deux fois pour le même événement, l’opérateur peut voir et relancer un échec, le candidat voit le message enregistré.

**Blocage obligatoire :** aucun parcours d’évaluation ne doit être activé si les invitations et décisions ne disposent pas de cette fiabilité minimale.

## Phase 4 — Banque de questions et évaluation théorique

**Objectif :** proposer une évaluation théorique équitable, versionnée et chronométrée côté serveur.

**Dépendances :** P1 et P3 validées.

**Tâches :**

- [ ] P4.1 — définir la taxonomie compétences/niveaux/difficultés par domaine ;
- [ ] P4.2 — définir le workflow de revue et de publication de la banque ;
- [ ] P4.3 — modéliser banque, questions, options, sélections, invitation et tentative ;
- [ ] P4.4 — implémenter sélection aléatoire équilibrée et versionnement ;
- [ ] P4.5 — implémenter durée globale, durée par question, expiration et reprise contrôlée côté serveur ;
- [ ] P4.6 — protéger corrigé et réponses jusqu’à la décision prévue ;
- [ ] P4.7 — ajouter score, seuil, version et événements d’audit ;
- [ ] P4.8 — tester non-répétition excessive, équilibre, expiration, réponses vides et tentative unique ;
- [ ] P4.9 — concevoir et valider Figma pour invitation, test, expiration, succès et échec ;
- [ ] P4.10 — intégrer le frontend après validation.

**Critères de sortie :** la durée et l’expiration sont garanties côté serveur, les sélections sont équilibrées, les réponses ne sont pas exposées prématurément, le score est rattaché à une version de banque.

## Phase 5 — Parcours développeur et exercice pratique

**Objectif :** évaluer la capacité réelle à construire, expliquer, tester et corriger un travail fictif sans réutiliser le code interne.

**Dépendances :** P4 validée ; P3 indispensable pour les invitations et échéances.

**Tâches :**

- [ ] P5.1 — définir les niveaux et compétences évalués par exercice ;
- [ ] P5.2 — produire un énoncé fictif, isolé, sans nom, code ou donnée MonarQue Group ;
- [ ] P5.3 — définir la partie sans IA, la partie avec IA éventuelle et la déclaration obligatoire ;
- [ ] P5.4 — préparer le dépôt GitHub/GitLab dédié, sans secret ni piège ;
- [ ] P5.5 — modéliser invitation, échéance, lien de dépôt, branche/ref, fichier, déclaration et hash ;
- [ ] P5.6 — implémenter soumission, version, contrôle de lien et statut de revue ;
- [ ] P5.7 — définir la grille de défense, modification imprévue et compréhension ;
- [ ] P5.8 — tester dépôt inaccessible, échéance, double soumission, lien modifié et absence de secret ;
- [ ] P5.9 — concevoir et valider Figma du parcours ;
- [ ] P5.10 — intégrer le frontend et exécuter un parcours synthétique complet.

**Critères de sortie :** le résultat reste un exercice d’évaluation et ne devient pas du travail de production gratuit ; la soumission est traçable ; l’usage de l’IA est déclaré ; l’évaluation finale reste humaine.

## Phase 6 — Évaluations des autres domaines

**Objectif :** couvrir les profils non développeurs avec des exercices proportionnés et spécifiques.

**Dépendances :** P4 validée ; P5 peut servir de modèle sans imposer GitHub/GitLab aux autres profils.

**Tâches :**

- [ ] P6.1 — définir les compétences et livrables par domaine ;
- [ ] P6.2 — créer les exercices fictifs et critères de revue ;
- [ ] P6.3 — configurer les formats, échéances et pièces attendues ;
- [ ] P6.4 — implémenter la configuration sans dupliquer la logique métier ;
- [ ] P6.5 — tester les parcours par domaine et les pièces non pertinentes ;
- [ ] P6.6 — concevoir et valider les écrans et messages spécifiques ;
- [ ] P6.7 — intégrer, tester et documenter les parcours.

**Critères de sortie :** chaque domaine publié possède un exercice, une règle d’évaluation, un chemin de soumission et une communication claire ; aucun candidat ne reçoit une contrainte technique sans rapport avec son profil.

## Phase 7 — Fichiers avancés, vidéo privée et réconciliation Drive

**Objectif :** sécuriser les pièces, les livrables et les éventuelles vidéos tout en garantissant la cohérence PostgreSQL/Google Drive.

**Dépendances :** P2, P3 et les parcours d’évaluation concernés.

**Tâches :**

- [ ] P7.1 — définir catégories, extensions, MIME réel, taille, nom normalisé et hash ;
- [ ] P7.2 — définir l’état d’analyse/validation d’un fichier et la politique d’échec ;
- [ ] P7.3 — implémenter métadonnées, déduplication contrôlée et audit ;
- [ ] P7.4 — implémenter réconciliation et reprise Google Drive ;
- [ ] P7.5 — définir vidéo, consentement séparé, durée, taille, rétention et accès ;
- [ ] P7.6 — tester panne Drive, fichier partiellement téléversé, doublon, accès privé et restauration ;
- [ ] P7.7 — concevoir et valider Figma des états upload, reprise, refus et expiration ;
- [ ] P7.8 — intégrer le frontend et exécuter des uploads réels synthétiques.

**Critères de sortie :** aucun lien de fichier n’est public, toute incohérence Drive est détectable et récupérable, les vidéos restent privées, les contraintes sont affichées avant dépôt.

## Phase 8 — Consolidation Figma, responsive et cohérence d’interface

**Objectif :** harmoniser toutes les interfaces validées verticalement et vérifier leur cohérence globale.

**Dépendances :** verticales backend et Figma correspondantes terminées.

**Tâches :**

- [ ] P8.1 — centraliser les liens/versionnements Figma de chaque verticale ;
- [ ] P8.2 — vérifier design tokens, typographie, logos, icônes et palette MonarQue Group ;
- [ ] P8.3 — vérifier tous les parcours desktop, tablette et mobile ;
- [ ] P8.4 — vérifier chargement, vide, erreur, expiration, succès et permissions ;
- [ ] P8.5 — vérifier navigation partageable, URLs, retour arrière et reprise ;
- [ ] P8.6 — exécuter audit accessibilité et contenu ;
- [ ] P8.7 — comparer les écrans implémentés aux frames Figma validées ;
- [ ] P8.8 — corriger uniquement les écarts validés et documenter les exceptions.

**Critères de sortie :** aucune route couverte ne possède un état critique non conçu, les interfaces restent utilisables aux tailles échantillonnées, les écarts Figma sont soit corrigés soit explicitement acceptés.

## Phase 9 — Durcissement, preuve de production et ouverture contrôlée

**Objectif :** démontrer que le système est exploitable avant une ouverture ou une extension officielle.

**Dépendances :** P1 à P8 selon le périmètre activé.

**Tâches :**

- [ ] P9.1 — compléter CI : format, typecheck, lint, unit, integration PostgreSQL, build et migrations ;
- [ ] P9.2 — ajouter smoke HTTP, permissions négatives, expiration, idempotence et notifications ;
- [ ] P9.3 — vérifier secrets, dépendances, OpenAPI, limites de fichiers et non-exposition ;
- [ ] P9.4 — exécuter sauvegarde puis restauration PostgreSQL ;
- [ ] P9.5 — exécuter réconciliation Drive contrôlée ;
- [ ] P9.6 — exécuter tests E2E avec données synthétiques et suppression contrôlée ;
- [ ] P9.7 — vérifier charge raisonnable, temps de réponse et erreurs externes ;
- [ ] P9.8 — préparer runbook, rollback, contacts et procédure d’incident ;
- [ ] P9.9 — effectuer validation production non destructive ;
- [ ] P9.10 — produire la décision d’ouverture et archiver toutes les preuves.

**Critères de sortie :** tous les tests requis passent, la restauration est prouvée, les scénarios d’erreur sont récupérables, aucun secret n’est exposé, les données synthétiques sont supprimées et la décision d’ouverture est explicite.

## Gouvernance Git et CI

Pour chaque phase :

1. partir d’un `origin/main` vérifié après avoir préservé tout travail local existant ;
2. créer une branche dédiée, par exemple `monarque/phase-3-notification-outbox` ;
3. écrire ou mettre à jour l’ADR et la documentation de phase ;
4. réaliser le backend et les tests avant le frontend ;
5. joindre les preuves dans la PR ;
6. exécuter la CI complète ;
7. corriger tous les échecs ;
8. fusionner uniquement sur CI verte et tête de PR vérifiée ;
9. vérifier le commit de fusion et la CI post-fusion ;
10. supprimer la branche devenue inutile ;
11. mettre à jour la matrice et le journal des décisions.

Le checkout local actuellement utilisé est une ancienne branche supprimée du dépôt distant et contient des modifications non commitées. Il doit être préservé et traité séparément avant la création de la première branche d’exécution depuis `origin/main`.

## Définition globale de terminé

Le programme est terminé uniquement lorsque :

- toutes les phases nécessaires sont à 100 % dans la matrice ;
- les statuts et migrations sont compatibles avec les candidatures existantes ;
- les notifications et messages sont idempotents et récupérables ;
- les évaluations sont versionnées, serveur-contrôlées et explicables ;
- les exercices sont isolés et non réutilisables en production ;
- les fichiers et vidéos sont privés et réconciliables ;
- le frontend correspond aux versions Figma validées ;
- la CI couvre les risques critiques ;
- la sauvegarde et la restauration ont été exécutées avec succès ;
- la production a été vérifiée sans données de test résiduelles ;
- la documentation et le runbook sont à jour ;
- toutes les branches fusionnées et inutiles ont été supprimées.
