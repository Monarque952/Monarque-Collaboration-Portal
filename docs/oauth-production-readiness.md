# Préparation OAuth Google — production

## État

- Projet Google Cloud : `Monarque Collaboration Portal`
- Application : `MonarQue Collaboration Portal`
- Type : application externe
- Scope Drive utilisé : `https://www.googleapis.com/auth/drive.file`
- Scope déclaré dans Google Auth Platform : oui, non sensible
- Statut Google actuel : production
- Domaine autorisé : `monarquegrp.com`
- Pages publiques de branding : configurées
- Projet GitHub : `Monarque952/Monarque-Collaboration-Portal`

## Décision de périmètre

L’application utilise Google Drive uniquement comme stockage privé des fichiers
de candidature. Elle ne demande pas l’accès général à tous les fichiers Drive.
Le scope `drive.file` est donc le périmètre minimal correspondant au workflow :
création de fichiers par l’application dans son dossier applicatif, puis
conservation de leur identifiant côté serveur.

## Éléments contrôlés pour la publication

- [x] URL de production HTTPS définitive
- [x] pages publiques de confidentialité et de conditions accessibles
- [x] adresse de support technique configurée dans Google Auth Platform
- [x] branding public enregistré
- [x] scope minimal `drive.file` déclaré
- [x] application OAuth publiée en production
- [x] secrets de production stockés hors dépôt
- [x] test réel du refresh token, de l’upload, du téléchargement et de la
      suppression Drive

La vérification Google Search Console du domaine reste une bonne pratique de
propriété pour les futures demandes de validation, mais elle n’est pas requise
pour le fonctionnement actuel : le portail ne demande pas aux candidats de
s’authentifier auprès de Google et utilise Drive côté serveur avec le compte
technique autorisé.

Le logo n’est pas importé dans le branding OAuth afin de ne pas déclencher une
procédure de validation de marque inutile pour ce flux serveur. Il ne s’agit pas
du logo affiché sur le portail MonarQue Collaboration, qui reste bien configuré.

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

La configuration publiée utilise désormais les URLs publiques définitives et
les textes juridiques publiés du portail.
