# Analyse de la stack technique

## Décision actuelle

MonarQue Group ne souhaite pas commencer avec un nouvel abonnement, même faible.

La V1 doit donc être auto-hébergée sur un VPS déjà disponible et utiliser autant que possible des composants open source, gratuits ou déjà inclus dans les services existants.

## Stack recommandée sans nouvel abonnement

| Couche | Choix recommandé |
|---|---|
| Application | Next.js + TypeScript |
| Interface | Tailwind CSS + composants accessibles |
| Formulaires | React Hook Form + Zod |
| Backend managé auto-hébergé | Supabase self-hosted |
| Base de données | PostgreSQL fourni par Supabase |
| Authentification | Supabase Auth avec magic link ou OTP e-mail |
| Autorisations | PostgreSQL Row Level Security |
| Fichiers | Supabase Storage auto-hébergé |
| Fonctions serveur | Supabase Edge Functions ou service TypeScript conteneurisé |
| Reverse proxy | Caddy |
| HTTPS | Let’s Encrypt via Caddy |
| E-mails | SMTP de la messagerie MonarQue déjà disponible |
| Notifications | Telegram Bot API |
| Documents | stockage privé du VPS au lancement ; Google Drive en intégration ultérieure |
| Tests | Vitest, Testing Library, Playwright |
| Déploiement | Docker Compose sur le VPS |
| Code | GitHub Free |

## Pourquoi Supabase self-hosted

Supabase fournit déjà :

- PostgreSQL ;
- authentification ;
- magic links et OTP ;
- Row Level Security ;
- stockage ;
- APIs ;
- Realtime ;
- Edge Functions ;
- interface Studio.

Cette combinaison évite de créer nous-mêmes l’authentification, la base, les APIs de base et le stockage. PostgreSQL est particulièrement adapté aux dossiers candidats, aux évaluations, aux statuts, aux relations entre domaines et aux journaux d’audit.

Supabase documente une installation Docker officielle. Pour une petite ou moyenne production, la documentation indique un minimum de 4 Go de RAM, 2 CPU et 40 Go SSD, avec une recommandation de 8 Go de RAM, 4 CPU et 80 Go SSD pour un environnement plus confortable.

## Ce que l’auto-hébergement ne supprime pas

Même avec Supabase, MonarQue Group devra gérer :

- les mises à jour ;
- le pare-feu ;
- les certificats HTTPS ;
- les sauvegardes ;
- la restauration ;
- la surveillance ;
- la rotation des secrets ;
- les incidents ;
- les migrations ;
- la sécurité du VPS ;
- la capacité disque et mémoire.

L’auto-hébergement ne rend donc pas le projet gratuit au sens absolu. Il évite surtout de commencer avec un nouvel abonnement logiciel.

## E-mails

Nous utiliserons l’adresse professionnelle et le SMTP déjà disponibles chez MonarQue Group.

Aucun nouveau service transactionnel ne sera ajouté dans la V1.

Cette solution devra être testée pour :

- la délivrabilité ;
- les limites d’envoi ;
- SPF ;
- DKIM ;
- DMARC ;
- les liens d’accès candidat ;
- les accusés de réception ;
- les notifications de statut.

Si la délivrabilité est insuffisante, un service spécialisé pourra être ajouté plus tard, mais ce ne sera pas une dépendance initiale.

## Documents candidats

Pour éviter de dépendre immédiatement d’un nouveau service cloud :

- les fichiers seront stockés dans Supabase Storage sur le VPS ;
- les buckets seront privés ;
- les liens seront temporaires et contrôlés ;
- les extensions et tailles seront limitées ;
- les fichiers seront associés à un candidat dans PostgreSQL ;
- les sauvegardes seront séparées du VPS principal.

Google Drive pourra être ajouté ultérieurement comme archive ou copie secondaire. Il ne doit pas être la base de vérité.

## Telegram

Telegram sera utilisé comme canal secondaire de notification.

Le Bot API Telegram est gratuit. Le système ne devra jamais considérer Telegram comme le canal officiel : l’e-mail reste prioritaire.

## Sécurité minimale obligatoire

Avant toute ouverture publique :

- accès SSH par clé ;
- authentification root désactivée ;
- pare-feu actif ;
- ports publics limités ;
- HTTPS obligatoire ;
- secrets hors du dépôt ;
- séparation des environnements ;
- sauvegardes automatiques ;
- restauration testée ;
- monitoring de disponibilité ;
- limites d’upload ;
- protection anti-abus ;
- journal d’audit ;
- permissions PostgreSQL vérifiées.

## Supabase self-hosted contre Appwrite self-hosted

Appwrite est également une option crédible. Il fournit l’authentification, la base, le stockage, les fonctions, la messagerie et le temps réel, avec une installation Docker documentée.

Nous retenons néanmoins Supabase pour ce projet parce que :

- les données de candidatures et d’évaluations sont relationnelles ;
- PostgreSQL facilite les recherches et rapports ;
- Row Level Security est adapté aux permissions ;
- la structure pourra évoluer vers MonarQue Connect ;
- la migration vers Supabase Cloud ou PostgreSQL classique reste possible.

Appwrite pourra être réévalué si sa simplicité opérationnelle devient plus importante que la profondeur du modèle relationnel.

## Décision finale provisoire

La stack retenue pour la V1 sans nouvel abonnement est :

> **Next.js + TypeScript + Supabase self-hosted + PostgreSQL + Caddy + Docker Compose + SMTP MonarQue existant + Telegram Bot API.**

Nous ne devons pas commencer le développement avant d’avoir vérifié :

- les ressources exactes du VPS ;
- la disponibilité de Docker ;
- la capacité disque ;
- la possibilité de créer des sauvegardes hors du conteneur ;
- le fonctionnement SMTP de l’adresse professionnelle ;
- le domaine ou sous-domaine disponible.

## Condition de révision

Si le VPS est trop limité ou si MonarQue Group ne peut pas assurer les sauvegardes et la maintenance, il faudra revenir à une solution managée. Dans ce cas, le coût récurrent sera le prix de la simplicité opérationnelle.
