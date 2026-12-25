# Fondation frontend — étape 1

## État

Le socle `apps/web` est préparé avec Next.js 16, React 19 et TypeScript. Aucun
écran métier définitif n'est implémenté : la direction visuelle est d'abord
validée dans le fichier Figma dédié, puis répercutée dans les verticales.

Le premier parcours public est maintenant branché au backend : candidature
sans compte, brouillon sécurisé, validation, création du dossier et dépôt des
pièces jointes.

La marque utilisée par le frontend est celle de MonarQue Group : noir,
orange, jaune, rouge et vert, avec le papillon officiel comme marque graphique.

## Démarrage

```powershell
npm install
npm run dev --workspace @monarque-collaboration/web
```

Le serveur local est disponible sur `http://localhost:3000`. La configuration
recommandée dans `apps/web/.env.local` est :

```text
NEXT_PUBLIC_API_BASE_URL=/api
API_PROXY_TARGET=http://localhost:3001
```

Le proxy Next.js conserve le navigateur en same-origin pendant le
développement. En production, `/api` est également le préfixe utilisé sous
`https://partners.monarquegrp.com`.

## Client API

Le client se trouve dans `apps/web/src/lib/api` :

- `contracts.ts` contient les contrats TypeScript correspondant à l'API V1 ;
- `http.ts` centralise les requêtes, les erreurs et `credentials: include` ;
- `client.ts` expose les appels candidatures, brouillons, accès candidat,
  fichiers et messages.

Les tokens ne sont jamais stockés dans `localStorage` ou `sessionStorage`. Les
cookies HttpOnly de brouillon et de session sont gérés par le navigateur.

## Parcours livré

La page racine présente le formulaire candidat en quatre étapes : identité,
collaboration, proposition et pièces jointes. Le formulaire appelle l'API
réelle et ne crée aucun compte candidat. Le CV et les fichiers complémentaires
sont transmis après création du dossier, en conservant la session HttpOnly.

## Limites volontaires

- aucun formulaire métier avant validation Figma ;
- aucun token admin dans le frontend ;
- aucune donnée candidate persistée côté navigateur hors cookie HttpOnly opaque ;
- aucune pièce jointe conservée côté frontend ; elle est envoyée à l'API puis
  vers Google Drive.
- la palette et le logo MonarQue Group sont servis depuis `apps/web/public` ;
  ils ne doivent pas être remplacés par une palette de prototype générique.

## Validation effectuée

- typecheck frontend réussi ;
- lint frontend réussi ;
- build Next.js réussi ;
- page technique servie sur `http://localhost:3000` ;
- proxy `/api/health` vers l'API Docker réussi ;
- validation monorepo complète réussie avec 28 tests backend.
