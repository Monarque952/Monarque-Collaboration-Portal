# Spécification — workflow candidat, notifications et évaluations

Statut : proposition pour la prochaine mise à jour  
Branche : `feat/candidate-workflow-notifications-spec`  
Priorité : haute

## 1. Incident à corriger en premier

Dans l’espace interne, l’envoi d’un message officiel à un candidat a retourné une erreur API **503**. La création d’un message ne doit jamais dépendre d’un appel fragile depuis l’interface et l’interface ne doit pas afficher un succès lorsque le message n’est pas durablement enregistré.

### Résultat attendu

- le message est enregistré une seule fois en base ;
- il devient visible dans l’espace candidat ;
- une notification e-mail est créée dans une file d’envoi ;
- l’interface affiche clairement `enregistré`, `en attente d’envoi`, `envoyé` ou `échec` ;
- une nouvelle tentative ne crée ni doublon de message ni doublon d’e-mail ;
- toute erreur possède un identifiant de corrélation exploitable dans les journaux.

## 2. Règle de notification par statut

Tous les changements de statut ne doivent pas envoyer d’e-mail. La politique doit être explicite et testée.

### Statuts qui peuvent notifier le candidat

- `Informations complémentaires demandées` ;
- `Évaluation à réaliser` ;
- `Échange demandé` ;
- `Présélection / retenue pour discussion` ;
- `Non retenue` ;
- `À recontacter`, uniquement lorsqu’une action ou une prochaine étape est indiquée.

### Statuts internes par défaut

`Candidature reçue`, `En analyse`, `Évaluation en cours`, `Archivée` et les changements purement internes restent silencieux, sauf envoi manuel explicite.

La politique doit être centralisée dans une configuration ou un service dédié, et non dispersée dans les contrôleurs.

## 3. Notifications et messages officiels

Un message officiel doit être une communication persistée, pas seulement une réponse HTTP.

Chaque message doit conserver :

- candidat et candidature concernés ;
- auteur interne ;
- contenu ;
- langue ;
- date et heure ;
- statut de livraison ;
- identifiant d’idempotence ;
- historique des tentatives d’envoi.

L’e-mail associé doit contenir le texte complet du message, la référence de candidature, le statut concerné, les actions attendues, la date limite lorsqu’elle existe, ainsi qu’un lien vers l’espace candidat. Il doit rappeler l’accès sans mot de passe par code ou lien à usage limité.

L’envoi doit passer par une file/outbox transactionnelle avec :

- clé d’idempotence `candidateId + eventType + eventId` ;
- tentatives limitées et reprise avec temporisation progressive ;
- journal de livraison ;
- état d’échec visible par l’équipe interne ;
- possibilité de relancer sans recréer le message.

Aucun contenu sensible ne doit être écrit dans les journaux techniques.

## 4. Compléments et modification d’une candidature

Le candidat doit pouvoir répondre à une demande de complément depuis son espace.

### Principes

- la soumission originale reste immuable ;
- chaque modification crée une révision numérotée ;
- la révision conserve l’auteur, la date, le motif et les champs modifiés ;
- les notes internes, statuts internes et décisions ne sont jamais modifiables par le candidat ;
- le candidat voit une checklist des éléments demandés, leur état et leur éventuelle échéance ;
- l’équipe peut accepter la révision, demander une précision supplémentaire ou la laisser en attente ;
- chaque action est auditée.

Champs candidats modifiables selon la demande : coordonnées, disponibilité, profil, orientation, liens publics, déclarations et pièces demandées. Une confirmation explicite doit précéder l’envoi définitif.

## 5. Pièces complémentaires

Les pièces doivent être déposées via le même stockage privé contrôlé que les documents existants.

Contrôles obligatoires :

- catégorie de document imposée par la demande ;
- formats et taille autorisés ;
- vérification du type MIME réel ;
- nom de fichier normalisé ;
- empreinte et métadonnées enregistrées en PostgreSQL ;
- stockage privé dans Google Drive, jamais de lien public ;
- contrôle antivirus ou équivalent avant mise à disposition ;
- accès interne contrôlé et traçable.

