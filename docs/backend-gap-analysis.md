# Audit du backend — MonarQue Collaboration Portal

Date de référence : 25 décembre 2026

## Décision

Le backend n'est pas terminé et ne doit pas encore être considéré comme une
base stabilisée pour un frontend métier. Il implémente une fondation NestJS,
Prisma, l'accès candidat et le stockage Drive, mais il ne couvre pas encore le
processus opérationnel complet décrit par la spécification V1.

## État vérifié

### Présent

- API NestJS préfixée par `/api`.
- Schéma PostgreSQL/Prisma et migrations versionnées.
- Création d'une candidature spontanée.
- Référence candidate et statut public.
- Consentement `PROCESSING` obligatoire.
- Accès candidat par code e-mail, token hashé, expiration et révocation.
- Lecture et modification restreintes du dossier candidat.
- Demande de suppression journalisée.
- Upload, téléchargement et suppression de fichiers Google Drive.
- Limite de taille à 10 Mo et liste MIME initiale.
- Headers de sécurité de base et rate limit mémoire.
- CI de typecheck, lint, tests et build.

### Partiel ou incorrect par rapport à la V1

- Le formulaire réel n'est pas modélisé pour les photos, l'âge, les champs
  spécifiques aux domaines, les recommandations et les candidatures ciblées.
- La création force `SPONTANEOUS`.
- L'accusé de réception n'est pas envoyé lors de la création.
- L'accès candidat doit être déclenché séparément.
- Les statuts métier sont incomplets et ne sont pas administrables.
- Les consentements ne distinguent pas explicitement traitement et recontact.
- Le rate limit n'est pas partagé entre instances et n'est pas persistant.
- Les contrôles d'upload vérifient le MIME déclaré mais pas le contenu réel.
- Les tests sont unitaires avec mocks et ne constituent pas une validation
  d'intégration ou end-to-end.

### Absent

- Authentification et autorisation administrateur.
- Tableau de bord, recherche, filtres et décisions internes.
- Notes privées, historique métier complet et audit consultable.
- Évaluations, exercices, invitations, réponses et scores internes.
- Messages candidats, refus, relances et journal des envois.
- Telegram facultatif.
- Détection des doublons et liaison des candidatures.
- Réconciliation PostgreSQL/Google Drive.
- Politique de rétention de 24 mois et purge contrôlée.
- Sauvegardes/restauration automatisées et testées.
- Déploiement API/Caddy/HTTPS complet.
- Tests HTTP, PostgreSQL réel, SMTP réel, Drive réel, permissions et E2E.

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

## Vérifications initiales

- Typecheck API : réussi.
- Build API : réussi.
- Lint API : réussi.
- Tests API initiaux : 8 réussis.
- Validation Prisma avec `DATABASE_URL` fourni : réussie.
- Validation globale du dépôt : bloquée par le formatage de
  `apps/web/README.md` avant l'exécution des étapes suivantes.

Les tests existants sont principalement des tests de services avec mocks ; ils
ne prouvent pas encore le fonctionnement réel du serveur, de la base, du SMTP
ou de Google Drive.

## Avancement depuis l'audit

Les lots suivants ont depuis été ajoutés et validés par tests de services :

- types de candidature, doublons actifs et confirmation non salariée ;
- accusé de réception e-mail ;
- audit des demandes de code ;
- espace interne de lancement avec tokens d'environnement, notes, statuts et
  historique ;
- communications officielles, livraison e-mail et messages candidat publiés.

Cela ne constitue pas encore une validation de production : les migrations
`0005`, `0006` et `0007` doivent être appliquées dans une base de test réelle,
et les parcours HTTP, SMTP et Drive doivent encore être exécutés.
