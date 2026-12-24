# Plan de développement phase par phase

## Règle absolue : Figma avant frontend

Aucune interface frontend ne doit être développée dans Next.js avant d’avoir été :

1. conçue dans Figma ;
2. vérifiée visuellement et fonctionnellement ;
3. validée par MonarQue Group ;
4. documentée pour l’implémentation ;
5. figée sous une version identifiable.

Le code frontend matérialise une conception Figma validée. Il ne doit pas devenir le lieu où l’interface est improvisée.

Cette règle s’applique aux pages, composants, formulaires, états, messages d’erreur, états vides, états de chargement, affichages mobiles, affichages desktop et espaces authentifiés.

## Principe d’organisation

Le développement est organisé par verticales fonctionnelles. Une verticale n’est terminée que lorsque son backend, son frontend, son intégration, ses tests et sa documentation sont terminés.

Le backend peut commencer avant la fin de la maquette uniquement pour :

- définir le modèle de données ;
- définir les contrats API ;
- préparer les migrations ;
- implémenter les services sans interface ;
- écrire les tests unitaires et d’intégration.

Le frontend correspondant reste bloqué jusqu’à la validation Figma.

## Cycle obligatoire de chaque verticale

Chaque fonctionnalité suit toujours cet ordre :

1. clarification du besoin ;
2. modélisation du domaine ;
3. contrat API et données ;
4. conception Figma ;
5. revue et validation Figma ;
6. implémentation backend ;
7. implémentation frontend fidèle à Figma ;
8. intégration frontend-backend ;
9. tests fonctionnels, visuels et responsive ;
10. revue de sécurité et d’accessibilité ;
11. documentation ;
12. validation de la verticale ;
13. passage à la verticale suivante.

## Phase 0 — Gouvernance et préparation

### Objectif

Créer un cadre de travail qui empêche la dispersion et la dette technique.

### Travaux

- confirmer le périmètre V1 ;
- créer les environnements local, préproduction et production ;
- définir les conventions Git ;
- définir les conventions de nommage ;
- définir la stratégie de branches et de pull requests ;
- préparer le suivi des décisions techniques ;
- préparer Figma avec une page de design system ;
- définir les règles de validation visuelle ;
- préparer les comptes et secrets hors dépôt ;
- vérifier le VPS, Docker, PostgreSQL, les sauvegardes et HTTPS.

### Sortie obligatoire

- environnement de développement fonctionnel ;
- dépôt organisé ;
- conventions écrites ;
- fichier de variables d’environnement exemple sans secret ;
- fichier Figma principal créé ;
- aucune fonctionnalité métier encore codée.

## Phase 1 — Architecture métier et contrats API

### Objectif

Stabiliser le cœur métier avant de construire les interfaces.

### Backend

- initialiser NestJS ;
- initialiser PostgreSQL et Prisma ;
- créer les migrations initiales ;
- modéliser les candidats ;
- modéliser les candidatures ;
- modéliser les domaines de contribution ;
- modéliser les statuts ;
- modéliser les consentements ;
- modéliser les événements d’audit ;
- modéliser les fichiers et leurs références Google Drive ;
- définir les erreurs métier ;
- définir les contrats OpenAPI ;
- écrire les premiers tests.

### Frontend et Figma

Aucune interface métier ne doit encore être codée. Figma peut préparer :

- les fondations visuelles ;
- la grille ;
- la typographie ;
- les couleurs ;
- les icônes ;
- les boutons ;
- les champs ;
- les messages ;
- les états génériques.

### Sortie obligatoire

- schéma PostgreSQL versionné ;
- contrats API documentés ;
- tests backend de base ;
- design system Figma validé ;
- aucune divergence entre modèle métier et documentation.

## Phase 2 — Site public institutionnel

### Objectif

Construire la partie publique qui explique le modèle de collaboration sans exposer les projets internes.

### Figma avant code

Concevoir et valider :

- accueil ;
- présentation de MonarQue Collaboration ;
- principes de collaboration ;
- domaines de contribution ;
- types de collaboration ;
- Kolwezi et Lubumbashi ;
- règles d’évaluation ;
- politique d’utilisation de l’IA ;
- confidentialité ;
- conditions d’utilisation ;
- navigation ;
- footer ;
- responsive mobile, tablette et desktop.

### Backend

