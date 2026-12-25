# Backend Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Compléter et stabiliser le backend V1 du portail avant toute implémentation frontend métier.

**Architecture:** Le backend reste un monorepo NestJS + Prisma + PostgreSQL. Les modules sont séparés par domaine : candidature, accès candidat, fichiers, administration, évaluation, communication et exploitation. Google Drive reste isolé derrière le service de stockage et SMTP derrière un service de messagerie.

**Tech Stack:** TypeScript, NestJS 11, Prisma 6, PostgreSQL 17, Google Drive API, Nodemailer, Node test runner, Docker Compose.

**Spec:** `docs/functional-specification-v1.md`, `docs/api-contracts-v1.md`, `docs/development-plan.md`, `docs/backend-gap-analysis.md`

## Global Constraints

- Le frontend métier reste bloqué jusqu'à la stabilisation et la validation du backend.
- PostgreSQL est la base structurée officielle ; Google Drive privé est le stockage documentaire.
- Aucun secret ni fichier candidat ne doit être ajouté au dépôt ou aux logs.
- Les notes internes, scores et décisions privées ne sont jamais exposés au candidat.
- L'e-mail est le canal officiel ; Telegram est facultatif ; WhatsApp est exclu.
- Aucune décision définitive n'est entièrement automatisée.
- Chaque verticale doit avoir tests, documentation et audit des permissions.

## Review Focus

- Rejeu d'une création candidate : aucune candidature partiellement créée ne doit être présentée comme complète.
- Accès croisé par référence : un token valide ne doit pas donner accès à une autre référence.
- Échec SMTP/Drive : l'état et la reprise doivent être explicites et audités.
- Statut définitif : seul le rôle autorisé doit pouvoir le modifier.
- Suppression/rétention : les données et fichiers doivent rester cohérents et récupérables selon la politique.

### Task 1: Contrats et modèle métier de candidature

**Files:** `apps/api/prisma/schema.prisma`, migrations, DTOs, services et tests candidats.

- [x] Ajouter les types de candidature, champs candidat requis, consentements séparés et statuts V1.
- [x] Ajouter la détection des doublons et les règles de cohérence.
- [x] Ajouter les tests de création ciblée, spontanée, recommandation, consentements et doublons.
- [x] Générer la migration et valider Prisma.

### Task 2: Parcours de dépôt complet et e-mails de réception

**Files:** module candidature, module communication, DTO multipart, tests intégration.

- [x] Orchestrer la création, les métadonnées de fichiers et l'accusé de réception.
- [ ] Rendre les erreurs SMTP/Drive explicites et récupérables.
- [ ] Tester le parcours complet avec des adaptateurs contrôlés.

### Task 3: Accès candidat durci

**Files:** access module, guards, tests HTTP.

- [x] Ajouter audit des demandes, vérifications, révocations et expirations.
- [ ] Ajouter invalidation et nettoyage contrôlé des codes/sessions.
- [ ] Tester toutes les réponses HTTP et les accès croisés.

### Task 4: Espace interne et gouvernance

**Files:** nouveau module `admin`, modèles utilisateurs/rôles, contrôleurs et tests.

- [x] Implémenter une authentification interne de lancement par secrets d'environnement.
- [x] Ajouter recherche, filtres, fiche, notes privées, statuts et audit.
- [x] Réserver les statuts définitifs au décideur autorisé.

### Task 5: Évaluations

**Files:** nouveau module `assessments`, modèles, services, routes et tests.

- [ ] Modéliser modèles, exercices, invitations, réponses, déclarations IA et observations.
- [ ] Séparer explicitement données candidates et scores internes.
- [ ] Ajouter dépôt de réponses et traçabilité Drive.

### Task 6: Communications et exploitation

**Files:** nouveau module `communications`, rétention, réconciliation, jobs/scripts.

- [x] Ajouter messages officiels, journal de livraison et erreurs d'envoi.
- [ ] Ajouter réconciliation PostgreSQL/Drive et traitement des uploads échoués.
- [ ] Ajouter rétention 24 mois, archivage et demande de suppression contrôlée.

### Task 7: Production et CI

**Files:** Docker Compose, Caddy, CI, documentation d'exploitation.

- [ ] Conteneuriser l'API et préparer les environnements.
- [ ] Documenter secrets, sauvegarde/restauration, observabilité et déploiement.
- [ ] Corriger la validation globale et ajouter les tests d'intégration CI.

### Task 8: Validation finale avant frontend

- [ ] Exécuter les parcours fictifs complets.
- [ ] Exécuter les tests de sécurité, permissions, rétention, sauvegarde et restauration.
- [ ] Mettre à jour les contrats API et le statut de sortie.
- [ ] Ne débloquer le frontend qu'après validation explicite de tous les critères.
