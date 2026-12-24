# Analyse des options auto-hébergées

## Question

Peut-on éviter de construire toutes les briques techniques nous-mêmes tout en hébergeant le portail sur notre propre VPS ?

## Réponse

Oui. La meilleure approche consiste à utiliser un backend-as-a-service open source auto-hébergé, puis à construire uniquement l’interface et les règles métier propres à MonarQue Group.

## Option 1 — Supabase self-hosted

### Ce que Supabase fournit

- PostgreSQL ;
- authentification ;
- magic links et OTP ;
- Row Level Security ;
- stockage de fichiers ;
- API REST générée ;
- Realtime ;
- Edge Functions ;
- dashboard Studio.

### Avantages

- modèle relationnel adapté aux candidatures, évaluations, statuts et journaux d’audit ;
- PostgreSQL facilite la recherche, les filtres, les rapports et les relations ;
- Row Level Security permet de faire appliquer les permissions au niveau de la base ;
- Docker Compose simplifie l’installation ;
- migration possible vers Supabase Cloud ou PostgreSQL classique.

### Contraintes

- minimum officiel recommandé pour un petit environnement : 4 Go de RAM, 2 CPU et 40 Go SSD ;
- recommandation de production : 8 Go de RAM, 4 CPU et 80 Go SSD ;
- sauvegardes, mises à jour, surveillance et sécurisation restent à la charge de MonarQue Group ;
- certaines fonctions de la version managée ne sont pas disponibles en auto-hébergement ;
- HTTPS, reverse proxy et rotation des secrets doivent être configurés correctement.

## Option 2 — Appwrite self-hosted

### Ce qu’Appwrite fournit

- authentification ;
- base de données ;
- stockage ;
- fonctions ;
- messagerie ;
- temps réel ;
- APIs et SDK ;
- console d’administration.

### Avantages

- expérience plus intégrée pour démarrer ;
- installation Docker documentée ;
- APIs identiques entre Appwrite Cloud et l’instance auto-hébergée ;
- bon choix pour une application qui veut utiliser de nombreux services prêts à l’emploi.

### Contraintes

- minimum documenté : 2 CPU, 4 Go de RAM et 2 Go de swap ;
- mises à jour, sauvegardes, sécurité et montée en charge restent à notre charge ;
- les permissions métier avancées devront quand même être conçues ;
- PostgreSQL ou MariaDB ne supprime pas le besoin de construire le portail métier.

## Comparaison

| Critère | Supabase self-hosted | Appwrite self-hosted |
|---|---|---|
| Données relationnelles | Excellent | Bon |
| Candidatures et évaluations | Excellent | Bon |
| Permissions complexes | Très bon avec RLS | Bon, à vérifier par fonctionnalité |
| Installation initiale | Moyenne | Simple |
| Recherche et rapports | Très bon avec PostgreSQL | Bon |
| Évolution vers MonarQue Connect | Très favorable | Possible |
| Charge d’exploitation | Élevée | Élevée |
| Dépendance à un fournisseur | Faible | Faible |
| Meilleur usage ici | Système métier structuré | Backend intégré rapide |

## Option 3 — Construire tout le backend nous-mêmes

Cette option est déconseillée pour ce portail. Elle obligerait MonarQue Group à maintenir :

- authentification ;
- sessions ;
- stockage ;
- autorisations ;
- API ;
- traitement des e-mails ;
- audit ;
- tâches asynchrones ;
- sauvegardes ;
- monitoring ;
- sécurité.

Le gain de contrôle ne justifie pas le temps supplémentaire pour la V1.

## Stack auto-hébergée recommandée

- Next.js + TypeScript ;
- Tailwind CSS ;
- Supabase self-hosted via Docker Compose ;
- PostgreSQL ;
- Supabase Auth ;
- Supabase Storage ;
- Supabase Edge Functions ou petit service backend TypeScript ;
- Caddy comme reverse proxy HTTPS ;
- Google Drive API pour l’archivage documentaire privé ;
- Resend ou un fournisseur SMTP/API pour les e-mails ;
- Telegram Bot API pour les notifications facultatives ;
- sauvegardes PostgreSQL automatisées hors du VPS ;
- monitoring et alertes.

## VPS minimal

Pour Supabase self-hosted, il faut prévoir au minimum :

- 4 Go de RAM ;
- 2 CPU ;
- 40 Go SSD.

Pour la production, 8 Go de RAM et 80 Go SSD sont plus raisonnables. Le VPS ne doit pas être la seule copie des données.

## Coûts réels

L’auto-hébergement peut supprimer les frais Firebase récurrents, mais il ne supprime pas les coûts :

- VPS ;
- sauvegardes externes ;
- stockage supplémentaire ;
- e-mails transactionnels ;
- éventuel Google Workspace ;
- domaine et messagerie ;
- surveillance ou intervention technique.

Il faut comparer le prix du VPS et du temps d’administration au prix d’une solution managée.

## Recommandation

Si MonarQue Group possède déjà un VPS stable, sécurisé et correctement administré, je recommande :

> **Next.js + Supabase self-hosted + PostgreSQL + Caddy + Google Drive API + service d’e-mails transactionnels.**

Si nous ne voulons pas assurer nous-mêmes les mises à jour, sauvegardes, certificats, surveillance et incidents, Firebase managé reste préférable.

## Condition de décision

L’auto-hébergement ne doit être retenu que si nous acceptons de mettre en place avant l’ouverture publique :

- sauvegardes automatiques testées ;
- restauration vérifiée ;
- HTTPS ;
- firewall ;
- mises à jour planifiées ;
- surveillance ;
- alertes de disponibilité ;
- stockage d’une sauvegarde hors du VPS ;
- procédure de récupération après incident.
