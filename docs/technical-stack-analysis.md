# Analyse de la stack technique

## Décision recommandée pour la V1

MonarQue Group ne souhaite pas commencer avec un nouvel abonnement.

La meilleure configuration initiale est donc hybride :

> **Next.js + TypeScript hébergé sur notre VPS, avec Supabase Cloud Free comme backend managé.**

Cette solution évite :

- un nouvel abonnement mensuel ;
- l’administration de Supabase sur le VPS ;
- la construction manuelle de l’authentification ;
- la construction manuelle de la base de données ;
- la construction manuelle du stockage ;
- la maintenance de plusieurs conteneurs backend.

## Stack V1

| Couche | Choix recommandé |
|---|---|
| Application | Next.js + TypeScript |
| Interface | Tailwind CSS + composants accessibles |
| Formulaires | React Hook Form + Zod |
| Hébergement frontend | VPS MonarQue |
| Backend | Supabase Cloud Free |
| Base de données | PostgreSQL Supabase |
| Authentification | Supabase Auth avec magic link ou OTP |
| Autorisations | Row Level Security |
| Fichiers | Supabase Storage Free |
| Logique serveur | Supabase Edge Functions ou fonctions côté serveur Next.js |
| E-mails | SMTP MonarQue existant via Supabase |
| Notifications | Telegram Bot API |
| Tests | Vitest, Testing Library, Playwright |
| Code | GitHub Free |
| Documents | Supabase Storage au lancement ; Google Drive plus tard |

## Ce que le plan gratuit Supabase permet

Le plan Free fournit actuellement :

- deux projets actifs ;
- 500 Mo de base de données par projet ;
- 1 Go de stockage ;
- 5 Go d’egress ;
- 50 000 utilisateurs actifs mensuels ;
- 500 000 invocations Edge Functions ;
- 50 Mo de taille maximale par fichier ;
- SMTP personnalisé ;
- Row Level Security ;
- authentification et API.

Ces limites sont suffisantes pour une première version du portail si les candidatures et les fichiers restent raisonnables. genui{"citation":{"ref":"turn333118698search0"}}

## Limites importantes

Le projet gratuit peut être mis en pause après une période d’inactivité. Supabase indique également que les sauvegardes téléchargeables ne sont pas disponibles sur le plan Free. Il n’y a pas de garantie de disponibilité comparable à un plan de production payant. genui{"refs":["turn333118698search3","turn333118698search8"]}

Nous devons donc :

- exporter régulièrement la base vers le VPS ;
- conserver des sauvegardes indépendantes ;
- surveiller l’état du projet ;
- prévoir une restauration vers un nouveau projet ;
- ne pas considérer Supabase Free comme une infrastructure définitive sans sauvegarde externe.

## Hébergement frontend sur le VPS

Le VPS hébergera uniquement :

- l’application Next.js ;
- le reverse proxy ;
- éventuellement les tâches planifiées de sauvegarde ;
- les outils de monitoring légers.

Supabase hébergera :

- la base ;
- l’authentification ;
- le stockage ;
- les fonctions ;
- les APIs.

C’est beaucoup moins lourd que d’héberger toute la stack Supabase sur notre VPS.

## E-mails

Supabase permet de configurer un SMTP personnalisé sur le plan Free. Nous utiliserons l’adresse professionnelle déjà disponible chez MonarQue Group.

L’envoi devra être vérifié avec :

- SPF ;
- DKIM ;
- DMARC ;
- les liens d’accès candidat ;
- les accusés de réception ;
- les notifications de statut ;
- les limites horaires d’envoi.

Le plan Free applique des limites d’envoi ; elles devront être surveillées avant l’ouverture publique. genui{"citation":{"ref":"turn333118698search3"}}

## Documents candidats

Les fichiers seront stockés dans Supabase Storage avec :

- bucket privé ;
- règles RLS ;
- taille maximale contrôlée ;
- types MIME contrôlés ;
- URLs temporaires ;
- métadonnées liées au candidat ;
- export de sauvegarde vers le VPS.

Google Drive ne sera pas nécessaire pour lancer la V1. Il pourra devenir une archive secondaire lorsque la plateforme recevra régulièrement des candidatures.

## Comparaison avec l’auto-hébergement complet

| Critère | Supabase Cloud Free | Supabase self-hosted |
|---|---|---|
| Nouvel abonnement | Aucun au départ | Aucun au départ |
| Maintenance backend | Supabase | MonarQue Group |
| Installation | Très rapide | Docker et configuration VPS |
| Sauvegardes | À organiser nous-mêmes | À organiser nous-mêmes |
| Risque de pause | Oui | Non, si le VPS reste disponible |
| Contrôle des données | Moins direct | Total |
| Charge technique | Faible | Élevée |
| Adapté à la V1 | Oui | Oui, mais seulement si le VPS est bien administré |

## Décision finale

Pour commencer sans nouvel abonnement, nous retenons :

> **Next.js + TypeScript sur notre VPS + Supabase Cloud Free + SMTP MonarQue + Telegram Bot API.**

Nous ne retenons pas Firebase pour la V1, car Firebase App Hosting exige le plan Blaze avec un moyen de paiement associé.

Nous ne retenons pas non plus Supabase self-hosted dans la première étape, car la version Cloud Free réduit encore davantage le travail d’infrastructure.

## Condition de migration

Nous migrerons vers Supabase Pro ou Supabase self-hosted uniquement si :

- le projet gratuit devient trop limité ;
- la mise en pause devient inacceptable ;
- le stockage dépasse 1 Go ;
- les fichiers dépassent régulièrement 50 Mo ;
- les besoins de sauvegarde et de disponibilité augmentent ;
- le nombre de candidats devient important ;
- MonarQue Group veut reprendre la maîtrise complète des données.
