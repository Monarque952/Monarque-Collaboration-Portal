# Plan maître d’exécution Codex — évolution du portail de collaboration

> **Statut :** référence d’exécution proposée — 1er janvier 2027  
> **Dépôt :** `Monarque952/Monarque-Collaboration-Portal`  
> **Branche de préparation :** `codex/portal-evolution-master-plan`

Ce document transforme les décisions déjà validées dans le dépôt en plan de travail directement exploitable par Codex. Il complète notamment `docs/decisions-log.md`, `docs/evaluation-framework.md`, `docs/assessment-tracks.md`, `docs/ai-use-policy.md`, `docs/development-plan.md` et `docs/functional-runtime-audit.md`.

L’exécution détaillée, les tâches pondérées et les critères de preuve se trouvent dans `docs/superpowers/plans/2027-01-01-portal-evolution-execution.md`. L’état d’avancement est suivi dans `docs/portal-evolution-tracking-matrix.md`, et les décisions non résolues dans `docs/decisions-open.md`.

## 1. Règles non négociables

1. **Audit avant implémentation.** Codex ne commence pas une migration ou une nouvelle fonctionnalité avant d’avoir vérifié le code réel, les routes, les migrations, les tests, les workflows CI, les intégrations Google Drive/SMTP et l’état de production.
2. **Figma avant frontend.** Toute nouvelle interface, tout nouvel état et toute modification visuelle doivent d’abord être conçus et validés dans Figma. Le frontend matérialise ensuite cette version identifiée.
3. **Pas de travail de production déguisé.** Les exercices candidats doivent être synthétiques, isolés et non réutilisables dans MonarQue Connect, ShuleOps ou un autre produit. Aucun code candidat ne doit être intégré à un produit de MonarQue Group.
4. **Pas de pièges cachés.** Le dépôt d’évaluation ne doit pas contenir de mécanisme trompeur, d’instruction cachée ou de télémétrie non annoncée. L’évaluation de l’IA se fait par déclaration, compréhension, défense orale et modification contrôlée.
5. **L’IA n’est jamais un décideur final.** Les automatisations peuvent filtrer, signaler, calculer et recommander ; la décision finale reste humaine et historisée.
6. **Confidentialité par défaut.** Les détails des projets internes, les notes, les scores et les observations internes ne sont jamais exposés à un candidat.
7. **Minimalité des données.** La caméra, le microphone, le partage d’écran, les frappes clavier et les données biométriques ne sont pas collectés par défaut. Une éventuelle défense en direct doit être annoncée, limitée et consentie séparément.
8. **Aucun secret dans Git.** Les secrets SMTP, Google, PostgreSQL, session et administration restent dans l’environnement de déploiement.
9. **Une phase = une livraison vérifiable.** Chaque phase doit avoir ses tests, sa documentation, ses critères de sortie et une pull request dédiée.
10. **Aucune fusion si la CI échoue.** Les branches fusionnées et devenues inutiles doivent être supprimées après validation.

## 2. Résultat attendu

Le portail doit permettre, de bout en bout :

- de recevoir une candidature spontanée ou ciblée ;
- de conserver une identité candidate et l’historique de ses candidatures ;
- de demander des informations ou documents supplémentaires ;
- de permettre au candidat de modifier les éléments autorisés ou de répondre directement à une demande ;
- d’envoyer les messages officiels dans l’espace candidat et par e-mail ;
- de notifier seulement les changements de statut qui le nécessitent ;
- de proposer un parcours d’évaluation adapté au domaine ;
- de faire passer un test théorique chronométré avant le test pratique ;
- de distribuer des questions aléatoires mais équilibrées depuis une grande banque ;
- d’attribuer un test technique avec une échéance ;
- de recevoir un lien GitHub/GitLab ou un fichier autorisé selon le type d’épreuve ;
- de recevoir une vidéo de présentation après les évaluations ;
- de donner à l’équipe interne une vue fiable, auditable et exploitable ;
- de conserver PostgreSQL comme source des données structurées et Google Drive privé comme stockage documentaire.

## 3. Décisions produit à conserver

### 3.1 Positionnement

MonarQue Collaboration est un réseau de collaborateurs et de partenaires, pas un portail de recrutement salarié classique. La communication doit présenter les voies possibles de collaboration et de rémunération selon un accord écrit applicable au rôle, sans transformer le portail en promesse automatique de salaire.

