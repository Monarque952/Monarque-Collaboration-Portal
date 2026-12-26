# Déploiement VPS

La stack de production est isolée sous `/opt/monarque-collaboration-portal`.
Les secrets résident uniquement dans `.env.production`, qui doit rester hors
Git avec les permissions `600`.

Compose expose l’API sur `127.0.0.1:3701` et le frontend Next.js sur
`127.0.0.1:3700`. Le service `web` doit être démarré avec la même composition
que l’API ; Nginx expose ensuite le portail et le préfixe `/api` sous
`https://partners.monarquegrp.com` ; Certbot renouvelle le certificat
Let’s Encrypt.

La configuration Nginx redirige le HTTP vers le HTTPS et relaie `/api` vers
l’API sans modifier le préfixe. Toute autre URL est servie par Next.js, ce qui
laisse les routes privées gérer leur propre redirection d’authentification.

La mesure d’audience Umami est une stack séparée sous
`/opt/monarque-collaboration-analytics`, avec une base dédiée et une exposition
locale sur `127.0.0.1:3710`. Elle ne doit jamais partager la base PostgreSQL du
portail. Sa configuration Nginx et son déploiement sont documentés dans
`deploy/analytics/`.

Une nouvelle version suit cette séquence : vérifier le commit, sauvegarder la
base, reconstruire l'image, démarrer Compose, attendre les migrations et le
healthcheck, puis exécuter le smoke test HTTPS.

Pour injecter les variables publiques nécessaires au build Next.js, utiliser
explicitement l’environnement de production :

```sh
docker compose --env-file ../.env.production \
  -f docker-compose.production.yml up -d --build
```