- configuration publique ;
- contenu administrable si nécessaire ;
- endpoints publics strictement limités ;
- protection contre les abus ;
- journalisation technique sans données personnelles inutiles.

### Frontend

- reproduire fidèlement Figma ;
- respecter les composants validés ;
- gérer les états de chargement et d’erreur ;
- vérifier chaque breakpoint ;
- ne publier aucun détail sensible sur MonarQue Connect ou ShuleOps.

### Sortie obligatoire

- site public fidèle à Figma ;
- audit responsive ;
- audit accessibilité de base ;
- tests de navigation ;
- validation du contenu public.

## Phase 3 — Système de candidature

### Objectif

Permettre les candidatures ciblées, spontanées et les recommandations.

### Figma avant code

Concevoir et valider :

- choix du type de candidature ;
- sélection du domaine principal ;
- sélection des domaines secondaires ;
- formulaire commun ;
- sections dynamiques par profil ;
- upload de fichiers ;
- consentements ;
- récapitulatif ;
- confirmation ;
- erreurs de validation ;
- reprise après interruption ;
- version mobile complète.

### Backend

- endpoints de candidature ;
- validation serveur ;
- règles de cohérence ;
- détection des doublons ;
- création de la référence ;
- enregistrement PostgreSQL ;
- téléversement Google Drive ;
- états d’upload ;
- réconciliation PostgreSQL/Drive ;
- e-mail de confirmation ;
- audit des événements importants.

### Frontend

- formulaire multi-étapes conforme à Figma ;
- sauvegarde contrôlée de progression si nécessaire ;
- validation utilisateur ;
- messages clairs ;
- upload sécurisé ;
- récapitulatif avant envoi.

### Sortie obligatoire

- une candidature fictive complète fonctionne de bout en bout ;
- les données structurées sont dans PostgreSQL ;
- les fichiers sont dans Google Drive ;
- aucune pièce jointe ne reste sur le disque applicatif du VPS ;
- l’e-mail de confirmation est reçu ;
- les erreurs d’intégration sont récupérables.

## Phase 4 — Accès et espace candidat

### Objectif

Permettre au candidat de suivre sa candidature sans créer de mot de passe.

### Figma avant code

Concevoir et valider :

- page d’accès ;
- saisie du code ;
- lien expiré ;
- code incorrect ;
- trop de tentatives ;
- tableau de suivi ;
- statut ;
- prochaines étapes ;
- messages officiels ;
- invitation à une évaluation ;
- demande de correction ou de suppression ;
- état vide ;
- affichage mobile.

### Backend

- génération de tokens sécurisés ;
- expiration ;
- usage unique ou usage limité ;
- limitation des tentatives ;
- envoi par e-mail ;
- lecture strictement filtrée ;
- aucune exposition des notes internes ;
- traçabilité des accès.

### Frontend

- parcours d’accès fidèle à Figma ;
- affichage uniquement des informations autorisées ;
- gestion complète des états d’erreur ;
- déconnexion et expiration propres.

### Sortie obligatoire

- le candidat accède uniquement à son dossier ;
- un candidat ne peut jamais accéder à celui d’un autre ;
- les notes internes sont invisibles ;
- les tokens expirés sont refusés ;
- les tests d’autorisation passent.

## Phase 5 — Espace interne d’analyse

### Objectif

Fournir à MonarQue Group l’outil de gestion et de décision.

### Figma avant code

Concevoir et valider :

- connexion administrateur ;
- tableau de bord ;
- liste des candidats ;
- recherche ;
- filtres ;
- fiche candidat ;
- historique ;
- timeline des événements ;
- documents ;
- statuts ;
- notes ;
- décisions ;
- messages ;
- alertes d’erreur ;
- vues responsive adaptées à l’usage interne.

### Backend

- authentification administrateur ;
- autorisations ;
- recherche et filtres ;
- lecture des candidatures ;
- gestion des statuts ;
- historique immuable des événements importants ;
- notes privées ;
- audit ;
- accès contrôlé aux fichiers Drive ;
- actions réservées à Ameno Kizele pour les statuts définitifs.

### Frontend

- interface interne conforme à Figma ;
- séparation claire entre données publiques et notes privées ;
- confirmation des actions sensibles ;
- affichage des erreurs ;
- filtres fiables ;
- navigation rapide.

### Sortie obligatoire

