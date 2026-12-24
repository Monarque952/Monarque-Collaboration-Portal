# Analyse des options d’infrastructure — décision finale

## Question

Peut-on éviter de construire toutes les briques techniques nous-mêmes, ne pas payer de nouvel abonnement au départ, héberger l’application sur notre VPS et ne pas stocker les données candidates sur ce VPS ?

## Décision

Oui, mais la contrainte de stockage change l’architecture.

Pour la V1, MonarQue Group retient une architecture propriétaire légère :

- Next.js et TypeScript pour le portail ;
- NestJS et TypeScript pour l’API ;
- Google Sheets privé pour les données structurées ;
- Google Drive privé pour les documents ;
- Docker Compose, Caddy et HTTPS sur le VPS ;
- SMTP existant pour les e-mails ;
- Telegram facultatif pour les notifications secondaires.

Le VPS ne contient pas les dossiers candidats. Il contient seulement le code, les conteneurs, les secrets techniques, les fichiers statiques nécessaires et des journaux dépourvus de données personnelles.

## Pourquoi cette option est retenue

- elle respecte le refus de stocker les dossiers candidats sur le VPS ;
- elle évite Firebase, Supabase et les autres BaaS ;
- elle évite de construire immédiatement un système de stockage documentaire complet ;
- elle utilise le compte Google dédié déjà choisi pour l’expérimentation interne ;
- elle permet de commencer sans nouvel abonnement, sous réserve des services déjà disponibles ;
- elle garde une séparation claire entre le domaine métier et le stockage ;
- elle permet de remplacer Google Sheets plus tard par PostgreSQL sans réécrire toute l’application si le contrat StoragePort est respecté.

## Organisation Google V1

Le compte Google dédié doit posséder un dossier privé racine, par exemple :

- MonarQue Collaboration Portal/
  - Applications/
  - Documents/
  - Évaluations/
  - Messages/
  - Exports/
  - Archives/

Les noms de fichiers et dossiers doivent utiliser une référence technique de candidat, par exemple MC-2026-000001, plutôt que des informations personnelles lorsque cela est possible.

Le classeur privé contient au minimum les onglets :

- applications ;
- candidate_contacts ;
- application_events ;
- assessment_records ;
- messages ;
- settings.

Le compte et les identifiants OAuth ne sont jamais codés en dur dans le dépôt. Ils sont injectés par variables d’environnement ou par un gestionnaire de secrets.

## Comparaison des alternatives écartées

| Option | Raisons de non-sélection pour la V1 |
|---|---|
| Firebase managé | dépendance managée et services additionnels à surveiller ; ne respecte pas la préférence de construire le système principal nous-mêmes |
| Supabase Cloud Free | dépendance à une plateforme externe, limites et contrôle réduit sur le cycle de vie |
| Supabase self-hosted | ajoute une plateforme complète à exploiter sur le VPS et suppose de stocker la base et les fichiers sur cette infrastructure |
| Appwrite self-hosted | même problème d’exploitation d’une plateforme et de stockage principal sur le VPS |
| Backend entièrement sans briques réutilisables | trop de temps consacré à l’infrastructure avant la valeur métier |
| Google Drive/Sheets sans couche métier propriétaire | insuffisant pour les permissions, le parcours candidat, les évaluations et l’audit |

## Limites acceptées

Google Sheets n’est pas une base de données définitive. La solution est acceptable pour une V1 à faible volume, à condition de :

- centraliser tous les accès derrière une API ;
- ne jamais donner l’accès direct aux feuilles aux candidats ;
- utiliser des identifiants techniques stables ;
- appliquer des écritures idempotentes ;
- enregistrer les événements importants ;
- prévoir les limites de quota et les erreurs ;
- effectuer des exports et sauvegardes contrôlés ;
- isoler le stockage derrière une interface remplaçable ;
- préparer une migration vers PostgreSQL lorsque le volume ou la complexité l’exige.

## Coûts à surveiller

Cette décision évite un nouvel abonnement logiciel au lancement, mais elle ne rend pas tous les coûts nuls. Restent potentiellement :

- VPS ;
- domaine ;
- messagerie et SMTP ;
- sauvegardes ;
- éventuel dépassement des quotas Google ;
- intervention technique ;
- service externe d’IA si activé.

La mise en production ne doit pas être annoncée comme totalement gratuite sans vérifier les conditions et quotas des services réellement utilisés.

## Condition de mise en production

Avant l’ouverture publique, il faut vérifier :

- sauvegardes et restauration du classeur et des fichiers ;
- OAuth et scopes minimaux ;
- absence de partage public ;
- HTTPS et protection du VPS ;
- rotation et stockage des secrets ;
- reprise après indisponibilité de Google ;
- suppression et archivage ;
- journalisation sans données personnelles ;
- tests de bout en bout avec données fictives.