Le portail ne publie pas les détails de MonarQue Connect ou de ShuleOps. Ces informations sont transmises uniquement au moment approprié et selon le profil.

### 3.2 Périmètre humain

La chaîne de valeur couverte comprend notamment :

- développement frontend et backend ;
- produit, analyse métier et architecture ;
- UI/UX, QA, sécurité, infrastructure et documentation ;
- support, formation et déploiement ;
- marketing, communication, partenariats et opérations ;
- commercial et prospection.

La cible initiale indicative est de retenir jusqu’à deux profils backend, deux profils frontend et trois à quatre profils commerciaux, sans en faire une règle automatique : la qualité et les besoins réels priment sur un quota.

### 3.3 Accès candidat

- Aucun mot de passe permanent.
- Accès par référence et code ou lien sécurisé envoyé par e-mail.
- Expiration, limitation des tentatives, révocation et journalisation.
- Affichage du statut général, des prochaines étapes, des messages et des évaluations accessibles.
- Aucune note interne, grille interne ou comparaison avec d’autres candidats.

### 3.4 Canaux

- E-mail : canal officiel et prioritaire.
- Telegram : canal secondaire facultatif.
- Téléphone : dernier recours.
- WhatsApp : non utilisé pour le processus officiel.

## 4. Audit obligatoire avant tout code

Codex doit produire un audit versionné, par exemple `docs/audits/portal-evolution-baseline.md`, avant de coder les nouvelles fonctions.

L’audit doit couvrir :

### Dépôt et architecture

- arborescence réelle des applications ;
- scripts package et versions ;
- modules API et routes existantes ;
- pages et composants frontend ;
- schéma Prisma, migrations et contraintes ;
- modèle d’authentification candidat et opérateur ;
- intégration Google Drive/Sheets ;
- intégration SMTP ;
- validation, rate limiting, logs et gestion d’erreurs ;
- Docker Compose et configuration de production.

### Fonctionnel existant

- candidature et brouillon ;
- pièces jointes ;
- accès candidat ;
- espace candidat ;
- espace interne ;
- statuts ;
- messages ;
- évaluations déjà présentes ;
- suppression, retrait, archivage et conservation ;
- doublons et historique candidat.

### Qualité et exploitation

- workflows GitHub Actions réellement exécutés ;
- couverture et limites des tests ;
- smoke tests HTTP ;
- sauvegardes/restauration ;
- réconciliation PostgreSQL/Drive ;
- erreurs SMTP et reprise ;
- conformité des variables d’environnement ;
- risques de rupture de compatibilité avec les candidatures existantes.

L’audit doit distinguer clairement :

- **déjà implémenté et testé** ;
- **implémenté mais incomplet** ;
- **documenté mais non implémenté** ;
- **à décider** ;
- **hors périmètre V1.1**.

Aucune fonctionnalité ne doit être déclarée terminée sur la seule base d’un document.

## 5. Workflow cible et filtres

Les noms exacts des statuts doivent être confirmés après l’audit, mais le workflow cible est :

`RECEIVED` → `PRE_SCREENING` → `INFO_REQUIRED` → `INFO_RECEIVED` → `THEORY_INVITED` → `THEORY_FAILED` ou `THEORY_PASSED` → `PRACTICAL_INVITED` → `PRACTICAL_SUBMITTED` → `DEFENSE_REQUIRED` → `UNDER_FINAL_REVIEW` → `ACCEPTED`, `WAITLISTED` ou `REJECTED`.

Statuts transversaux possibles : `WITHDRAWN`, `DUPLICATE`, `EXPIRED`, `ARCHIVED`.

### Règles de passage

- **RECEIVED → PRE_SCREENING :** dossier techniquement enregistré, consentements présents, e-mail vérifié ou incident documenté.
- **PRE_SCREENING → INFO_REQUIRED :** information indispensable absente, incohérence nécessitant clarification ou document réellement utile manquant.
- **INFO_REQUIRED → INFO_RECEIVED :** toutes les demandes ouvertes ont reçu une réponse exploitable ou ont été clôturées par un opérateur avec justification.
- **INFO_RECEIVED → THEORY_INVITED :** profil admissible pour le domaine et informations suffisantes.
- **THEORY_INVITED → THEORY_PASSED :** score au-dessus du seuil configuré, durée et intégrité minimale respectées, aucune règle éliminatoire déclenchée.
- **THEORY_PASSED → PRACTICAL_INVITED :** capacité théorique suffisante et capacité disponible pour poursuivre.
- **PRACTICAL_SUBMITTED → DEFENSE_REQUIRED :** soumission reçue, contrôles techniques terminés et revue humaine requise.
- **DEFENSE_REQUIRED → UNDER_FINAL_REVIEW :** défense effectuée ou décision motivée de dispense.
- **UNDER_FINAL_REVIEW → ACCEPTED/WAITLISTED/REJECTED :** décision humaine, justification obligatoire, notification appropriée.
- **THEORY_FAILED, PRACTICAL_FAILED ou REJECTED :** notification claire et possibilité de repostuler selon la politique publiée.

