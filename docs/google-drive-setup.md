# Configuration Google Drive V1

## État validé

- Compte Google : `atonixevo@gmail.com`
- Projet Google Cloud : `Monarque Collaboration Portal`
- Project ID : `calcium-bot-518807-q5`
- Google Drive API : activée
- OAuth : configuré en application Web
- OAuth : application externe publiée en production
- Dossier de stockage applicatif : `MonarQue Collaboration Portal - Candidatures`
- Scope OAuth : `https://www.googleapis.com/auth/drive.file`
- Scope déclaré dans Google Auth Platform : oui, niveau d'accès non sensible
- Le dossier est créé par l’application afin d’être couvert par `drive.file`.
- Test de refresh token : réussi
- Test de lecture des métadonnées du dossier : réussi
- Test production réel : upload, téléchargement et suppression d’un fichier de
  contrôle réussis depuis le conteneur API

## Configuration locale

Les identifiants réels sont stockés dans `.env`, qui est ignoré par Git. Ils ne
doivent jamais être ajoutés au dépôt, à une issue, à une pull request ou à un
log CI.

Variables requises par l’API :

```text
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
GOOGLE_REDIRECT_URI
GOOGLE_REFRESH_TOKEN
GOOGLE_DRIVE_SCOPE
GOOGLE_DRIVE_CANDIDATE_FILES_FOLDER_ID
```

## Branding et publication OAuth

L’application OAuth est externe et publiée en production. Le branding enregistré
référence la page d’accueil, la politique de confidentialité, les conditions de
collaboration et le domaine `monarquegrp.com`.

Le compte Google `atonixevo@gmail.com` reste le compte technique qui a autorisé
le refresh token. Les candidats n’utilisent pas Google OAuth et ne reçoivent
aucun accès Drive.

Le logo n’est pas importé dans le branding OAuth : Google demande un fichier
JPG, PNG ou BMP et l’application n’affiche pas d’écran de consentement Google
aux candidats. Le logo MonarQue Group reste utilisé sur le portail public.

La V1 utilise maintenant `drive.file`, scope plus restreint. Le dossier de
stockage doit rester celui créé par l’application ; un dossier créé
manuellement avant l’autorisation n’est pas garanti comme accessible avec ce
scope.
