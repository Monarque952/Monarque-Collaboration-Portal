# Umami auto-hébergé

Cette stack est volontairement séparée du portail et de sa base métier.
Elle stocke uniquement les données de mesure d’audience et écoute en local sur
`127.0.0.1:3710`. Nginx expose ensuite Umami via
`https://analytics.monarquegrp.com`.

## Installation VPS

Depuis `/opt/monarque-collaboration-analytics` :

1. Copier `env.example` vers `env.analytics`.
2. Générer les secrets sans les afficher avec `openssl rand -hex 32`.
3. Remplacer les valeurs secrètes et appliquer `chmod 600 env.analytics`.
4. Créer le volume puis démarrer :

   ```sh
   docker volume create deploy_portal-analytics-postgres
   docker compose -f docker-compose.production.yml up -d
   docker compose -f docker-compose.production.yml ps
   ```

5. Ouvrir l’interface Umami, changer immédiatement le mot de passe initial et
   activer la 2FA.
6. Créer un site avec l’URL `https://partners.monarquegrp.com`, puis injecter
   son identifiant public dans `.env.production` du portail sous
   `NEXT_PUBLIC_UMAMI_WEBSITE_ID`.
7. Reconstruire le frontend du portail : l’identifiant public est intégré au
   bundle Next.js au moment du build.

Le sous-domaine de collecte utilise `mc.js` au lieu du chemin Umami par défaut,
afin de réduire les blocages automatiques des extensions. Le fichier Nginx
`analytics.monarquegrp.com.bootstrap.conf` sert uniquement pendant l’émission
du certificat initial ; il doit être remplacé par la configuration HTTPS après
la validation DNS/ACME.

Le mot de passe et les secrets ne doivent jamais être ajoutés au dépôt, aux
logs ou aux captures d’écran.