Un seuil automatique peut arrêter un parcours, mais il ne doit pas rejeter silencieusement un dossier : l’événement, la règle et la version de la règle doivent être journalisés.

## 6. Demandes d’informations supplémentaires

L’opérateur doit pouvoir créer une demande structurée contenant :

- titre et explication ;
- liste des réponses ou documents attendus ;
- caractère obligatoire ou facultatif ;
- date limite ;
- pièces acceptées et taille maximale ;
- statut de la demande ;
- message candidat ;
- historique des relances.

Le candidat doit pouvoir :

- consulter la demande dans son espace ;
- répondre par champ structuré ;
- ajouter un fichier dans la catégorie demandée ;
- modifier les données autorisées de sa candidature ;
- soumettre la réponse ;
- recevoir une confirmation ;
- voir ce qui reste à compléter.

Toute modification doit créer une version ou un événement d’audit. Les anciennes valeurs importantes ne doivent pas être écrasées sans historique.

## 7. Notifications et messages officiels

### 7.1 Message officiel

Un message officiel envoyé depuis l’espace interne doit :

1. être enregistré en PostgreSQL ;
2. être visible dans l’espace candidat ;
3. déclencher un e-mail contenant le message ou un résumé fidèle ;
4. inviter le candidat à se connecter à son espace ;
5. enregistrer l’état de livraison et les erreurs ;
6. être idempotent pour éviter les doublons lors d’une relance.

Le message doit pouvoir comporter une échéance, des pièces ou actions attendues et un lien sécurisé vers l’espace candidat.

### 7.2 Statuts notifiables

Tous les changements ne doivent pas déclencher un e-mail. La configuration doit distinguer :

- changements visibles nécessitant une information candidat ;
- transitions internes sans e-mail ;
- transitions nécessitant une action candidate ;
- transitions finales nécessitant une décision et un motif ;
- rappels et expiration.

La règle doit être configurée par type de statut, versionnée et testée. L’opérateur doit voir si une notification a été envoyée, échouée, mise en attente ou ignorée volontairement.

### 7.3 Fiabilité

Prévoir :

- table ou file de livraison ;
- clé d’idempotence ;
- tentatives limitées ;
- reprise manuelle ;
- modèle d’e-mail versionné ;
- journal sans exposer de secrets ;
- test avec SMTP simulé et test d’intégration contrôlé.

## 8. Parcours d’évaluation commun

Ordre recommandé :

1. contrôle administratif et cohérence du dossier ;
2. test théorique par domaine ;
3. filtre de progression ;
4. test technique ou pratique adapté au profil ;
5. soumission GitHub/GitLab ou fichier autorisé ;
6. vidéo de présentation ;
7. défense ou échange ciblé si nécessaire ;
8. revue finale humaine.

Le test théorique n’est pas une preuve suffisante de compétence. Il sert de filtre de connaissances fondamentales et de préparation à l’étape pratique.

### 8.1 Banque de questions

Chaque domaine doit posséder une banque versionnée contenant idéalement plusieurs centaines de questions, réparties par :

- compétence ;
- niveau ;
- difficulté ;
- type de question ;
- bonne réponse ;
- explication interne ;
- distracteurs ;
- version ;
- statut de revue ;
- tags de domaine.

La sélection doit être aléatoire mais équilibrée : couverture minimale des compétences, niveaux et difficultés, sans réutiliser trop souvent les mêmes questions pour un même candidat. Les questions et réponses correctes ne doivent pas être exposées dans le frontend.

### 8.2 Règles du test théorique

- durée globale configurable ;
- durée maximale par question configurable ;
- passage automatique à l’expiration ;
- réponse vide comptée comme non-réponse/échec selon la règle publiée ;
- une tentative par invitation, sauf réouverture explicitement justifiée ;
- ordre des questions et choix mélangé lorsque cela reste équitable ;
- sauvegarde serveur de l’état nécessaire à la reprise contrôlée ;
- détection des abandons et expirations ;
- score et version de la banque historisés ;
- résultat interne détaillé, communication candidat proportionnée.

