# Audit de fonctionnement réel — MonarQue Collaboration Portal

Date de vérification : 25 décembre 2026

## Conclusion actuelle

Le parcours public de candidature est fonctionnel sur le code courant : le
frontend Next.js appelle l’API réelle, la candidature est persistée dans
PostgreSQL, une session candidate HttpOnly est créée, le statut public est
consultable et les pièces jointes sont transmises à l’API pour stockage Drive.
Le candidat peut ensuite retrouver son espace par référence, e-mail et code à
usage limité.

La chaîne de déploiement du VPS cible est maintenant active : le frontend
Next.js, l’API et PostgreSQL sont healthy derrière Nginx sur
`https://partners.monarquegrp.com`. L’espace interne dispose d’une interface
et d’une session opérateur HttpOnly ; les tokens admin restent strictement côté
serveur. La validation de production ci-dessous couvre la disponibilité et le
proxy, sans créer de donnée candidate réelle.

## Parcours couverts

- candidature ciblée ou spontanée sans création de compte ;
- identité, e-mail, âge déclaré, téléphone, canal préféré, domaine, niveau,
  disponibilité et type de contribution ;
- présentation, attentes, déclaration d’utilisation de l’IA et consentements ;
- CV obligatoire et pièces complémentaires : photo, portfolio, projet,
  certificats, références, expérience commerciale, support/déploiement et autre ;
- brouillon côté serveur derrière cookie HttpOnly, sans fichier dans le
  brouillon ;
- création de référence, statut public et session candidate HttpOnly ;
- demande de code, vérification, révocation et accès strictement limité au
  dossier correspondant ;
- consultation/modification des données autorisées, messages officiels,
  fichiers et évaluations accessibles ;
- soumission d’une évaluation avec déclaration IA ;
- demande de retrait/suppression journalisée ;
- reprise d’un échec de téléversement sans recréer la candidature dans la même
  session navigateur ;
- résilience à un échec SMTP lors de la création : la candidature reste
  enregistrée et l’incident est audité.

## Vérifications exécutées

- `npm run validate` : formatage, typecheck, lint, 30 tests API et build Next.js
  réussis ;
- build Next.js : routes publiques `/`, `/confidentialite`, `/parcours` et
  favicon générées ; aucune page publique de documentation API ;
- `GET http://localhost:3000/api/health` : HTTP 200 via le proxy frontend ;
- `GET http://localhost:3001/api/health/ready` : HTTP 200 avec PostgreSQL,
  secret d’accès, dossier Drive et SMTP configurés ;
- smoke test HTTP réel via le proxy : création d’une candidature synthétique,
  obtention de la référence, lecture du statut `RECEIVED`, puis suppression
  contrôlée de la donnée synthétique ;
- conteneurs PostgreSQL et API de développement : healthy ;
- tests API : 30 réussis, 0 échec.
- production : HTTP `308` vers HTTPS, portail `/` en `200`, pages
  `/interne` et `/interne/connexion` en `200`, `/api/health` et
  `/api/health/ready` en `200`, session interne sans cookie en `401` ;
- production : smoke test de session opérateur `201` à la connexion, `200` à
  la lecture de session, `201` à la déconnexion puis `401` après révocation ;
- VPS : conteneurs `web`, `api` et `postgres` healthy, avec le frontend publié
  sur `127.0.0.1:3700` et l’API sur `127.0.0.1:3701`.

## État de l’espace opérateur

L’espace interne est accessible depuis `/interne` après authentification opérateur.
Les droits sont déterminés côté serveur : un réviseur peut instruire une
candidature mais ne peut pas appliquer un statut final ; le décideur final
dispose de cette fonctionnalité.

La fiche opérateur expose désormais l’ensemble des informations utiles :
profil et coordonnées, domaine et mode de collaboration, consentements,
historique d’audit, historique des statuts, notes privées, messages et état de
livraison SMTP, évaluations, observations et pièces jointes téléchargeables.
Les espaces de candidatures, évaluations, messages, documents, erreurs
d’intégration et opérations/conformité sont reliés aux routes API privées
réelles. Aucun token d’administration n’est injecté dans le navigateur.

L’espace opérations/conformité permet également de consulter les échecs SMTP,
les échecs de stockage, les dossiers pouvant faire l’objet d’une décision de
conservation et de nettoyer uniquement les accès expirés. La suppression des
données candidates reste une action explicite et contrôlée côté API.

## Dette d’exploitation planifiée

- ajouter une CI avec smoke tests HTTP exécutés contre PostgreSQL et l’API ;
- formaliser et tester la sauvegarde/restauration PostgreSQL et la
  réconciliation Drive ;
- prévoir une file/outillage de reprise pour les e-mails SMTP échoués ;
- remplacer le rate limit mémoire par un mécanisme partagé si plusieurs
  instances sont déployées ;
- renforcer la validation des fichiers par inspection de contenu lorsque le
  niveau de menace l’exige.

Ces éléments sont de la dette d’exploitation et de durcissement à traiter
progressivement ; ils ne bloquent pas le contrat backend/frontend actuel.
