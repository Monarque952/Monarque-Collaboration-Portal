# Audit baseline — évolution du portail de collaboration

**Date de l’audit :** 1er janvier 2027, 19:43 UTC+02:00
**Dépôt :** `Monarque952/Monarque-Collaboration-Portal`
**Commit audité :** `2b37b3556e043eb5a7b3c6c2f231aae08a236f8b` (`origin/main`)
**Branche d’audit :** `codex/phase-0-baseline`
**Périmètre :** Phase 0 du plan d’évolution ; aucune modification du backend, de la base ou de la production.

## 1. Conclusion de décision

Le socle V1 existe réellement et fonctionne localement : l’API NestJS, PostgreSQL/Prisma, le portail Next.js, l’accès candidat, l’espace opérateur, Google Drive, les messages et les évaluations de base sont présents. Les tests API locaux passent, le typage passe et le build frontend passe.

Le système n’est toutefois pas encore prêt pour l’implémentation des évolutions métier sans travaux préalables. Les écarts les plus importants sont :

1. les transitions de statut ne sont pas définies ni imposées par un moteur serveur ;
2. les messages SMTP sont envoyés de manière synchrone, sans outbox, clé d’idempotence ni historique de tentatives ;
3. les demandes d’informations complémentaires et les révisions versionnées n’existent pas ;
4. l’évaluation actuelle est une invitation à des exercices, pas un moteur théorique chronométré et versionné ;
5. les fichiers ont une validation de base, mais pas encore de hash, analyse de contenu approfondie ni réconciliation Drive ;
6. la CI est rouge au contrôle de formatage sur le commit audité ;
7. la production est healthy, mais sa traçabilité de release n’est pas suffisamment atomique.

**Décision Phase 0 :** l’audit est suffisamment documenté pour cadrer P1, mais aucune migration métier ni activation de nouveau parcours ne doit être déployée avant résolution des décisions `D-001` à `D-004` et avant rétablissement d’une CI verte sur la branche de travail.

## 2. Sources et méthode

Les vérifications suivantes ont été réalisées dans le checkout isolé :

- `git fetch --prune origin` ;
- inspection de `package.json`, des workspaces et des scripts ;
- inventaire `rg --files` des applications, routes, tests, migrations et déploiement ;
- inspection de `apps/api/prisma/schema.prisma` et des 15 migrations ;
- inspection des contrôleurs NestJS et des services de candidatures, messages, évaluations, fichiers, santé et opérations ;
- matrice de compatibilité des statuts et périmètre Figma pour les verticales futures ;
- `npm ci` ;
- `npm run prisma:validate` avec une `DATABASE_URL` de validation non connectée ;
- `npm run prisma:generate` ;
- `npm run typecheck` ;
- `npm run test` ;
- `npm run build` ;
- `npm run validate` ;
- `npm audit --omit=dev --audit-level=high` ;
- `docker version`, `docker compose config` et inspection de l’état Compose local ;
- vérification production en lecture seule par `ssh kit-service` : Compose, santé HTTPS et métadonnées de release ;
- exécution GitHub Actions de la PR `#31` sur le commit `181c6a25e3edb5715715e43989a5b665ce05aba6`.

Les commandes n’ont pas affiché de secrets. Aucun fichier `.env` réel n’a été copié ou commité.

## 3. Architecture réelle

| Couche     | Réalité observée                                                                                                        | État                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Web        | Next.js 16.5.3, React 19, TypeScript, routes publiques, candidat et opérateur                                           | Présente                                                    |
| API        | NestJS 11, TypeScript, modules candidats, accès, fichiers, admin, communications, évaluations, opérations et brouillons | Présente                                                    |
| Données    | PostgreSQL via Prisma 6.19.3, 15 migrations (`0001` à `0015`)                                                           | Présente                                                    |
| Fichiers   | Google Drive configuré par OAuth derrière `GoogleDriveStorage`                                                          | Présente, ACL/confidentialité à vérifier indépendamment     |
| E-mail     | Nodemailer via SMTP, confirmation, accès et messages                                                                    | Présente, fiabilité à renforcer                             |
| Sessions   | Cookies HttpOnly candidat et opérateur, codes d’accès et révocation                                                     | Présente                                                    |
| Limitation | `RateLimitGuard` avec buckets en mémoire par IP/route                                                                   | Présente, non partagée                                      |
| Analytics  | Umami côté web et configuration de déploiement séparée                                                                  | Présente, preuve de production non reprise dans ce baseline |
| CI         | GitHub Actions : Prisma, format, typecheck, lint, test, build                                                           | Présente, actuellement non verte localement                 |

## 4. Routes réellement exposées

### API

- Santé : `/api/health`, `/api/health/ready` ;
- Candidat : création, statut public, espace, modification autorisée, retrait/suppression ;
- Brouillons : création, lecture et suppression ;
- Accès : demande de code, vérification et révocation ;
- Fichiers : upload, liste, téléchargement et suppression ;
- Admin : liste, fiche, téléchargement de fichier, statut et notes ;
- Communications : lecture candidat et envoi opérateur ;
- Évaluations : liste candidat, soumission, création d’invitation/template/observation côté admin ;
- Opérations : uploads échoués, communications échouées, nettoyage d’accès expirés et dossiers candidats à examiner pour rétention.

