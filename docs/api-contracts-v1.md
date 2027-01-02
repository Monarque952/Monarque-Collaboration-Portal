# Contrats API V1

Les routes ci-dessous constituent le contrat initial entre le frontend et l’API.
Toutes les routes sont préfixées par `/api`.

## Santé

`GET /health`

Réponse :

```json
{ "status": "ok", "service": "monarque-collaboration-api" }
```

`GET /health/ready`

Vérifie que la base PostgreSQL et les dépendances indispensables au parcours
réel sont configurées : secret des codes d’accès, dossier Google Drive et SMTP.
Retourne HTTP 200 avec `status: "ready"` si tout est disponible, sinon HTTP
503 sans exposer aucune valeur secrète. Cette route est utilisée par le
healthcheck Docker de production.

## Candidature

`POST /candidates`

Crée une candidature et retourne sa référence publique.

La création exige le registre complet des acceptations publiées. Les identifiants
attendus sont PROCESSING:v2, CONTACT:v2, ACCURACY:v1, NON_SALARY:v1,
COLLABORATION_TERMS:v1 et AI_POLICY:v1. Les doublons, types inconnus et
versions obsolètes sont refusés côté serveur. Le frontend ne peut donc pas
fabriquer seul une preuve d’acceptation valide.

Le corps de création conserve explicitement le contexte du dossier :

```json
{
  "displayName": "Nom affiché par le candidat",
  "profileType": "PERSON | COLLECTIVE | ORGANIZATION",
  "applicationType": "TARGETED | SPONTANEOUS",
  "targetNeedId": "developpement_logiciel",
  "expertiseFamily": "ressources_humaines",
  "expertiseDetails": "Précisions si l'expertise est transversale ou spécialisée",
  "collaborationMode": "KOLWEZI | LUBUMBASHI | HYBRID | REMOTE",
  "availabilityDetails": "Deux jours par semaine à partir du mois prochain",
  "proposalTitle": "Intitulé de la contribution proposée",
  "presentation": "Présentation structurée du parcours et de la proposition",
  "expectations": "Cadre de collaboration recherché",
  "workLanguages": "Français, Swahili",
  "profileData": {
    "organization": "Nom du collectif ou de l'organisation",
    "representativeRole": "Rôle de la personne référente"
  }
}
```

`profileType` vaut `PERSON` par défaut. Pour `COLLECTIVE` et `ORGANIZATION`,
`profileData.organization` et `profileData.representativeRole` sont obligatoires
et sont vérifiés côté serveur. Ces champs ne modifient pas le contrat des
anciennes candidatures : les données historiques restent lisibles avec leurs
valeurs de repli.

`applicationType` distingue l'intention du dépôt. Pour `TARGETED`,
`targetNeedId` doit correspondre à un domaine actuellement activé comme besoin
publié. Pour `SPONTANEOUS`, `targetNeedId` reste vide et `expertiseFamily`
peut utiliser une famille plus large, notamment `ressources_humaines`,
`finance_administration`, `juridique_conformite` ou `autre_transversal`.
Lorsque `expertiseFamily` vaut `autre_transversal`, `expertiseDetails` est
obligatoire. Les précisions de disponibilité, la présentation, les attentes et
les langues de travail sont conservées comme champs structurés de l'application
afin d'être consultables par l'espace interne.
`primaryDomain` reste accepté pour la compatibilité avec les candidatures
historiques et sert de valeur de routage affichable.

La réponse ne contient pas de données sensibles :

```json
{
  "reference": "MC-2026-ABC12345",
  "status": "RECEIVED",
  "createdAt": "2026-12-25T00:00:00.000Z"
}
```

`GET /candidates/:reference/status`

Retourne uniquement la référence, le statut public et les dates de suivi.

`GET /candidates/:reference/me`

Authentification candidat obligatoire. Retourne les données personnelles
modifiables du candidat connecté.

`PATCH /candidates/:reference/me`

Authentification candidat obligatoire. Modifie les coordonnées et informations
de présentation autorisées. L’email, la référence, le statut et les consentements
ne sont pas modifiables par le candidat.

`DELETE /candidates/:reference/me`

Authentification candidat obligatoire. Enregistre une demande de retrait et la
journalise ; la suppression définitive reste une opération de rétention traitée
par l’équipe interne.

Le retrait séparé du recontact utilise la route
DELETE /candidates/:reference/me/consents/:kind. Le type CONTACT peut être
retiré séparément ; l’opération est journalisée et ne supprime pas
automatiquement la candidature en cours.

## Accès candidat

`POST /candidates/:reference/access/request`

Corps :

```json
{ "email": "candidate@example.com" }
```

La réponse est toujours `{ "accepted": true }`, y compris lorsque la candidature
n’existe pas, afin de ne pas révéler l’existence d’un dossier.

`POST /candidates/access/verify`

Corps :

```json
{
  "reference": "MC-2026-ABC12345",
  "email": "candidate@example.com",
  "code": "123456"
}
```