La durée doit rester raisonnable et ne doit pas chercher à provoquer artificiellement l’échec.

## 9. Parcours spécifique développeurs

Les développeurs ont un parcours distinct, car les compétences revendiquées doivent être confrontées à la pratique.

### Étape A — Fondamentaux sans IA

Une courte partie annoncée à l’avance évalue le raisonnement et l’implémentation personnelle. L’outil doit pouvoir fonctionner sans connexion prolongée si cela est précisé dans l’invitation.

Le candidat reçoit :

- objectif synthétique ;
- contraintes ;
- environnement attendu ;
- durée ;
- critères ;
- politique IA ;
- méthode de soumission.

### Étape B — Travail pratique contrôlé

Le niveau est choisi selon les déclarations et les preuves du candidat :

- intermédiaire : API REST, validation, persistance, tests ;
- confirmé : module métier, autorisation, pagination, filtres, journalisation ;
- senior : architecture, multi-tenant, sécurité, observabilité, compromis.

L’exercice est fictif, non sensible, non réutilisable et ne reprend aucun nom, modèle, règle ou code interne de MonarQue Group.

### Étape C — Dépôt GitHub/GitLab

Tous les candidats développeurs doivent disposer de GitHub ou GitLab pour ce parcours. Le dépôt d’exercice doit :

- contenir uniquement l’énoncé et les fichiers de départ nécessaires ;
- être dédié au candidat ou à son équipe ;
- ne jamais contenir de secret ;
- ne pas contenir de piège caché ;
- préciser les règles d’utilisation de l’IA ;
- préciser les livrables et la date limite ;
- conserver l’historique des commits sans le considérer comme preuve suffisante ;
- permettre la soumission d’un lien de dépôt et d’une release/branche identifiée.

Le candidat ne doit pas envoyer un ZIP pour remplacer la soumission GitHub/GitLab, sauf exception explicitement documentée pour un profil non développeur.

### Étape D — Déclaration d’IA

L’utilisation de l’IA peut être interdite, limitée ou autorisée selon la partie. Le formulaire de soumission doit demander :

- outils utilisés ;
- tâches confiées ;
- sorties conservées ou rejetées ;
- vérifications réalisées ;
- erreurs détectées et corrigées ;
- part développée sans assistance ;
- limites connues.

Une déclaration honnête ne disqualifie pas automatiquement. Une fausse déclaration ou l’incapacité à expliquer le résultat peut entraîner une décision défavorable selon une règle annoncée.

### Étape E — Défense et changement

La défense peut être écrite ou orale selon le rôle. Elle doit vérifier :

- compréhension du problème ;
- choix techniques ;
- alternatives ;
- sécurité ;
- tests ;
- limites ;
- erreurs possibles ;
- adaptation à une petite modification.

## 10. Parcours non développeurs

Le test doit être adapté au domaine, sans imposer les contraintes GitHub/GitLab des développeurs lorsqu’elles ne sont pas pertinentes.

Exemples :

- commercial : qualification, découverte, objection, suivi et plan de prospection ;
- produit/analyse : exigences, priorisation et critères d’acceptation ;
- design : amélioration d’un écran fictif, hiérarchie et accessibilité ;
- QA : cas de test, défauts et priorités ;
- marketing : message, cible, canal et indicateurs ;
- support/formation : diagnostic, réponse client et procédure ;
- opérations/partenariats : plan d’action, risques et dépendances.

Chaque exercice doit rester fictif et ne doit pas produire un livrable directement exploitable par MonarQue Group.

## 11. Vidéo de présentation après les tests

La vidéo est demandée après les tests pertinents, pas avant le premier filtre, afin de limiter la charge imposée aux candidats.

Exigences communes :

- présentation personnelle ;
- parcours et domaine ;
- disponibilité et mode de contribution ;
- motivation ;
- compréhension des conditions de collaboration ;
- durée maximale configurable ;
- taille et formats acceptés ;
- consentement distinct ;
- stockage privé Drive ;
- lien non public et accès contrôlé.

Pour les développeurs, ajouter :

- stack maîtrisée et niveau réel ;
- méthode de travail ;
- projets déjà réalisés ou auxquels ils ont contribué ;
- rôle personnel dans ces projets ;
- approche des tests, de la sécurité et de la documentation ;
- expérience de travail hors connexion ou avec des ressources limitées, si pertinente ;
- usage professionnel de l’IA et méthode de vérification.