### Web

Les routes publiées dans le build sont notamment `/`, `/candidature`, `/parcours`, `/confidentialite`, `/cookies`, `/conditions-collaboration`, `/regles-portail`, `/utilisation-ia`, `/suivre-dossier`, `/espace-candidat`, `/interne` et `/interne/connexion`, ainsi que `robots.txt`, `sitemap.xml` et l’icône.

## 5. Matrice de capacité

### 5.1 Implémenté et vérifié dans ce baseline

- candidature ciblée/spontanée avec validation serveur ;
- typologie du profil, mode de collaboration, domaines et précisions transversales ;
- consentements obligatoires et versions de consentement ;
- brouillon côté serveur protégé par cookie opaque ;
- accès candidat par référence, e-mail/code et session HttpOnly ;
- isolation candidat par référence et identifiant côté API ;
- espace opérateur avec authentification et rôle réviseur/décideur ;
- lecture des candidatures, notes, historique, messages, fichiers et évaluations ;
- statut public ne renvoyant pas les champs privés ;
- upload Drive avec catégories, taille maximale de 10 Mo, normalisation de MIME et vérification de signatures de base ;
- conservation des uploads échoués pour visibilité opérationnelle ;
- templates d’évaluation, invitations, soumissions et observations ;
- messages visibles au candidat même après échec de livraison SMTP ;
- tests API locaux : **49 réussis, 0 échec, 0 ignoré** ;
- typecheck local : **réussi** ;
- build frontend local : **réussi** ;
- Prisma schema validation : **réussie** ;
- production en lecture seule : containers `web`, `api`, `postgres` healthy, portail HTTPS HTTP 200, `/api/health` HTTP 200 et `/api/health/ready` HTTP 200.

### 5.2 Implémenté mais incomplet

| Capacité              | Preuve                                                               | Écart                                                                                                                                          |
| --------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Transitions de statut | `AdminService.updateStatus`, `CandidateStatusHistory`                | seuls certains statuts finaux sont réservés au décideur ; aucune table/règle de transition ni contrôle de chemin n’existe                      |
| Messages officiels    | `CommunicationsService`, `CommunicationDelivery`                     | le message est persisté puis SMTP est appelé immédiatement ; absence d’outbox, idempotence, retry backoff et historique de tentatives          |
| Évaluations           | `AssessmentTemplate`, `AssessmentInvitation`, `AssessmentSubmission` | pas de banque de questions, tentative chronométrée, sélection équilibrée, score versionné ni workflow pratique complet                         |
| Fichiers              | `CandidateFilesService`, `GoogleDriveStorage`                        | pas de hash, état d’analyse, réconciliation automatique ou contrôle antivirus équivalent                                                       |
| Rate limiting         | `RateLimitGuard`                                                     | état mémoire non partagé entre instances et non durable                                                                                        |
| Production            | Compose distant et releases                                          | services sains, mais l’API et le web actifs ne sont pas issus d’un même répertoire/release et le checkout VPS principal est détaché et modifié |

### 5.3 Documenté mais non implémenté

- `CandidateRevision` ;
- `AdditionalInfoRequest` et `AdditionalInfoResponse` ;
- `StatusTransitionRule` ;
- `AssessmentAttempt` ;
- `QuestionBank`, `Question`, `QuestionOption`, `QuestionSelection` ;
- `PracticalAssignment`, `RepositorySubmission`, `VideoSubmission` ;
- `EvaluationReview`, `ScoreBreakdown`, `Decision` ;
- `NotificationJob`, `NotificationAttempt` et outbox transactionnelle ;
- workflow développeur GitHub/GitLab complet ;
- exercices structurés par domaine non développeur ;
- réconciliation PostgreSQL/Drive et runbook de restauration prouvé dans la CI.

### 5.4 À décider avant implémentation

- mapping définitif entre statuts actuels et statuts cibles ;
- règles exactes de notification et de rappel ;
- clé d’idempotence et politique de retry SMTP ;
- champs modifiables dans une révision candidat ;
- seuils, durée, nombre de tentatives et règles d’expiration des évaluations ;
- formats de soumission pour chaque domaine ;
- politique vidéo, consentement, rétention et suppression ;
- stratégie de release unique et preuve de synchronisation web/API ;
- plan de mise à niveau des dépendances vulnérables.

## 6. Vérifications locales exécutées