Réponse :

```json
{
  "expiresAt": "2026-12-26T00:00:00.000Z"
}
```

La session est placée dans un cookie `HttpOnly`, `SameSite=Lax` et `Secure` en
production. Le token brut n’est pas retourné au JavaScript du navigateur.

## Fichiers candidat

`POST /candidates/:reference/files`

Authentification obligatoire par session candidat. Le fichier est envoyé dans le
champ multipart `file`. Taille maximale : 10 Mo. Le champ multipart `category`
accepte `PHOTO`, `CV`, `PORTFOLIO`, `PROJECT`, `CERTIFICATE`, `REFERENCE`,
`COMMERCIAL_EXPERIENCE`, `SUPPORT_DEPLOYMENT` et `OTHER`. Le backend vérifie
le type MIME déclaré et une signature minimale du contenu avant l'envoi Drive.

Après la création publique d'une candidature, le backend place aussi une
session temporaire HttpOnly dans le navigateur ayant effectué la soumission.
Elle permet de téléverser immédiatement les pièces jointes prévues sans créer
de compte ni demander une connexion. Le code reçu par e-mail reste le moyen de
récupérer l'accès depuis un autre navigateur ou après expiration du cookie.

Les fichiers sont stockés dans Google Drive privé. PostgreSQL ne conserve que
les métadonnées et l’identifiant Drive.

Les états internes sont : `UPLOADING`, `AVAILABLE` et `UPLOAD_FAILED`.

`GET /candidates/:reference/files`

Authentification candidat obligatoire. Liste uniquement les fichiers disponibles
du candidat connecté.

`GET /candidates/:reference/files/:fileId/download`

Authentification candidat obligatoire. Télécharge le fichier via le backend ;
aucune URL Google Drive n’est exposée.

`DELETE /candidates/:reference/files/:fileId`

Authentification candidat obligatoire. Supprime le fichier Drive et marque sa
métadonnée locale comme `DELETED`.

## Reprise de candidature

`POST /candidate-drafts`

Enregistre un brouillon uniquement si `{ "remember": true, "data": { ... } }`
est envoyé. Le serveur place alors dans un cookie HttpOnly, SameSite=Lax et
expirant sous 30 jours un identifiant opaque ; les données du brouillon ne sont
jamais placées dans le cookie. Le contenu est limité à 100 Ko et ne doit jamais
contenir de fichier ou de secret.

`GET /candidate-drafts` restitue le brouillon lié au cookie courant.

`DELETE /candidate-drafts` supprime le brouillon et efface le cookie.

## Erreurs

Les erreurs de validation retournent HTTP 400. Une session invalide retourne HTTP 401. Une candidature ou un fichier introuvable retourne HTTP 404.

## Administration interne

Les routes d'administration acceptent soit `Authorization: Bearer <token>` pour
les appels serveur historiques, soit le cookie HttpOnly créé par
`POST /internal-auth/login`. Les secrets sont fournis hors dépôt par
`ADMIN_REVIEWER_TOKEN` et `ADMIN_DECISION_MAKER_TOKEN`; ils ne sont jamais
retournés au navigateur.

- `POST /internal-auth/login` : ouvre une session opérateur avec `{ secret }`.
- `GET /internal-auth/session` : retourne le rôle et le sujet de la session.
- `POST /internal-auth/logout` : révoque la session et efface le cookie.

- `GET /admin/candidates` : liste privée filtrable par `status`, `city` et
  `primaryDomain`.
- `GET /admin/candidates/:reference` : fiche privée complète, consentements,
  fichiers, notes et historique.
- `GET /admin/candidates/:reference/status-options` : retourne le statut
  courant, la version de règle et uniquement les transitions autorisées avec
  leurs rôles, exigences de motif et caractère décisionnel.
- `PATCH /admin/candidates/:reference/status` : change le statut selon la
  politique versionnée `phase-1.v1` et crée un historique immuable.

  Corps :

  ```json
  {
    "status": "SHORTLISTED",
    "reason": "Profil à approfondir"
  }
  ```

  Le header optionnel `Idempotency-Key` rend une relance déterministe et est
  limité à 200 caractères après trim. Les
  statuts définitifs (`NOT_SELECTED`, `COLLABORATION_PROPOSED`, `ARCHIVED`)
  sont réservés au décideur humain et exigent un motif. Une transition absente
  du graphe officiel retourne `409`; un rôle insuffisant retourne `403`; un
  motif obligatoire manquant retourne `400`. La réponse contient `reference`,
  `status`, `updatedAt`, `transitionId` et `idempotent`.

  Les conflits de concurrence PostgreSQL et les collisions de clé d’idempotence
  sont ramenés à `409 Conflict` ; une collision d’idempotence correspondant à la
  même transition retourne le résultat déjà engagé.

  Les détails de vocabulaire, du graphe, de compatibilité et de migration sont
  dans `docs/status-transition-policy-v1.md`.

