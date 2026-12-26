# Exploitation backend

## Démarrage local

```powershell
docker compose -f docker-compose.dev.yml up --build
```

Pour démarrer l'environnement avec Hostinger sans afficher ni enregistrer le
mot de passe :

```powershell
.\scripts\start-dev-with-smtp.ps1
```

Le script utilise `contact@monarquegrp.com` pour l'authentification SMTP et
`partners@monarquegrp.com` comme alias expéditeur documenté de la plateforme.
Le mot de passe est demandé masqué et transmis uniquement au processus Docker.
Les nouvelles candidatures déclenchent aussi une notification opérationnelle
vers les destinataires définis par `INTERNAL_NOTIFICATION_RECIPIENTS` dans
l'environnement d'exécution. Cette liste reste hors Git et doit être fournie
par l'environnement de production. La notification ne contient ni pièce jointe
ni consentement ; elle fournit la référence, l'identité de contact,
l'orientation et les éléments utiles au triage, avec un lien vers l'espace
interne.

L'API est ensuite disponible sur `http://localhost:3001/api/health`.
La base PostgreSQL écoute sur le port `5432`.

Les tokens d'administration de Compose sont uniquement destinés au
développement local et ne doivent jamais être utilisés en production.

Les contrôles d'exploitation protégés sont disponibles sous
`/api/admin/operations`. La route de rétention est volontairement un
inventaire : aucune suppression de candidature n'est automatique. Une revue
humaine et une procédure de sauvegarde/restauration validée sont nécessaires
avant toute purge.

## Migrations

```powershell
$env:DATABASE_URL = "postgresql://portal:portal@localhost:5432/monarque_portal"
npm run prisma:migrate:deploy --workspace @monarque-collaboration/api
```

La CI applique les migrations sur sa base PostgreSQL éphémère avant la
validation du dépôt. Toute migration destructive doit être revue séparément.

## Sauvegarde et restauration PostgreSQL

```bash
pg_dump --format=custom --no-owner --file=monarque-portal.dump "$DATABASE_URL"
createdb monarque_portal_restore
pg_restore --no-owner --dbname="$DATABASE_URL_RESTORE" monarque-portal.dump
```

Une sauvegarde n'est valide qu'après restauration dans un environnement isolé
et vérification des tables et migrations.

## Mise en production

- secrets fournis par un gestionnaire de secrets ou l'environnement ;
- tokens administrateur distincts et générés aléatoirement ;
- `ACCESS_CODE_PEPPER` distinct de tous les autres secrets ;
- PostgreSQL non exposé publiquement ;
- Google Drive privé ;
- Caddy devant l'API pour HTTPS ;
- migrations appliquées comme étape contrôlée ;
- sauvegardes planifiées et restauration testée régulièrement.
