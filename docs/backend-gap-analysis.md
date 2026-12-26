# Audit du backend — MonarQue Collaboration Portal

Date de référence : 25 décembre 2026

## Décision

Le backend est stabilisé pour poursuivre la conception Figma et préparer le
frontend, avec une réserve importante : l'ouverture publique et la production
restent bloquées tant que le déploiement préproduction, les sauvegardes
restaurées et l'intégration CI réelle ne sont pas validés. Le périmètre métier
V1 est implémenté dans l'API NestJS/Prisma, avec PostgreSQL, SMTP Hostinger et
Google Drive vérifiés dans l'environnement Docker local.

## État vérifié

### Présent

- API NestJS préfixée par `/api`.
- Schéma PostgreSQL/Prisma et migrations versionnées.
- Création d'une candidature spontanée.
- Référence candidate et statut public.
- Registre serveur des six acceptations obligatoires, avec versions contrôlées,
  source de collecte et révocation séparée du recontact.
- Accès candidat par code e-mail, token hashé, expiration et révocation.
- Lecture et modification restreintes du dossier candidat.
- Demande de suppression journalisée.
- Upload, téléchargement et suppression de fichiers Google Drive.
- Limite de taille à 10 Mo et liste MIME initiale.
- Headers de sécurité de base et rate limit mémoire.
- CI de typecheck, lint, tests et build.
- Administration protégée, notes privées, historique des statuts et audit.
- Session opérateur navigateur HttpOnly, révocation et expiration, avec page de
  connexion interne ; les secrets d’environnement restent hors du frontend.
- Communications officielles avec journal `PENDING`/`SENT`/`FAILED`.
- Modèles, exercices, invitations, soumissions déclarées IA et observations
  privées d'évaluation.
- Inventaires d'exploitation protégés pour les échecs Drive, le nettoyage des
  accès expirés et la revue de rétention à 24 mois calendaires.
- Image Docker de l'API et Compose PostgreSQL/API.

### Partiel ou à durcir avant production

- Le rate limit n'est pas partagé entre instances et n'est pas persistant.
- Les contrôles d'upload vérifient le MIME déclaré mais pas le contenu réel.
- Les tests automatisés CI restent majoritairement des tests de services avec
  mocks ; le parcours HTTP réel exécuté localement doit être ajouté à la CI.
- L'authentification interne utilise les tokens d'environnement de lancement
  comme secrets d'entrée ; une gestion multi-utilisateur Google/OIDC reste hors
  V1 de lancement.
- La réconciliation Drive et la purge de rétention sont préparées par des
  inventaires, mais une procédure opérée et testée de reprise/restauration doit
  encore être livrée.

### Hors périmètre ou restant à livrer

- Telegram facultatif et notifications secondaires.
- Sauvegardes/restauration automatisées et testées sur l'environnement cible.
- Déploiement API/Caddy/HTTPS complet sur préproduction puis production.
- Tests HTTP réels intégrés à la CI.

## Critères de sortie backend

Le backend sera déclaré prêt pour le frontend métier uniquement lorsque :

1. les contrats et modèles couvrent le périmètre V1 confirmé ;
2. le parcours candidature fonctionne de bout en bout avec PostgreSQL, Drive
   et SMTP de test ;
3. un candidat ne peut accéder qu'à son dossier ;
4. l'espace interne dispose d'une authentification et de permissions testées ;
5. les évaluations et communications ont leurs modèles, routes et audits ;
6. les erreurs d'intégration sont récupérables et réconciliables ;
7. la rétention, la suppression et les sauvegardes sont vérifiées ;
8. les tests d'intégration et end-to-end passent dans CI ;
9. la documentation API décrit le comportement réel ;
10. aucune collecte publique réelle n'est activée avant la validation finale.

## Vérifications initiales et validation actuelle

- Typecheck API : réussi.
- Build API : réussi.
- Lint API : réussi.
- Tests API actuels : 30 réussis.
- Validation Prisma avec `DATABASE_URL` fourni : réussie.
- Validation globale du dépôt : réussie (`format`, `typecheck`, `lint`, tests,
  build).

Une validation Docker réelle a également été exécutée le 25 décembre 2026 :

- PostgreSQL et API healthy ;
- 8 migrations Prisma appliquées ;
- `GET /api/health` réussi ;
- authentification SMTP Hostinger réussie avec `contact@monarquegrp.com`, sans
  exposer le mot de passe ;
- candidature synthétique créée puis supprimée, avec reçu e-mail déclenché ;
- accès candidat demandé, audité et protégé contre un code invalide ;
- routes admin vérifiées avec refus HTTP 401 sans token et séparation reviewer /
  décideur HTTP 403 ;
- upload puis suppression réels vérifiés dans Google Drive ;
- aucune donnée synthétique conservée après le test.

## Avancement depuis l'audit

Les lots suivants ont depuis été ajoutés et validés par tests de services et,
pour les intégrations concernées, par un parcours Docker réel :

- types de candidature, doublons actifs et confirmation non salariée ;
- accusé de réception e-mail ;
- audit des demandes de code ;
- espace interne de lancement avec session HttpOnly dérivée des tokens
  d'environnement, notes, statuts et historique ;
- communications officielles, livraison e-mail et messages candidat publiés.

Depuis cet audit, le frontend public consomme l'API réelle, le brouillon exclut
les fichiers, le parcours candidat couvre les messages et évaluations, et une
sonde `/api/health/ready` vérifie PostgreSQL, Drive, SMTP et le secret d'accès.
L'espace interne dispose désormais d'une page de connexion et d'une session
HttpOnly ; aucun token admin n'est exposé au navigateur.

Cela ne constitue pas encore une validation de production. Les prochaines
conditions de sortie sont la validation du Compose production avec ses vrais
secrets, la restauration d'une sauvegarde sur environnement isolé, l'ajout du
smoke test HTTP à la CI et la revue finale des secrets, logs et permissions.
