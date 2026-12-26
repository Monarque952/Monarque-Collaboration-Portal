# Données des candidats

## Principe de minimisation

Le portail ne doit collecter que les informations nécessaires pour comprendre la candidature, organiser les évaluations et communiquer avec le candidat.

## Informations possibles

- nom et moyen de contact ;
- ville ;
- domaine de contribution ;
- compétences ;
- expériences et réalisations ;
- liens professionnels ;
- disponibilité ;
- type de collaboration recherché ;
- consentement au traitement ;
- consentement séparé à être recontacté.

## Informations à éviter dans la première version

- informations médicales ;
- informations financières détaillées ;
- documents d’identité non nécessaires ;
- données familiales ;
- informations sans rapport avec la collaboration.

## Stockage V1

Les données structurées sont conservées dans PostgreSQL sur le VPS, et les fichiers dans un dossier Google Drive privé administré par le compte Google dédié configuré pour le portail.

Le backend propriétaire est le seul intermédiaire entre les candidats, l’espace interne et Google. Les candidats ne reçoivent jamais d’accès direct au classeur ou au Drive.

Le VPS ne doit pas conserver de CV ou de pièce jointe sur son disque. PostgreSQL y conserve les données structurées nécessaires, protégées par authentification, chiffrement, contrôle réseau et sauvegardes. Les fichiers sont téléversés directement vers Drive. Les journaux techniques ne doivent contenir ni nom, ni e-mail, ni téléphone, ni contenu de candidature.

Les pièces jointes sont classées par catégorie (`PHOTO`, `CV`, `PORTFOLIO`,
`PROJECT`, `CERTIFICATE`, `REFERENCE`, `COMMERCIAL_EXPERIENCE` ou
`SUPPORT_DEPLOYMENT`). Elles sont conservées dans Google Drive privé et leurs
métadonnées sont conservées dans PostgreSQL. Les brouillons de formulaire ne
contiennent jamais de fichier : la reprise utilise un identifiant opaque en
cookie HttpOnly, avec expiration et suppression explicite.

Le compte Google, le refresh token OAuth et les autres secrets sont fournis par variables d’environnement ou gestionnaire de secrets. Ils ne doivent jamais être écrits dans le dépôt.

## Accès interne

Les données de candidature doivent être accessibles uniquement aux personnes autorisées à participer à l’évaluation ou à la décision.

Au lancement, Ameno Kizele conserve la décision finale et la modification des statuts définitifs. Les observations de l’épouse peuvent être enregistrées selon les permissions prévues, sans transfert automatique du pouvoir de décision.

## Exercices techniques

Les exercices doivent éviter de demander au candidat d’exposer des données confidentielles appartenant à un ancien employeur ou client.

Les données de test fournies par MonarQue Group doivent être fictives, anonymisées ou publiables dans le cadre de l’évaluation.

## Conservation et suppression

La durée par défaut est de 24 mois, sous réserve des règles légales applicables et d’une demande de suppression.

Le système doit distinguer :

- suppression demandée par le candidat ;
- retrait volontaire de la candidature ;
- archivage administratif ;
- conservation autorisée pour recontact ;
- suppression effective des données structurées et des fichiers.

Toute suppression doit être tracée sans conserver inutilement les données supprimées. Les procédures exactes devront être testées avant la mise en production.