- Ameno Kizele peut analyser et décider ;
- les observations peuvent être ajoutées selon les permissions ;
- toutes les décisions importantes sont historisées ;
- aucun utilisateur non autorisé ne voit les dossiers.

## Phase 6 — Système d’évaluation

### Objectif

Évaluer les compétences réelles sans interdire l’IA, mais sans confondre assistance IA et compétence personnelle.

### Figma avant code

Concevoir et valider :

- invitation à une évaluation ;
- consignes ;
- déclaration d’usage de l’IA ;
- exercice ;
- dépôt de réponse ;
- partie sans IA ;
- partie avec IA autorisée ;
- défense ;
- modification imprévue ;
- statut de progression ;
- résultat communiqué au candidat.

### Backend

- modèles d’évaluation ;
- compétences ;
- niveaux ;
- exercices ;
- critères ;
- réponses ;
- déclarations IA ;
- observations ;
- scores internes ;
- invitations ;
- délais ;
- événements d’audit ;
- fichiers de réponse dans Google Drive.

### Frontend

- espace d’évaluation candidat ;
- interface interne de correction ;
- grille structurée ;
- séparation des parties avec et sans IA ;
- affichage cohérent des statuts.

### Sortie obligatoire

- évaluation personnalisée possible ;
- partie sans IA identifiable ;
- usage de l’IA déclaré ;
- aucune décision automatique définitive ;
- exercice non transformé en production gratuite.

## Phase 7 — Communication et suivi opérationnel

### Objectif

Rendre le processus fiable et traçable.

### Figma avant code

Concevoir et valider :

- modèles d’e-mails ;
- centre de messages candidat ;
- notifications internes ;
- rappels ;
- refus ;
- invitation à repostuler ;
- notifications d’erreur ;
- préférences de communication.

### Backend

- SMTP ;
- Telegram facultatif ;
- modèles versionnés ;
- journal des envois ;
- reprise après échec ;
- préférences de canal ;
- relances contrôlées ;
- archivage.

### Frontend

- gestion des messages ;
- affichage des communications officielles ;
- états d’envoi ;
- préférences autorisées.

### Sortie obligatoire

- chaque communication importante est traçable ;
- e-mail prioritaire ;
- Telegram secondaire ;
- aucun WhatsApp ;
- les échecs d’envoi sont visibles et récupérables.

## Phase 8 — Protection, qualité et ouverture contrôlée

### Objectif

Vérifier que le portail est réellement exploitable avant d’accepter de vraies candidatures.

### Travaux

- tests unitaires ;
- tests d’intégration ;
- tests end-to-end ;
- tests de permissions ;
- tests des tokens ;
- tests PostgreSQL ;
- tests Google Drive ;
- tests de sauvegarde ;
- tests de restauration ;
- tests d’expiration et de suppression ;
- tests mobiles ;
- audit des logs ;
- audit des secrets ;
- audit des textes légaux ;
- test avec données fictives ;
- test d’indisponibilité temporaire de Google Drive ;
- test de réconciliation PostgreSQL/Drive ;
- test de charge raisonnable ;
- déploiement en préproduction ;
- validation finale ;
- ouverture publique progressive.

## Règle de passage entre phases

On ne passe pas à la phase suivante si l’une des conditions suivantes est vraie :

- la maquette Figma n’est pas validée ;
- le backend n’est pas testé ;
- le frontend ne correspond pas à Figma ;
- les états d’erreur n’existent pas ;
- les permissions ne sont pas vérifiées ;
- la documentation est incomplète ;
- une décision métier importante reste implicite ;
- une dette technique bloque la compréhension du module précédent.

## Définition de “terminé”

Une fonctionnalité est terminée uniquement lorsque :

- son besoin est documenté ;
- son modèle de données est validé ;
- son contrat API est documenté ;
- sa maquette Figma est validée ;
- son frontend est fidèle à Figma ;
- son backend fonctionne ;
- les tests passent ;
- les erreurs sont gérées ;
- les permissions sont vérifiées ;
- la sécurité est revue ;
- la documentation est à jour ;
- la fonctionnalité fonctionne sur mobile et desktop.

## Ordre de réalisation recommandé

1. fondations et environnement ;
2. architecture métier et contrats API ;
3. design system Figma ;
4. site public ;
5. candidatures ;
6. espace candidat ;
7. espace interne ;
8. évaluations ;
9. communications ;
10. sécurité, tests et ouverture contrôlée.
