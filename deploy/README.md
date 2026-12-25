# Déploiement VPS

La stack de production est isolée sous `/opt/monarque-collaboration-portal`.
Les secrets résident uniquement dans `.env.production`, qui doit rester hors
Git avec les permissions `600`.

Compose expose l'API uniquement sur `127.0.0.1:3701`. Nginx expose le préfixe
`/api` sous `https://partners.monarquegrp.com` et Certbot renouvelle le
certificat Let’s Encrypt.

Une nouvelle version suit cette séquence : vérifier le commit, sauvegarder la
base, reconstruire l'image, démarrer Compose, attendre les migrations et le
healthcheck, puis exécuter le smoke test HTTPS.