- `POST /admin/candidates/:reference/notes` : ajoute une note privée.
- `POST /candidates/:reference/messages` : crée un message officiel et place
  une notification e-mail durable dans l’outbox ; le transport SMTP est traité
  par le worker et l’état de livraison reste conservé en base.
- `PATCH /admin/assessments/invitations/:invitationId/status` : met à jour le
  cycle de revue d'une invitation d'évaluation.

### Demandes d’informations complémentaires — P2

Les demandes complémentaires sont des actions privées rattachées à une
candidature. Elles ne créent pas de compte candidat et ne publient aucune note
interne. Chaque demande conserve son contexte, ses éléments attendus et une
révision initiale immuable. La réponse candidat possède un seul brouillon
modifiable ; une réponse soumise devient immuable et fait passer la demande à
`RESPONDED`. Les statuts `OPEN`, `RESPONDED`, `CLOSED` et `EXPIRED` sont
calculés et contrôlés côté serveur.

- `POST /admin/candidates/:reference/information-requests` : crée une demande.
- `GET /admin/candidates/:reference/information-requests` : liste les demandes,
  réponses et relances visibles par l’opérateur.
- `GET /admin/candidates/:reference/information-requests/:requestId` : détail
  privé d’une demande.
- `POST /admin/candidates/:reference/information-requests/:requestId/reminders`
  : crée une relance `PENDING` idempotente ; le worker la fait passer à `SENT`
  ou `FAILED` selon le résultat SMTP.
- `PATCH /admin/candidates/:reference/information-requests/:requestId/close`
  : clôture la demande avec un motif obligatoire.

Corps de création minimal :

```json
{
  "title": "Préciser une expérience récente",
  "explanation": "Information nécessaire à l’instruction du dossier.",
  "candidateMessage": "Merci de compléter cette précision depuis votre espace candidat.",
  "dueAt": "2027-01-15T18:00:00.000Z",
  "items": [
    {
      "key": "experience_recent",
      "label": "Décrivez votre expérience la plus pertinente",
      "inputType": "LONG_TEXT",
      "required": true
    }
  ]
}
```

Les types d’éléments autorisés sont `TEXT`, `LONG_TEXT`, `URL` et `FILE`.
Pour un fichier, le candidat doit d’abord téléverser un fichier ciblé via
`POST /candidates/:reference/files` avec les champs multipart
`informationRequestId` et `informationItemKey`. Le serveur vérifie alors la
catégorie, le type MIME, la taille, l’association au candidat et l’état de la
demande avant de rendre l’identifiant utilisable dans la réponse.

- `GET /candidates/:reference/information-requests` : liste les demandes du
  candidat authentifié, sans notes internes ni journaux SMTP.
- `GET /candidates/:reference/information-requests/:requestId` : détail candidat.
- `PUT /candidates/:reference/information-requests/:requestId/response` : crée
  ou met à jour le brouillon.
- `POST /candidates/:reference/information-requests/:requestId/response/submit`
  : valide les champs obligatoires et soumet définitivement la réponse.

Une demande expirée, clôturée ou déjà répondue ne peut plus être modifiée. Une
double soumission retourne `409 Conflict`. Les validations serveur restent
autoritaires même si le formulaire web effectue une pré-validation pour guider
le candidat.

Les routes d'exploitation exigent également un token d'administration :

- `GET /admin/operations/failed-uploads` : inventorie les téléversements Drive
  à réconcilier ;
- `POST /admin/operations/access-records/cleanup` : supprime uniquement les
  codes et sessions d'accès expirés ;
- `GET /admin/operations/retention-candidates` : liste les candidatures
  éligibles à une revue de conservation après 24 mois calendaires.
- `GET /admin/operations/notifications?status=FAILED|DEAD` : inventorie les
  notifications SMTP échouées, sans retourner leur payload métier.
- `POST /admin/operations/notifications/:id/retry` : remet une notification
  `FAILED` ou `DEAD` en file sans créer de second job.

## Messages candidat

`GET /candidates/:reference/messages` exige une session candidat et ne retourne
que les messages publiés au candidat. Les notes privées, les métadonnées de
livraison et les événements d'audit ne sont jamais retournés par cette route.

Les tokens d'administration par secret d'environnement constituent le
mécanisme de lancement actuel. Une authentification Google/OIDC doit être
ajoutée avant une ouverture multi-utilisateur de l'espace interne.

### Outbox et disponibilité SMTP — P3

Les écritures métier ne dépendent pas de la disponibilité SMTP. Chaque
notification possède une clé d’idempotence unique, un template versionné et un
compteur de tentatives. Le worker effectue un backoff borné (30 secondes,
doublé jusqu’à 15 minutes), marque les jobs épuisés `DEAD` et conserve les
tentatives sans stocker de mot de passe, de code d’accès ou de token.

Le `503` de `/health/ready` reste volontaire : il signale que l’instance ne
doit pas recevoir de trafic lorsque ses dépendances obligatoires sont
indisponibles. Il ne représente pas l’échec d’une écriture métier déjà
enregistrée.