| Commande                                                          | Résultat                                                                                      |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `npm ci`                                                          | réussi ; 9 vulnérabilités npm signalées (4 modérées, 5 élevées)                               |
| `npm run prisma:validate --workspace @monarque-collaboration/api` | réussi avec `DATABASE_URL` fournie pour la commande                                           |
| `npm run prisma:generate --workspace @monarque-collaboration/api` | réussi                                                                                        |
| `npm run typecheck`                                               | réussi                                                                                        |
| `npm run test`                                                    | réussi : 49/49                                                                                |
| `npm run build`                                                   | réussi : routes Next.js générées                                                              |
| `npm run lint`                                                    | échec : formatage Prettier sur 57 fichiers API et 20 fichiers web                             |
| `npm run validate`                                                | échec au premier gate : formatage global sur 178 fichiers au commit de Phase 0                |
| GitHub Actions PR `#31`                                           | réussi : format, typecheck, lint, tests, migrations PostgreSQL et build                       |
| `docker compose -f docker-compose.dev.yml config --quiet`         | réussi                                                                                        |
| Compose production local                                          | non vérifiable : `.env.production` absent du checkout, conformément à la politique de secrets |

### Dépendances signalées

`npm audit --omit=dev --audit-level=high` signale notamment `nodemailer` (élevé), `deepmerge-ts`/`effect` via Prisma (élevé) et `uuid` (modéré), avec des corrections qui peuvent introduire des changements majeurs. Les PR Dependabot doivent être traitées dans des PR séparées, jamais par un `audit fix --force` non contrôlé.

Le contrôle local Windows signale 178 fichiers, tandis que le même workflow GitHub Actions passe sur Ubuntu avec `All matched files use Prettier code style!`. Cette divergence d’environnement est conservée comme point de diagnostic ; la preuve CI de référence est le run GitHub de la PR `#31`.

## 7. Vérification production en lecture seule

La commande distante a établi :

- hôte : `srv1659372` ;
- `web`, `api` et `postgres` : healthy ;
- `https://partners.monarquegrp.com/` : HTTP 200 ;
- `/api/health` : HTTP 200 ;
- `/api/health/ready` : HTTP 200 ;
- `origin/main` distant : `2b37b3556e043eb5a7b3c6c2f231aae08a236f8b`.

L’écart de traçabilité est réel :

- API active : release `df68eda`, issue du 26 décembre 2026 ;
- web actif : release `a559a5b`, issue du 27 décembre 2026 ;
- checkout source `/opt/monarque-collaboration-portal` : `d46a953`, détaché et modifié ;
- les labels Docker indiquent deux répertoires de release actifs différents.

Ces commits sont des ancêtres de `origin/main`, et les changements intervenus après `df68eda` sont principalement côté web et documentation. Cela ne prouve cependant pas une release atomique ni une procédure de déploiement reproductible. La résolution est planifiée en P9 ; aucune action corrective n’a été effectuée pendant cet audit.

## 8. Risques classés

| ID    | Risque                                                       | Sévérité        | Phase de traitement        |
| ----- | ------------------------------------------------------------ | --------------- | -------------------------- |
| F0-01 | La CI de référence échoue au formatage                       | Haute           | P0/P9                      |
| F0-02 | Production non atomique et checkout VPS détaché/modifié      | Haute           | P9                         |
| F0-03 | Transitions de statut permissives                            | Haute           | P1                         |
| F0-04 | Message SMTP synchrone et non idempotent                     | Haute           | P3                         |
| F0-05 | Absence de demandes/révisions versionnées                    | Haute           | P2                         |
| F0-06 | Évaluations non théoriques et non chronométrées côté serveur | Haute           | P4                         |
| F0-07 | Fichiers sans hash/réconciliation/scan approfondi            | Moyenne à haute | P7                         |
| F0-08 | Rate limit non partagé                                       | Moyenne         | P9 ou avant multi-instance |
| F0-09 | Vulnérabilités de dépendances signalées                      | Haute           | PR dépendances dédiée      |
| F0-10 | Backup/restore et réconciliation Drive non prouvés dans CI   | Haute           | P9                         |

## 9. Décision de passage

**P0 est documentée et vérifiable.** La CI de la PR `#31` est verte sur le commit audité par GitHub Actions. La Phase 1 peut être cadrée dans une branche dédiée depuis `origin/main`, mais son implémentation reste bloquée jusqu’à la validation des décisions et des gates métier ci-dessous. Il faut :

- ne pas déployer de nouvelle migration avant validation du mapping des statuts ;
- conserver la production en l’état ;
- conserver la preuve CI GitHub de la PR `#31` et résoudre la divergence du contrôle local avant d'introduire une modification de formatage ;
- ne pas déclarer la production synchronisée tant que la release web/API n’est pas atomique ;
- résoudre les décisions ouvertes `D-001` à `D-004` dans `docs/decisions-open.md`.

Les livrables complémentaires de P0 sont décrits dans `docs/audits/portal-status-compatibility-matrix.md` et `docs/audits/portal-evolution-figma-perimeter.md`. La matrice de suivi est mise à jour à **47 % pour P0** dans la branche d’audit : les livrables sont présents, mais la preuve de revue/CI n’est pas disponible, la sauvegarde-restauration n’est pas prouvée et le formatage global reste en échec sur 178 fichiers. La phase n’atteindra 100 % qu’après fusion, CI post-fusion et conservation de la preuve de livraison.
