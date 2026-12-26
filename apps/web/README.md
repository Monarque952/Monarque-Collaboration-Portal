# MonarQue Collaboration — Frontend

Le frontend Next.js + TypeScript est préparé et le premier parcours candidat
est branché à l'API réelle. La direction visuelle est alignée sur le branding
MonarQue Group : noir, orange, jaune, rouge et vert, avec le papillon officiel.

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

# Facultatif en développement ; l’analytics reste désactivé si ces valeurs sont vides.
NEXT_PUBLIC_UMAMI_WEBSITE_ID=
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://analytics.monarquegrp.com/script.js
```

Le proxy Next.js permet au navigateur de rester en same-origin pendant le
développement. Les cookies HttpOnly de brouillon et de session ne sont donc
pas stockés dans `localStorage` et sont envoyés avec `credentials: include`.

La mesure d’audience est chargée uniquement après autorisation explicite. Les
événements envoyés sont anonymes et limités à des valeurs contrôlées ; aucune
donnée de candidature n’est transmise à Umami.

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

## Parcours candidat actuel

La page racine propose une candidature sans compte en quatre étapes :

1. identité et coordonnées ;
2. âge déclaré, canal préféré, domaine, niveau et mode de collaboration ;
3. proposition, consentements et déclaration d'usage de l'IA ;
4. CV et pièces complémentaires.

Les étapes intermédiaires sauvegardent le brouillon via le cookie HttpOnly.
L'envoi crée le dossier candidat, conserve la session candidate et transmet
ensuite les pièces jointes à l'API. Si un téléversement échoue après la création
du dossier, le parcours propose une reprise dans la même session sans créer un
doublon de candidature.

## Authentification privée

`/espace-candidat` utilise la référence, l’adresse e-mail et un code à usage
unique. La session et la référence du dossier sont conservées par cookies
HttpOnly ; aucun token n'est stocké dans `localStorage` ou `sessionStorage`.

`/interne/connexion` ouvre une session opérateur HttpOnly à partir d'un secret
serveur correspondant au rôle réviseur ou décideur. La page interne consomme
ensuite les routes admin réelles sans jamais recevoir le Bearer token.

## Redirections et URLs canoniques

- `http://partners.monarquegrp.com/*` est redirigé en `308` vers la même URL
  en HTTPS ; le challenge ACME reste accessible sans redirection ;
- `/interne` vérifie la session côté API avant de charger les données et
  redirige une session absente ou expirée vers
  `/interne/connexion?next=%2Finterne` ;
- `/interne/connexion` redirige une session déjà valide vers la destination
  `next` interne, ou vers `/interne` par défaut ;
- après déconnexion, le retour vers la connexion est systématique, même si
  l’appel de révocation est déjà arrivé à expiration ;
- `/espace-candidat` ne redirige pas vers une page de compte : il affiche le
  parcours de demande de code, conformément au choix « postuler sans compte ».

Le paramètre `next` est limité aux chemins internes `/interne...` et ne peut
pas rediriger vers un domaine externe.
