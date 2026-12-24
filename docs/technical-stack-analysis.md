# Analyse de la stack technique

## Décision retenue

MonarQue Group ne souhaite pas stocker les dossiers candidats sur le VPS.

Pour la V1, nous utiliserons donc une architecture « Drive-first » :

> **Next.js + NestJS sur le VPS, Google Drive privé pour les fichiers, Google Sheets privé pour les données structurées et l’historique.**

Le VPS hébergera le code, les conteneurs et les secrets techniques, mais ne conservera pas les dossiers candidats ni les documents reçus.

## Stack V1

| Couche | Choix |
|---|---|
| Frontend | Next.js + TypeScript |
| Backend | NestJS + TypeScript |
| UI | Tailwind CSS |
| Validation | Zod |
| Persistance structurée V1 | Google Sheets API |
| Stockage documentaire | Google Drive API |
| Authentification candidat | Tokens e-mail internes à usage unique |
| Authentification admin | Compte Google autorisé |
| E-mails | SMTP MonarQue existant |
| Notifications | Telegram Bot API facultatif |
| Reverse proxy | Caddy |
| HTTPS | Let’s Encrypt |
| Déploiement | Docker Compose |
| Tests | Vitest, Testing Library, Playwright |
| Code | GitHub Free |
| Base de données traditionnelle | Aucune en V1 |

## Organisation Google Drive

Un dossier privé principal sera créé pour le portail :

MonarQue Collaboration Portal /

Sous-dossiers :

- applications/
- documents/
- assessments/
- messages/
- exports/
- archives/

Chaque candidat recevra un dossier interne identifié par un identifiant technique, jamais par son nom dans le chemin public.

Exemple :

MC-2026-000001/

Ce dossier pourra contenir :

- les fichiers envoyés ;
- les documents d’évaluation ;
- les exports ;
- les pièces administratives nécessaires.

Aucun dossier ne sera partagé publiquement avec le candidat.

## Organisation Google Sheets

Un classeur privé servira d’index opérationnel, avec des feuilles séparées :

- applications ;
- candidate_contacts ;
- application_events ;
- assessment_records ;
- messages ;
- settings.

Le backend sera le seul à écrire dans ce classeur. Les modifications manuelles directes seront limitées afin de préserver l’historique et la cohérence.

Google Sheets fournit des opérations de lecture, d’écriture, d’ajout de lignes et de mises à jour groupées via son API. 

## Sécurité Google

L’intégration utilisera :

- un compte Google dédié à MonarQue Group ;
- un dossier Drive dédié au portail ;
- OAuth 2.0 ;
- les scopes les plus étroits possibles ;
- aucun partage public ;
- aucun lien « toute personne disposant du lien » ;
- un refresh token stocké chiffré sur le VPS ;
- rotation et révocation possibles ;
- journalisation des opérations sensibles.

Google recommande d’utiliser les scopes les plus limités possibles et de privilégier drive.file lorsqu’il suffit pour les fichiers gérés par l’application.

L’application créera et gérera uniquement les fichiers de son dossier dédié. Elle ne demandera pas un accès général à tout le Drive.

## Candidat et espace de suivi

Le candidat recevra :

- une référence de candidature ;
- un lien sécurisé ;
- un code à usage limité ;
- les informations générales de suivi.

Le backend vérifie le token, lit les données nécessaires dans Google Sheets et renvoie uniquement les informations autorisées.

Le candidat ne reçoit jamais :

- l’accès au classeur ;
- l’accès au dossier Drive ;
- un lien direct vers les fichiers internes ;
- les notes d’évaluation ;
- les observations privées.

## Documents et transferts

Les fichiers seront envoyés directement vers Google Drive via le backend.

Le backend devra :

- contrôler le type MIME ;
- limiter la taille ;
- refuser les exécutables ;
- générer un nom interne ;
- utiliser l’upload résumable ;
- vérifier la réponse Drive ;
- enregistrer l’identifiant du fichier ;
- ne pas conserver le fichier sur disque après transfert.

L’API Google Drive prend en charge les uploads résumables, adaptés aux interruptions réseau et aux fichiers plus volumineux.

## Ce qui reste sur le VPS

Le VPS ne conservera pas les dossiers candidats.

Il contiendra uniquement :

- le code Next.js ;
- le code NestJS ;
- les images et assets publics ;
- les secrets chiffrés ou injectés par environnement ;
- les logs techniques minimisés ;
- les fichiers temporaires immédiatement supprimés après traitement.

Les logs ne devront jamais contenir :

- CV ;
- numéros de téléphone ;
- adresse e-mail complète ;
- contenu de candidature ;
- documents ;
- tokens d’accès.

## Limites de cette architecture

Google Sheets n’est pas une base de données classique.

Cette approche convient à la V1 parce que :

- le volume initial sera faible ;
- le nombre d’administrateurs sera très limité ;
- les écritures seront contrôlées par le backend ;
- l’objectif est de ne pas stocker les données sur le VPS ;
- les coûts supplémentaires doivent rester nuls.

Elle deviendra insuffisante si :

- le nombre de candidats augmente fortement ;
- plusieurs évaluateurs écrivent simultanément ;
- les recherches deviennent complexes ;
- les évaluations deviennent nombreuses ;
- les notifications nécessitent une file de traitement importante ;
- l’historique devient volumineux.

## Évolution prévue

L’architecture doit isoler un StoragePort interne :

- GoogleDriveSheetsStorage pour la V1 ;
- PostgresStorage plus tard ;
- éventuellement un autre stockage sécurisé si nécessaire.

Le reste de l’application ne doit jamais dépendre directement des appels Google. Ainsi, une migration vers PostgreSQL ou un autre système restera possible sans réécrire le portail entier.

## Décision finale

Pour la première version :

> **Next.js + NestJS auto-hébergés sur le VPS, Google Drive privé pour les documents et Google Sheets privé pour les données structurées.**

Cette solution respecte l’objectif de ne pas stocker les dossiers candidats sur le VPS et de ne pas ajouter d’abonnement au lancement.