Le candidat doit pouvoir remplacer une pièce avant la soumission finale, mais l’ancienne version doit rester dans l’historique d’audit.

## 6. Soumission des évaluations

Une évaluation doit posséder un enregistrement distinct de la candidature.

Le candidat peut soumettre :

- un lien vers un dépôt GitHub ou GitLab ;
- un fichier ou document demandé, envoyé vers le stockage privé contrôlé.

La soumission doit conserver :

- candidat, évaluation et consigne concernés ;
- URL et plateforme ;
- branche ou référence fournie lorsque disponible ;
- déclaration d’utilisation de l’IA ;
- date et heure ;
- version de la soumission ;
- empreinte des fichiers lorsqu’un fichier est fourni ;
- statut de réception et de vérification.

Après soumission, toute modification doit créer une nouvelle version et être explicitement signalée. Les dépôts et fichiers ne doivent jamais être exécutés automatiquement dans l’environnement de production. Toute exécution de code éventuelle devra utiliser un environnement isolé et temporaire, avec une décision de sécurité séparée.

## 7. Modèle de données recommandé

Les noms doivent être adaptés aux conventions Prisma existantes :

- `CandidateApplicationRevision` ;
- `CandidateRequestedItem` ;
- `CandidateUpload` ;
- `EvaluationSubmission` ;
- `OfficialMessage` ;
- `NotificationOutbox` ;
- `NotificationDeliveryAttempt` ;
- `StatusTransition`.

Les relations doivent permettre de reconstituer entièrement l’historique d’une candidature et de distinguer un changement manuel, une révision candidat, un message officiel et une notification.

## 8. Sécurité et confidentialité

- authentification candidat par code ou lien à usage limité ;
- limitation de débit sur les demandes de code, modifications et dépôts ;
- autorisation stricte par candidature ;
- protection CSRF/CORS selon l’architecture actuelle ;
- validation serveur indépendante de la validation frontend ;
- aucun secret dans le dépôt, les e-mails ou les journaux ;
- liens de téléchargement privés et expirables ;
- politique de conservation et de suppression documentée ;
- tests d’accès croisé entre candidatures.

## 9. Plan d’implémentation

### P0 — incident 503 et observabilité

Reproduire l’erreur, identifier la route et la dépendance fautive, ajouter la corrélation, rendre l’écriture idempotente et couvrir le cas par test d’intégration.

### P1 — outbox et notifications

Créer la politique de statuts, les modèles de livraison, les templates FR/EN et l’envoi automatique des messages officiels.

### P2 — compléments et révisions

Ajouter les demandes de pièces/informations, la modification contrôlée, les versions et l’audit.

### P3 — évaluations

Ajouter les soumissions GitHub/GitLab et fichiers, la validation serveur, le suivi de versions et la revue interne.

### P4 — validation et mise en production

Ajouter tests E2E avec faux service e-mail, tests de sécurité, migration contrôlée, sauvegarde/restauration, smoke test et déploiement progressif.

## 10. Critères d’acceptation

- un message officiel enregistré est visible dans l’espace candidat et produit au plus un e-mail ;
- une panne temporaire d’e-mail ne perd pas le message et permet une reprise ;
- les statuts silencieux ne déclenchent aucun e-mail ;
- les statuts configurés déclenchent un e-mail localisable et actionnable ;
- un candidat ne peut pas modifier le statut ou les notes internes ;
- toute modification crée une révision auditée ;
- les compléments demandés peuvent être soumis depuis l’espace candidat ;
- une évaluation accepte un lien GitHub/GitLab ou un fichier validé ;
- aucun fichier candidat n’est public ;
- les tests d’accès croisé et d’idempotence passent en CI ;
- l’interface n’affiche jamais un succès lorsque l’écriture ou la mise en file a échoué.
