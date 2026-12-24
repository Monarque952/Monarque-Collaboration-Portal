# Analyse de la stack technique

## Décision retenue

MonarQue Group souhaite construire son propre système et ne pas dépendre de Firebase, Supabase Cloud ou d’un autre backend-as-a-service.

Le portail sera donc un monolithe modulaire auto-hébergé sur notre VPS, avec des composants standards et maîtrisables.

Nous ne réinventerons pas les primitives sensibles. Nous utiliserons des bibliothèques éprouvées pour le hachage, les tokens, la validation, les e-mails et les accès base de données.

## Stack officielle

| Couche | Choix |
|---|---|
| Frontend public et espaces | Next.js + TypeScript |
| UI | Tailwind CSS + composants accessibles |
| Formulaires | React Hook Form + Zod |
| Backend | NestJS + TypeScript |
| Architecture | Monolithe modulaire API-first |
| Base de données | PostgreSQL |
| Accès aux données | Prisma |
| Authentification | Module interne avec tokens e-mail sécurisés |
| Autorisations | Guards NestJS + permissions métier |
| Fichiers | stockage privé sur volume VPS |
| E-mails | SMTP MonarQue existant |
| Notifications | Telegram Bot API facultatif |
| Tâches différées | PostgreSQL + worker NestJS au départ |
| Reverse proxy | Caddy |
| HTTPS | Let’s Encrypt via Caddy |
| Déploiement | Docker Compose |
| Tests | Vitest, Testing Library, Playwright et tests NestJS |
| CI/CD | GitHub Actions avec contrôles ciblés |
| Sauvegardes | pg_dump + sauvegarde chiffrée des fichiers |
| Observabilité | logs structurés, health checks et alertes |

## Pourquoi cette stack

### Cohérence avec MonarQue Connect

MonarQue Connect utilise déjà une approche NestJS, TypeScript, Prisma, PostgreSQL et monolithe modulaire. Réutiliser cette base :

- réduit le nombre de technologies à maîtriser ;
- facilite la maintenance ;
- évite de créer une architecture isolée ;
- permet de partager des conventions ;
- prépare une éventuelle mutualisation de modules ;
- permet de faire évoluer le portail avec les standards internes de MonarQue Group.

### Contrôle complet

Cette approche nous donne le contrôle sur :

- les données ;
- l’authentification ;
- les règles de candidature ;
- les permissions ;
- l’historique ;
- les évaluations ;
- les fichiers ;
- les coûts ;
- le déploiement ;
- les migrations.

## Authentification interne

Nous ne devons pas concevoir de cryptographie maison.

Le module d’authentification utilisera :

- tokens aléatoires générés par une bibliothèque cryptographique standard ;
- stockage uniquement du hash des tokens ;
- expiration courte ;
- usage unique ;
- révocation ;
- limitation des tentatives ;
- protection contre l’énumération des e-mails ;
- sessions sécurisées ;
- cookies HTTP-only et SameSite ;
- séparation stricte candidat / administrateur.

Le candidat recevra un lien sécurisé et un code par e-mail. Le backend vérifiera le token, créera une session limitée et enregistrera l’événement dans l’audit.

## Autorisation

Les autorisations seront appliquées côté serveur.

Exemples de rôles futurs :

- super administrateur ;
- administrateur de sélection ;
- évaluateur technique ;
- évaluateur commercial ;
- lecteur limité ;
- gestionnaire des communications.

Au lancement, Ameno Kizele restera le seul utilisateur autorisé à modifier les statuts définitifs.

## Stockage des fichiers

Les fichiers candidats seront stockés dans un volume privé du VPS.

Règles :

- aucun répertoire public ;
- noms de fichiers générés par le serveur ;
- vérification MIME et extension ;
- limite de taille ;
- antivirus ou analyse de fichier avant conservation si nécessaire ;
- téléchargement via URL temporaire ou flux authentifié ;
- suppression contrôlée ;
- journalisation ;
- sauvegarde chiffrée séparée du VPS.

Google Drive ne sera pas une dépendance initiale.

## E-mails

Le backend utilisera le SMTP de MonarQue Group déjà disponible.

E-mails prévus :

- confirmation de candidature ;
- lien d’accès candidat ;
- code de récupération ;
- demande d’information ;
- invitation à une évaluation ;
- changement de statut ;
- refus ;
- invitation à repostuler.

Avant l’ouverture publique, nous vérifierons SPF, DKIM, DMARC, la délivrabilité et les limites de l’adresse utilisée.

## Tâches différées

Nous ne mettrons pas Redis ou Kafka dans la V1.

Les tâches simples seront gérées par :

- table de jobs PostgreSQL ;
- statut de traitement ;
- tentatives limitées ;
- verrouillage transactionnel ;
- worker NestJS ;
- journal des erreurs.

Redis ne sera ajouté que si les tâches, notifications ou évaluations justifient réellement sa présence.

## Données principales

Tables prévues :

- applications ;
- candidate_profiles ;
- candidate_documents ;
- collaboration_domains ;
- candidate_messages ;
- application_events ;
- assessment_assignments ;
- assessment_submissions ;
- assessment_reviews ;
- evaluation_templates ;
- notifications ;
- admin_users ;
- audit_logs ;
- background_jobs ;
- system_settings.

## IA d’assistance

L’IA sera intégrée plus tard derrière un service serveur contrôlé.

Elle pourra :

- résumer une candidature ;
- extraire les compétences déclarées ;
- repérer des incohérences ;
- proposer des questions ;
- aider à préparer un exercice ;
- préparer une synthèse.

Elle ne prendra jamais seule la décision finale et aucune clé d’IA ne sera exposée dans le frontend.

## Ce que nous construisons réellement

Nous ne construisons pas :

- notre propre base de données ;
- notre propre serveur HTTP ;
- notre propre protocole TLS ;
- notre propre algorithme cryptographique ;
- notre propre client e-mail ;
- notre propre système de conteneurs.

Nous construisons uniquement :

- le domaine métier MonarQue Collaboration ;
- le modèle des candidatures ;
- les règles de sélection ;
- les évaluations ;
- les espaces public, candidat et administrateur ;
- les workflows ;
- les intégrations nécessaires.

## Risques

Cette architecture exige :

- un VPS correctement administré ;
- des sauvegardes réellement testées ;
- une surveillance ;
- des mises à jour ;
- une procédure de récupération ;
- une bonne discipline de sécurité.

Un seul VPS sans sauvegarde externe serait insuffisant pour des données de candidats.

## Décision finale

> **Next.js + NestJS + TypeScript + Prisma + PostgreSQL + Docker Compose + Caddy, entièrement auto-hébergés sur notre VPS.**

Cette architecture respecte notre objectif : ne payer aucun nouvel abonnement au lancement et conserver la maîtrise complète du système.
