# Audit de l’export frontend

## Périmètre

L’archive d’expérience candidat a été extraite et inspectée avant son
intégration dans le monorepo.

## Décision d’intégration

L’archive contient un export Next.js autonome. Seuls les composants visuels et
les types des espaces privés ont été retenus. Les pages publiques déjà
intégrées n’ont pas été remplacées.

Les éléments suivants n’ont pas été importés :

- dépendances et variables d’environnement sans usage dans MonarQue Portal ;
- bannières, instructions et métadonnées propres à l’export initial ;
- adaptateurs `/api/v1/...` incompatibles avec le backend actuel ;
- données mockées, mode démo et état simulé ;
- modes mémoire, routes et mécanismes de démonstration non utilisés ;
- assets et chemins de génération sans rapport avec la plateforme.

Une recherche textuelle et une recherche dans les chemins de l’archive propre
ne trouvent plus d’artefact de génération dans le code intégré.

## Intégration réalisée

L’export était une application Next.js autonome. Les composants privés ont été
intégrés dans `apps/web` sans modifier les routes ni les contrats métier du
backend. L’espace candidat utilise désormais le client API officiel et les
cookies de session HttpOnly du backend.

L’espace interne dispose maintenant d’une page `/interne/connexion` et d’une
session opérateur HttpOnly côté serveur. Les données sont chargées par les
routes admin réelles ; aucun token admin et aucune donnée fictive ne transitent
dans le navigateur.

L’adaptateur visuel `apps/web/lib/api/monarque-portal-api.ts` délègue désormais
les opérations au client officiel `apps/web/src/lib/api/client.ts` : création
de candidat, brouillon serveur, suivi public, accès privé, évaluations et
fichiers candidat.

## Validation

Le formatage, le typecheck, le lint frontend et le build de production Next
passent. Les routes `/`, `/parcours`, `/espace-candidat` et `/interne`
répondent en HTTP 200 avec le serveur Next de développement.
