# Analyse des options d’infrastructure — décision finale

## Décision

La V1 retient :

- Next.js et TypeScript pour le portail ;
- NestJS et TypeScript pour l’API ;
- PostgreSQL sur le VPS pour les données structurées ;
- Google Drive privé pour les fichiers ;
- Docker Compose, Caddy et HTTPS ;
- SMTP existant pour les e-mails ;
- Telegram facultatif.

Le VPS contient PostgreSQL et les données structurées nécessaires au fonctionnement du portail. Il ne conserve pas les CV, pièces jointes ou autres fichiers candidats sur son disque applicatif. Ces fichiers sont téléversés vers Google Drive privé.

## Pourquoi PostgreSQL est préférable à Google Sheets

- schéma relationnel clair ;
- contraintes d’unicité et clés étrangères ;
- transactions ;
- recherches et filtres fiables ;
- historique et audit mieux structurés ;
- meilleure base pour les permissions et l’évolution du portail ;
- migrations versionnées ;
- moins de dépendance à une feuille manipulable manuellement.

Google Drive reste adapté aux documents, mais ne doit pas servir de base de données métier.

## Alternatives écartées

| Option                                 | Raisons de non-sélection                                                                           |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Firebase managé                        | dépendance BaaS et services managés non retenus                                                    |
| Supabase Cloud Free                    | dépendance externe et contrôle réduit du cycle de vie                                              |
| Supabase self-hosted                   | plateforme supplémentaire à exploiter alors que nous voulons construire notre propre couche métier |
| Appwrite self-hosted                   | même surcharge d’exploitation                                                                      |
| Google Sheets comme base principale    | moins adapté aux relations, transactions, permissions et historique                                |
| Fichiers candidats sur le VPS          | contraire au choix de séparer base structurée et stockage documentaire                             |
| Backend entièrement sans bibliothèques | temps excessif consacré aux briques techniques générales                                           |

## Contrat d’intégration fichier

Chaque fichier possède un état : pending_upload, uploading, uploaded, upload_failed, pending_deletion ou deleted.

Les téléversements sont idempotents et reprenables. Toute divergence entre PostgreSQL et Drive doit être détectable et réconciliable.

## Sauvegardes et sécurité

Avant l’ouverture publique :

- sauvegardes PostgreSQL automatisées ;
- restauration PostgreSQL testée ;
- sauvegardes et contrôle des fichiers Drive ;
- chiffrement des sauvegardes ;
- port PostgreSQL non exposé publiquement ;
- accès limité au backend ;
- secrets hors dépôt ;
- OAuth avec scopes minimaux ;
- absence de partage public Drive ;
- journalisation sans contenu personnel inutile.

Cette architecture ne supprime pas tous les coûts potentiels : VPS, domaine, SMTP, sauvegardes et éventuels services externes restent à surveiller.
