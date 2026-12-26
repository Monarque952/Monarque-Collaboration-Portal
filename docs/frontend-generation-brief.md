# Brief d’extension frontend — MonarQue Collaboration Portal

## Prompt à transmettre

```text
Tu travailles sur le frontend du projet MonarQue Collaboration Portal.

OBJECTIF
Ajouter au projet existant les interfaces privées de l’espace candidat et de
l’espace interne MonarQue Group. Les pages publiques déjà intégrées sont la
référence validée et doivent rester intactes : ne les recrée pas, ne les
remplace pas et ne modifie pas leur contenu éditorial.

RÈGLE ABSOLUE D’ARCHITECTURE
Le backend existant est la source de vérité et ne doit pas être modifié.
N’altère jamais NestJS, Prisma, PostgreSQL, les migrations, les contrôleurs,
les DTO, les routes API, les règles d’authentification, les cookies HttpOnly,
Google Drive, SMTP ou les contrats existants. Ne crée pas de backend parallèle,
Firebase, Supabase, Cloud Run, nouvelle base de données ou nouvelle logique
d’authentification.

Travaille uniquement dans apps/web. Les appels doivent continuer à passer par
le client API typé existant et par les routes /api déjà présentes. Aucun token
d’administration ne doit être placé dans le navigateur. Si une intégration
admin nécessite une frontière serveur, crée uniquement l’interface typée et le
point d’intégration clairement isolé ; ne contourne jamais la sécurité.

RÉFÉRENCES VISUELLES
Les trois images jointes sont des références de direction artistique :
1. tableau de bord interne des candidatures ;
2. espace candidat responsive ;
3. parcours public de candidature responsive.

Inspire-toi de leur hiérarchie, de leurs espacements, de leur densité,
de leur responsive design et de leur équilibre visuel. Ne copie pas leurs
fausses données ni leurs logos générés. Utilise les vrais assets présents dans
le dépôt :
- public/brand/monarque-group-horizontal.svg ;
- public/brand/monarque-group-icon.svg ;
- public/brand/logo-footer.svg.

BRANDING MONARQUE GROUP
Utilise cette palette :
- noir : #0D0D0D ;
- vert forêt : #10241C ;
- blanc chaud : #FBFBF9 ;
- vert sauge : #DDE9E1 ;
- orange : #FF8A00 ;
- jaune : #FFD400 ;
- rouge : #F0442E ;
- vert : #6BAA16.

Le noir et le vert forêt structurent l’interface. L’orange est la couleur
d’action principale. Le jaune, le rouge et le vert servent uniquement aux
états et messages. Aucun dégradé violet ou bleu générique, aucun glassmorphism,
aucun effet néon, aucune surabondance d’ombres et aucune illustration de logo
inventée.

CONTENU ÉDITORIAL
Tout le contenu visible doit être en français et adapté à MonarQue Group.
N’utilise jamais de lorem ipsum, de jargon de recrutement salarié, de promesse
de salaire ou d’emploi, de nom de projet interne non autorisé, de documentation
API publique ou de contenu générique d’outil de génération.

Formulations de référence :
- « Construire des solutions numériques utiles » ;
- « Candidature sans compte » ;
- « Mon espace candidat » ;
- « Vos données restent protégées » ;
- « Messages officiels » ;
- « Mes pièces jointes » ;
- « Prochaines étapes » ;
- « Évaluation à réaliser ».

INTERFACES À AJOUTER AU PROJET EXISTANT

1. Espace candidat privé
- formulaire en quatre étapes : Profil, Collaboration, Proposition, Pièces
  jointes ;
- candidature sans création de compte ;
- nom, e-mail, téléphone, âge déclaré, canal préféré, domaine, niveau,
  disponibilité, type de contribution, présentation, attentes, déclaration IA,
  consentements ;
- CV obligatoire et pièces complémentaires par catégorie ;
- sauvegarde automatique du brouillon ;
- validation claire, progression, succès, erreur réseau, doublon e-mail,
  fichier invalide, fichier trop volumineux, upload en cours, upload échoué et
  reprise d’upload.

- accès par référence, e-mail et code ;
- statut courant et prochaines étapes ;
- messages officiels ;
- pièces jointes ;
- invitations d’évaluation et soumission ;
- modification limitée des informations autorisées ;
- demande de retrait/suppression ;
- états loading, vide, expiré, code invalide, session expirée et erreur API.

2. Espace interne
- tableau de bord ;
- liste, recherche et filtres des candidatures ;
- fiche candidat avec statut, historique, documents, messages et évaluations ;
- actions de revue et de décision ;
- notes privées clairement séparées des données visibles au candidat ;
- suivi des erreurs d’intégration ;
- interface prête pour une authentification serveur sécurisée.

CONTRATS API À RESPECTER
Utilise les contrats et l’adaptateur déjà présents dans le dépôt. Les routes
principales existantes sont :
- POST /api/candidates ;
- GET /api/candidates/:reference/status ;
- POST /api/candidates/:reference/access/request ;
- POST /api/candidates/access/verify ;
- GET/PATCH/DELETE /api/candidates/:reference/me ;
- GET/POST/DELETE /api/candidates/:reference/files ;
- GET /api/candidates/:reference/messages ;
- GET/POST /api/candidates/:reference/assessments ;
- GET/PATCH/POST /api/admin/candidates ;
- routes admin d’évaluation et d’exploitation déjà documentées.

Ne remplace jamais les vrais appels API par des mocks dans l’application finale.
Les données de démonstration éventuelles doivent être confinées à un mode de
prévisualisation explicitement séparé et ne doivent jamais être utilisées par
le parcours réel.

NE PAS RÉGRESSIONNER LE PORTAIL PUBLIC
- ne remplace aucune page publique existante ;
- ne modifie pas les parcours publics, leur contenu éditorial, leurs assets ou
  leur responsive sans demande explicite ;
- réutilise les composants et tokens déjà présents au lieu de recopier un
  export autonome.

RESPONSIVE ET ACCESSIBILITÉ
Conçois d’abord pour 320 px, puis 375, 768, 1024, 1280 et 1440 px. Les écrans
doivent occuper correctement l’espace disponible sans débordement horizontal.
Le header, le footer, les tableaux, les formulaires, les panneaux latéraux,
les modales et tous les composants doivent s’adapter. Prévois navigation
clavier, focus visible, labels explicites, contraste AA, boutons utilisables au
tactile et messages d’erreur associés aux champs.

QUALITÉ DE LIVRAISON
- conserve TypeScript strict et la structure existante ;
- réutilise les composants existants quand ils conviennent ;
- crée des composants réutilisables et des tokens visuels cohérents ;
- ne duplique pas les appels API ;
- ne supprime aucune fonctionnalité existante ;
- ne modifie aucun fichier backend ;
- vérifie le build, le typecheck, le lint et les parcours principaux ;
- fournis à la fin la liste exacte des fichiers frontend modifiés et les tests
  exécutés.

Commence par inspecter le frontend existant et ses contrats API. Propose les
interfaces manquantes en conservant ce qui fonctionne déjà. Ne lance aucune
migration ni aucun changement backend.
```

## Références générées

- `artifacts/ui-references/01-internal-operations-dashboard.png`
- `artifacts/ui-references/02-candidate-space-responsive.png`
- `artifacts/ui-references/03-public-application-responsive.png`