La vidéo ne doit jamais être l’unique fondement d’une décision et ne doit pas être utilisée pour déduire des caractéristiques sensibles.

## 12. Surveillance et anti-triche : minimum nécessaire

Le produit doit privilégier les contrôles proportionnés :

1. chronométrage serveur ;
2. une tentative par invitation ;
3. ordre aléatoire et banque de questions ;
4. journal des événements de session ;
5. déclaration IA ;
6. dépôt GitHub/GitLab ;
7. défense et modification imprévue ;
8. contrôle des incohérences entre réponses, dépôt et explications.

Ne pas implémenter par défaut :

- enregistrement continu de l’écran ;
- capture permanente de la caméra ou du microphone ;
- enregistrement des frappes clavier ;
- analyse émotionnelle, faciale ou du regard ;
- collecte invisible ;
- détection présentée comme preuve certaine.

Si une session vidéo ou un partage d’écran devient nécessaire pour un rôle particulier, il faut une décision séparée, une information claire, un consentement, une durée limitée, une base de conservation et une alternative ou un traitement des incidents.

## 13. Architecture fonctionnelle à ajouter

L’audit doit confirmer les noms réels avant migration. Le modèle cible doit couvrir au minimum :

- `Candidate`, `Application`, `CandidateRevision` ;
- `AdditionalInfoRequest`, `AdditionalInfoResponse` ;
- `CandidateMessage`, `MessageDelivery` ;
- `StatusTransitionRule`, `StatusHistory` ;
- `AssessmentTemplate`, `AssessmentInvitation`, `AssessmentAttempt` ;
- `QuestionBank`, `Question`, `QuestionOption`, `QuestionSelection` ;
- `PracticalAssignment`, `Submission`, `RepositorySubmission` ;
- `VideoSubmission` ;
- `EvaluationReview`, `ScoreBreakdown`, `Decision` ;
- `NotificationJob`, `NotificationAttempt` ;
- `AuditEvent`.

Principes :

- opérations idempotentes ;
- dates et échéances calculées côté serveur ;
- permissions vérifiées côté API ;
- transactions pour les transitions critiques ;
- accès fichiers via références privées ;
- suppression et conservation compatibles avec l’historique légal/technique ;
- migration réversible ou plan de restauration documenté.

## 14. Figma et frontend

Avant chaque verticale frontend, le dépôt doit contenir :

- lien ou identifiant du fichier Figma ;
- version validée ;
- inventaire des écrans ;
- états d’erreur, chargement, vide et expiration ;
- règles responsive ;
- contenu final validé ;
- note d’accessibilité ;
- captures ou preuve de revue.

Le PR frontend doit démontrer la correspondance entre Figma et code. Toute divergence intentionnelle doit être documentée et validée.

## 15. CI/CD et contrôles obligatoires

Les workflows doivent couvrir, selon les capacités déjà présentes :

- formatage ;
- lint ;
- typecheck ;
- tests unitaires ;
- tests d’intégration avec PostgreSQL ;
- migrations sur une base de test ;
- tests d’autorisation ;
- tests de sécurité des tokens ;
- tests de notification et idempotence ;
- build frontend et API ;
- smoke tests HTTP ;
- contrôle des variables d’environnement ;
- scan des secrets ;
- audit des dépendances ;
- vérification OpenAPI ;
- test de non-exposition des données internes ;
- test des limites de fichiers ;
- test de réconciliation Drive simulée ;
- test de sauvegarde/restauration dans un environnement dédié.

La CI ne doit pas envoyer de vrais e-mails ni écrire dans le Drive de production. Les tests utilisent des services simulés ou des environnements dédiés.

## 16. Découpage de réalisation

### Phase 0 — Baseline et décisions techniques

Livrables :

- audit réel du dépôt ;
- matrice “existant / incomplet / absent” ;
- schéma des transitions actuelles ;
- inventaire des workflows CI ;
- décision sur les migrations compatibles ;
- plan Figma des nouvelles interfaces.

Critère de sortie : aucune contradiction non résolue entre le code, la documentation et ce plan.

### Phase 1 — Modèle de données et moteur de transitions

Livrables :

- migrations ;
- règles de transition versionnées ;
- historique immuable ;
- demandes d’informations ;
- révisions de candidature ;
- tests d’autorisation et de régression.

