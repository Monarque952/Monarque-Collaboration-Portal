# Contrats API V1

Les routes ci-dessous constituent le contrat initial entre le frontend et l’API.
Toutes les routes sont préfixées par `/api`.

## Santé

`GET /health`

Réponse :

```json
{ "status": "ok", "service": "monarque-collaboration-api" }
```

## Candidature

`POST /candidates`

Crée une candidature et retourne sa référence publique.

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
  "accessToken": "<token>",
  "expiresAt": "2026-12-26T00:00:00.000Z"
}
```

Le token doit être envoyé sous la forme `Authorization: Bearer <token>`.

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

Les routes d'administration exigent `Authorization: Bearer <token>`. Les tokens
sont fournis hors dépôt par `ADMIN_REVIEWER_TOKEN` et
`ADMIN_DECISION_MAKER_TOKEN`.

- `GET /admin/candidates` : liste privée filtrable par `status`, `city` et
  `primaryDomain`.
- `GET /admin/candidates/:reference` : fiche privée complète, consentements,
  fichiers, notes et historique.
- `PATCH /admin/candidates/:reference/status` : change le statut et crée un
  historique immuable. Les statuts définitifs sont réservés au token décideur.
- `POST /admin/candidates/:reference/notes` : ajoute une note privée.
- `POST /candidates/:reference/messages` : crée un message officiel et tente
  son envoi e-mail ; l'état de livraison est conservé en base.

Les routes d'exploitation exigent également un token d'administration :

- `GET /admin/operations/failed-uploads` : inventorie les téléversements Drive
  à réconcilier ;
- `POST /admin/operations/access-records/cleanup` : supprime uniquement les
  codes et sessions d'accès expirés ;
- `GET /admin/operations/retention-candidates` : liste les candidatures
  éligibles à une revue de conservation après 24 mois calendaires.

## Messages candidat

`GET /candidates/:reference/messages` exige une session candidat et ne retourne
que les messages publiés au candidat. Les notes privées, les métadonnées de
livraison et les événements d'audit ne sont jamais retournés par cette route.

Les tokens d'administration par secret d'environnement constituent le
mécanisme de lancement actuel. Une authentification Google/OIDC doit être
ajoutée avant une ouverture multi-utilisateur de l'espace interne.
