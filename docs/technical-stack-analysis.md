# Analyse de la stack technique

## Décision retenue

Pour la V1, MonarQue Group retient une architecture hybride :

**Next.js + NestJS + PostgreSQL sur le VPS, Google Drive privé pour les fichiers.**

PostgreSQL devient la source principale des données structurées. Google Drive conserve les CV, pièces jointes, réponses et autres fichiers. Le backend ne conserve pas les fichiers candidats sur le disque du VPS.

## Stack V1

| Couche                    | Choix                                 |
| ------------------------- | ------------------------------------- |
| Frontend                  | Next.js + TypeScript                  |
| Backend                   | NestJS + TypeScript                   |
| UI                        | Tailwind CSS                          |
| Validation                | Zod                                   |
| Base structurée           | PostgreSQL sur le VPS                 |
| Stockage documentaire     | Google Drive API                      |
| ORM                       | Prisma                                |
| Authentification candidat | Tokens e-mail internes à usage unique |
| Authentification admin    | Compte Google autorisé                |
| E-mails                   | SMTP MonarQue existant                |
| Notifications             | Telegram Bot API facultatif           |
| Reverse proxy             | Caddy                                 |
| HTTPS                     | Let’s Encrypt                         |
| Déploiement               | Docker Compose                        |
| Tests                     | Vitest, Testing Library, Playwright   |
| Code                      | GitHub Free                           |

## Répartition des responsabilités

PostgreSQL conserve :

- profils candidats ;
- coordonnées et préférences de communication ;
- candidatures et domaines ;
- statuts ;
- consentements ;
- évaluations et observations internes ;
- messages ;
- événements et journal d’audit ;
- références et métadonnées des fichiers ;
- états d’intégration et d’erreur.

Google Drive conserve :

- CV ;
- portfolios et pièces jointes ;
- réponses aux exercices ;
- livrables d’évaluation ;
- exports et archives documentaires.

PostgreSQL ne stocke pas les octets des fichiers. Il stocke notamment l’identifiant Drive, le nom interne, le type MIME, la taille, le hash éventuel, la date d’upload et le statut de synchronisation.

## Flux d’un fichier

1. PostgreSQL crée ou réserve la candidature.
2. Le backend valide le type MIME et la taille.
3. Le backend téléverse le fichier vers le dossier Drive privé du candidat.
4. Google Drive retourne son identifiant.
5. PostgreSQL enregistre cet identifiant et passe le fichier à l’état uploaded.
6. En cas d’erreur, le fichier reste à l’état upload_failed et un mécanisme de reprise est déclenché.

Une transaction PostgreSQL ne peut pas englober directement une opération Google Drive. Il faut donc prévoir une machine d’états, des opérations idempotentes et une tâche de réconciliation.

## Sécurité et sauvegardes

- PostgreSQL n’est accessible qu’au backend et à l’administration autorisée ;
- le port PostgreSQL n’est pas exposé publiquement ;
- les secrets sont injectés par environnement ;
- les sauvegardes sont chiffrées et stockées séparément du VPS ;
- la restauration est testée régulièrement ;
- Google Drive reste privé ;
- aucun lien Drive public n’est envoyé au candidat ;
- les journaux ne contiennent pas de données personnelles inutiles ;
- les fichiers temporaires sont supprimés après transfert.

Le compte Google et les identifiants OAuth ne sont jamais codés en dur dans le dépôt.

## Évolution

L’application utilise une couche de persistance interne afin d’isoler le domaine métier de Prisma et de l’API Google Drive. PostgreSQL et Google Drive peuvent ainsi évoluer indépendamment.

## Décision finale

**PostgreSQL est la base de données officielle de la V1 sur le VPS. Google Drive privé est le stockage officiel des fichiers.**

Firebase, Supabase, Appwrite et Google Sheets ne sont pas utilisés comme stockage principal de la V1.
