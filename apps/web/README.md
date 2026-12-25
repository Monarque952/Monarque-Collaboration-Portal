# MonarQue Collaboration — Frontend

Le socle frontend Next.js + TypeScript est maintenant préparé, sans écran
métier définitif. La règle du projet reste inchangée : les interfaces métier
seront développées uniquement après validation Figma.

## Démarrage local

Depuis la racine du monorepo :

```powershell
npm install
npm run dev --workspace @monarque-collaboration/web
```

Le serveur démarre sur `http://localhost:3000`. Le fichier `.env.local` peut
être créé à partir de `.env.example` :

```text
NEXT_PUBLIC_API_BASE_URL=/api
API_PROXY_TARGET=http://localhost:3001
```

Le proxy Next.js permet au navigateur de rester en same-origin pendant le
développement. Les cookies HttpOnly de brouillon et de session ne sont donc
pas stockés dans `localStorage` et sont envoyés avec `credentials: include`.

## Production

Le client utilise par défaut `/api`, ce qui permet de servir le frontend et
l’API sous le même domaine `partners.monarquegrp.com`. Si l’API est servie sur
un autre domaine, `NEXT_PUBLIC_API_BASE_URL` doit être défini explicitement et
le backend doit autoriser l’origine frontend correspondante.

## Client API

Le client typé se trouve dans `src/lib/api`. Il couvre la santé API, les
candidatures, les brouillons, l’accès candidat, les pièces jointes et les
messages officiels. Il ne persiste jamais de token dans le navigateur : les
cookies HttpOnly sont gérés par le navigateur.
