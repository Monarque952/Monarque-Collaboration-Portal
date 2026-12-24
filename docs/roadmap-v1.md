# Feuille de route V1

## Phase 0 — Fondations et accès privés

- créer l’arborescence privée Google Drive du portail ;
- installer PostgreSQL sur le VPS ;
- créer le schéma initial et les migrations ;
- configurer les sauvegardes et tester la restauration ;
- créer le projet Google Cloud et le client OAuth ;
- limiter les scopes Google au strict nécessaire ;
- conserver le refresh token et les secrets hors du dépôt ;
- vérifier que le compte Google dédié possède les droits sur le dossier et le classeur ;
- configurer les environnements local, préproduction et production ;
- préparer le VPS, Docker Compose, Caddy et HTTPS ;
- configurer le SMTP existant ;
- définir les variables d’environnement et la politique de journaux sans données personnelles.

## Phase 1 — Site public

- accueil ;
- vision de MonarQue Collaboration ;
- domaines de contribution ;
- types de collaboration ;
- Kolwezi et Lubumbashi ;
- règles de candidature ;
- politique IA ;
- confidentialité ;
- conditions d’utilisation ;
- candidature ciblée ;
- candidature spontanée ;
- recommandation.

## Phase 2 — Candidatures et stockage PostgreSQL/Drive

- formulaire dynamique ;
- validation Zod côté client et côté serveur ;
- génération de la référence technique ;
- création de la candidature et des consentements dans PostgreSQL ;
- téléversement direct des documents vers Google Drive ;
- contrôle du type MIME et de la taille ;
- génération de l’accusé de réception ;
- lien et code d’accès candidat à usage unique ;
- création de l’espace candidat ;
- détection des doublons ;
- enregistrement séparé des consentements ;
- reprise contrôlée après erreur d’intégration ;
- réconciliation PostgreSQL/Drive.

## Phase 3 — Espace interne

- authentification administrateur ;
- tableau de bord ;
- recherche et filtres ;
- fiche candidat ;
- statuts ;
- notes structurées ;
- historique ;
- journal d’audit ;
- messages ;
- archivage ;
- contrôle des erreurs Google Drive/Sheets.

## Phase 4 — Évaluations

- modèles de compétences ;
- socles par domaine ;
- variantes d’exercices ;
- partie sans IA ;
- partie avec IA déclarée ;
- dépôt des réponses vers Drive ;
- défense ;
- modification imprévue ;
- grille d’évaluation ;
- décision humaine ;
- traçabilité des critères et des observations.

## Phase 5 — Notifications et exploitation

- e-mails transactionnels ;
- notifications Telegram facultatives ;
- relances contrôlées ;
- messages internes ;
- exports administratifs maîtrisés ;
- alertes d’échec d’e-mail ou de synchronisation ;
- procédure de réconciliation entre PostgreSQL et Drive.

## Phase 6 — Vérification avant ouverture

- tests de sécurité ;
- tests OAuth et des scopes Google ;
- tests de permissions internes ;
- tests des liens et codes d’accès à usage unique ;
- tests de suppression et d’archivage ;
- tests d’envoi d’e-mails ;
- tests PostgreSQL et Drive ;
- tests de reprise après erreur ;
- tests mobiles ;
- test avec candidatures fictives ;
- vérification des textes légaux ;
- vérification de l’absence de fichiers candidats sur le disque applicatif du VPS ;
- vérification des sauvegardes et de la restauration PostgreSQL ;
- déploiement public contrôlé.

## Ordre strict

Une phase n’est considérée comme terminée que lorsque :

- le frontend fonctionne ;
- l’API et les fonctions serveur fonctionnent ;
- l’intégration PostgreSQL/Drive est testée ;
- les permissions sont testées ;
- les erreurs principales sont traitées ;
- le parcours mobile est vérifié ;
- la documentation correspond au comportement réel ;
- aucun secret ni dossier candidat n’est présent dans le dépôt ou les journaux.

Le portail public ne doit pas ouvrir la collecte réelle de candidatures avant la fin des tests de sécurité, de confidentialité, de restauration et de bout en bout.

