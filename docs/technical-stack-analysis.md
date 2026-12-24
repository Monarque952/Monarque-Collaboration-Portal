# Analyse de la stack technique

## Décision recommandée

Pour éviter de construire et maintenir inutilement une infrastructure complète, la stack recommandée pour la V1 est :

| Couche | Choix recommandé |
|---|---|
| Application | Next.js + TypeScript |
| UI | Tailwind CSS + composants accessibles |
| Formulaires | React Hook Form + Zod |
| Authentification candidat | Firebase Authentication, lien e-mail sans mot de passe |
| Authentification admin | Firebase Authentication, accès Google réservé aux administrateurs |
| Données | Cloud Firestore |
| Fichiers temporaires et sécurisés | Cloud Storage for Firebase |
| Logique serveur | Cloud Functions for Firebase en TypeScript |
| Hébergement | Firebase App Hosting pour Next.js |
| Protection anti-abus | Firebase App Check + règles Firebase |
| E-mails transactionnels | fournisseur dédié via Cloud Functions |
| Notifications Telegram | bot Telegram via Cloud Functions, facultatif |
| Documents | synchronisation privée vers Google Drive |
| Tests | Vitest, Testing Library, Playwright |
| CI/CD | GitHub Actions limité aux contrôles nécessaires + déploiement Firebase |

## Pourquoi Firebase

Firebase regroupe les briques nécessaires :

- authentification sans mot de passe par lien e-mail ;
- base Firestore ;
- stockage de fichiers ;
- fonctions serveur ;
- hébergement Next.js ;
- règles de sécurité ;
- protection anti-abus ;
- intégration native avec Google Cloud.

Firebase documente l’authentification par lien e-mail, qui vérifie aussi l’adresse e-mail et évite la gestion des mots de passe. Firestore peut fonctionner avec Authentication et Security Rules dans une architecture serverless. Cloud Storage fournit les contrôles de sécurité et la reprise des transferts interrompus. Cloud Functions permet d’exécuter la logique serveur sans gérer de serveur permanent.

## Pourquoi ne pas utiliser Supabase pour la V1

Supabase est une alternative sérieuse et serait probablement meilleur si le portail devenait très relationnel ou nécessitait rapidement des rapports SQL complexes. PostgreSQL et Row Level Security sont particulièrement adaptés aux données structurées et aux permissions.

Cependant, pour cette V1 :

- Firebase couvre plus directement l’authentification, le stockage, les fonctions et l’hébergement dans le même écosystème ;
- le volume initial attendu ne justifie pas encore une architecture SQL plus lourde ;
- la priorité est de réduire le temps d’infrastructure ;
- les données peuvent être modélisées avec des collections strictement typées et des fonctions d’accès centralisées.

Supabase devra être réévalué si les besoins de reporting, de recherche et de relations entre évaluations deviennent complexes. Le code métier devra donc être isolé derrière des services pour éviter un verrouillage excessif.

## Google Drive

Google Drive ne doit pas être la base de vérité du portail.

Recommandation :

- Firestore conserve le dossier candidat et les métadonnées ;
- Cloud Storage reçoit et sécurise temporairement le fichier ;
- une Cloud Function synchronise le fichier vers un dossier privé Drive ;
- l’identifiant Drive et l’état de synchronisation sont enregistrés ;
- une erreur Drive ne doit pas faire perdre la candidature ;
- aucun fichier n’est rendu public.

La synchronisation utilisera l’API Drive côté serveur avec OAuth correctement configuré. Les fichiers volumineux utiliseront l’upload résumable.

## Authentification et autorisation

### Candidats

- pas de mot de passe ;
- lien e-mail à usage contrôlé ;
- code de récupération ;
- session courte et révocable ;
- accès limité à son propre dossier.

### Administrateurs

- compte Google autorisé explicitement ;
- rôle interne vérifié côté serveur ;
- permissions séparées dès la V1 ;
- journalisation des actions sensibles ;
- aucune confiance accordée uniquement au frontend.

## Modèle de données initial

Collections principales :

- applications
- candidateProfiles
- candidateDocuments
- candidateMessages
- applicationEvents
- assessmentAssignments
- assessmentSubmissions
- assessmentReviews
- evaluationTemplates
- collaborationDomains
- notifications
- adminUsers
- auditLogs
- systemSettings

Les opérations sensibles passent par Cloud Functions. Les règles Firestore et Storage refusent par défaut tout accès non explicitement autorisé.

## IA d’assistance

L’IA ne sera pas appelée directement depuis le navigateur avec une clé secrète.

Une fonction serveur contrôlée pourra :

- résumer une candidature ;
- extraire les compétences déclarées ;
- comparer les preuves fournies aux exigences ;
- proposer des questions personnalisées ;
- aider à préparer un exercice ;
- signaler des incohérences ;
- préparer une synthèse pour revue humaine.

Toute recommandation IA devra rester identifiable comme recommandation et être validée par Ameno Kizele.

## Risques à maîtriser

- mauvaise configuration des règles Firebase ;
- exposition accidentelle des documents ;
- coûts imprévus des fonctions ou des e-mails ;
- dépendance à Firebase ;
- abus du formulaire public ;
- envoi massif de candidatures ;
- intégration Drive mal configurée ;
- décision humaine influencée excessivement par un score IA.

## Conclusion

Pour ce portail précis, Firebase est le meilleur compromis initial entre vitesse, intégration et faible charge d’exploitation. Nous devons cependant conserver une architecture métier propre, des services d’accès isolés et des règles de sécurité strictes afin de pouvoir évoluer vers PostgreSQL/Supabase ou une autre infrastructure si les besoins le justifient.
