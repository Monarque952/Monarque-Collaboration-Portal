# Préparation OAuth Google — production

## État

- Projet Google Cloud : `Monarque Collaboration Portal`
- Application : `MonarQue Collaboration Portal`
- Type : application externe
- Scope Drive utilisé : `https://www.googleapis.com/auth/drive.file`
- Statut Google actuel : testing
- Projet GitHub : `Monarque952/Monarque-Collaboration-Portal`

## Décision de périmètre

L’application utilise Google Drive uniquement comme stockage privé des fichiers
de candidature. Elle ne demande pas l’accès général à tous les fichiers Drive.
Le scope `drive.file` est donc le périmètre minimal correspondant au workflow :
création de fichiers par l’application dans son dossier applicatif, puis
conservation de leur identifiant côté serveur.

## Éléments à préparer avant la publication

- [ ] URL de production HTTPS définitive
- [ ] domaine vérifié dans Google Search Console
- [ ] page publique de politique de confidentialité
- [ ] page publique de conditions d’utilisation, si applicable
- [ ] adresse de support surveillée
- [ ] nom, logo et description de marque validés
- [ ] compte de démonstration ou procédure de test pour l’équipe Google
- [ ] vidéo courte montrant la connexion, le consentement et l’upload d’un fichier
- [ ] séparation des projets développement, staging et production
- [ ] secrets de production stockés dans un gestionnaire de secrets
- [ ] test de révocation et renouvellement du refresh token
- [ ] sauvegarde et restauration de la base de données

## Justification de scope à soumettre

> MonarQue Collaboration Portal permet à un candidat de transmettre des
> documents dans le cadre d’un processus de collaboration. Le serveur utilise
> Google Drive pour stocker ces documents dans un dossier applicatif privé.
> L’application crée et gère uniquement les fichiers nécessaires à ce
> processus. Elle ne lit pas et ne modifie pas les autres fichiers personnels
> de l’utilisateur. Le scope demandé est `drive.file`, choisi comme périmètre
> minimal pour créer les fichiers de candidature et confirmer leur stockage.

## Procédure Google

Quand les éléments ci-dessus sont réels et accessibles :

1. ouvrir Google Auth Platform > Branding, Audience et Data Access ;
2. vérifier que seuls les scopes effectivement utilisés sont déclarés ;
3. publier l’application de Testing vers In production ;
4. sélectionner Prepare for Verification si Google le propose ;
5. fournir les URLs publiques, la justification du scope et la vidéo ;
6. soumettre puis traiter les éventuelles demandes complémentaires.

La soumission ne doit pas être faite avec des URLs d’exemple ou des textes
juridiques provisoires.
