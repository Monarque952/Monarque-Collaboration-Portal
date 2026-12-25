# Configuration Google Drive V1

## État validé

- Compte Google : `atonixevo@gmail.com`
- Projet Google Cloud : `Monarque Collaboration Portal`
- Project ID : `calcium-bot-518807-q5`
- Google Drive API : activée
- OAuth : configuré en application Web
- Dossier de stockage applicatif : `MonarQue Collaboration Portal - Candidatures`
- Scope OAuth : `https://www.googleapis.com/auth/drive.file`
- Le dossier est créé par l’application afin d’être couvert par `drive.file`.
- Test de refresh token : réussi
- Test de lecture des métadonnées du dossier : réussi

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

## Mode test OAuth

L’application OAuth est actuellement externe et en mode test. Le compte
`atonixevo@gmail.com` est déclaré comme utilisateur test. Ce mode est suffisant
pour le développement et les essais contrôlés, mais Google peut limiter la
durée de vie du refresh token.

Avant la production, il faudra encore :

1. terminer la configuration de marque et publier l’application si elle doit
   être utilisée par des comptes qui ne sont pas des utilisateurs de test ;
2. vérifier le workflow réel d’upload et de téléchargement en CI/staging ;
3. soumettre l’application à la validation Google uniquement si Google la
   demande encore pour les fonctionnalités et scopes effectivement utilisés.

La V1 utilise maintenant `drive.file`, scope plus restreint. Le dossier de
stockage doit rester celui créé par l’application ; un dossier créé
manuellement avant l’autorisation n’est pas garanti comme accessible avec ce
scope.