Critère de sortie : les transitions sont refusées ou acceptées côté serveur selon des règles testées.

### Phase 2 — Modification de candidature et informations supplémentaires

Livrables :

- demande interne ;
- réponse candidate structurée ;
- upload ciblé ;
- modification contrôlée ;
- validation et clôture ;
- audit de versions.

Critère de sortie : un candidat peut compléter son dossier sans recréer une candidature et sans voir les notes internes.

### Phase 3 — Messages et notifications

Livrables :

- messages officiels ;
- e-mails associés ;
- règles de statut notifiables ;
- file/idempotence/reprise ;
- centre de messages candidat ;
- tests SMTP simulés.

Critère de sortie : chaque message officiel est enregistré, visible et notifié selon la politique configurée.

### Phase 4 — Banque théorique et moteur d’évaluation

Livrables :

- banques par domaine ;
- sélection équilibrée ;
- tentative chronométrée ;
- passage automatique ;
- score interne ;
- invitation et expiration ;
- filtres de progression.

Critère de sortie : deux tentatives générées pour un même domaine ne réutilisent pas systématiquement le même questionnaire et couvrent les compétences configurées.

### Phase 5 — Parcours développeurs

Livrables :

- niveaux ;
- exercices fictifs ;
- dépôt GitHub/GitLab ;
- soumission de lien ;
- déclaration IA ;
- partie sans IA ;
- défense et modification ;
- grille de correction.

Critère de sortie : aucun exercice n’utilise du code ou des informations internes et aucun livrable candidat n’est réutilisable par MonarQue Group.

### Phase 6 — Parcours autres domaines

Livrables :

- modèles par domaine ;
- exercices fictifs ;
- soumissions adaptées ;
- grilles ;
- filtres et notifications.

Critère de sortie : le parcours n’impose pas de contrainte technique non pertinente au domaine.

### Phase 7 — Vidéo et fichiers candidats

Livrables :

- demande conditionnelle ;
- upload Drive privé ;
- contraintes de format/taille/durée ;
- consentement ;
- affichage interne ;
- accès candidat limité.

Critère de sortie : le fichier reste privé, sa livraison est auditée et son cycle de conservation est défini.

### Phase 8 — Figma puis interfaces

Livrables :

- maquettes validées ;
- espace candidat ;
- espace interne ;
- interfaces d’évaluation ;
- états responsive ;
- tests de navigation et accessibilité.

Critère de sortie : aucune interface nouvelle n’a été codée avant sa validation Figma.

### Phase 9 — Durcissement et ouverture contrôlée

Livrables :

- CI complète ;
- E2E ;
- audit sécurité ;
- tests de restauration ;
- test de charge raisonnable ;
- runbook d’exploitation ;
- plan de rollback ;
- validation avec données fictives.

Critère de sortie : parcours complet vert de la candidature à la décision et retour candidat.

## 17. Définition de terminé

La version est prête seulement si :

- le code réel et la documentation sont cohérents ;
- les migrations ont été testées ;
- le parcours candidat complet fonctionne ;
- les permissions ont été testées négativement ;
- les notifications sont idempotentes et observables ;
- les tests théoriques sont équilibrés et chronométrés côté serveur ;
- le parcours développeur est séparé et non exploitable ;
- la vidéo est privée et optionnée selon la politique ;
- les nouvelles interfaces sont conformes à Figma ;
- les tests CI passent ;
- les sauvegardes et restaurations sont vérifiées ;
- aucune donnée de production n’est utilisée dans les tests ;
- un opérateur humain peut expliquer chaque décision ;
- les branches fusionnées inutiles sont supprimées.

## 18. Protocole de travail Codex

Pour chaque phase :

1. lire ce document et les documents de référence ;
2. inspecter le code et produire ou mettre à jour l’audit ;
3. créer une branche courte dédiée ;
4. écrire ou mettre à jour l’ADR si une décision technique est nécessaire ;
5. préparer Figma avant tout frontend ;
6. implémenter une verticale limitée ;
7. ajouter les tests avant de déclarer la fonctionnalité terminée ;
8. lancer la validation complète ;
9. ouvrir une PR avec preuves et limites connues ;
10. corriger tous les échecs ;
11. fusionner uniquement après validation ;
12. supprimer la branche fusionnée ;
13. mettre à jour la documentation et le journal des décisions.

Si une exigence est ambiguë, Codex doit l’identifier dans `docs/decisions-open.md` et ne pas inventer une règle métier silencieuse.
