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
champ multipart `file`. Taille maximale : 10 Mo.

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

## Erreurs

Les erreurs de validation retournent HTTP 400. Une session invalide retourne HTTP 401. Une candidature ou un fichier introuvable retourne HTTP 404.
