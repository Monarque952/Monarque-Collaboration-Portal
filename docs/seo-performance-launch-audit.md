# Audit SEO, GEO et performance — lancement public

## Périmètre

Le portail public est servi sur `https://partners.monarquegrp.com`. Les pages
publiques présentent MonarQue Group, le parcours de collaboration, les règles
du portail, les conditions de collaboration, la confidentialité, les cookies et
l’utilisation responsable de l’IA. Les espaces candidat et interne ne sont pas
des pages d’acquisition et ne doivent pas être indexés.

## SEO technique livré

- Métadonnées globales en français avec titre par défaut, modèle de titre,
  description, langue `fr-CD`, URL canonique et informations Open Graph/Twitter.
- Métadonnées canoniques propres à chaque page publique afin d’éviter les
  doublons d’URL.
- `robots.txt` généré par Next.js : exploration publique autorisée, routes API
  et espace interne exclues.
- `sitemap.xml` généré avec les seules routes publiques utiles.
- Données structurées JSON-LD `Organization` et `WebSite`, cohérentes avec le
  contenu visible et l’identité MonarQue Group.
- Les routes privées conservent leur directive `noindex, nofollow`.

## GEO et compréhension par les assistants IA

Le site expose des faits explicites et vérifiables plutôt que des mots-clés
isolés : identité de MonarQue Group, activité de collaboration numérique,
ancrage en République démocratique du Congo, domaines de contribution et
modalités du parcours sans compte. Les textes restent lisibles par un humain,
les noms officiels des huit domaines sont conservés et les données structurées
ne déclarent aucune information qui ne soit pas visible sur le site.

Il n’existe pas de mécanisme fiable garantissant une citation par un assistant
IA. La stratégie mise en place améliore la compréhension de l’entité et la
réutilisation de contenus publics, sans fabriquer de signaux artificiels.

## Performance livrée

- Remplacement des images éditoriales principales par `next/image` avec
  formats AVIF/WebP, dimensionnement selon le viewport et chargement prioritaire
  limité à l’image héroïque.
- Chargement dynamique des vues candidature, confirmation et suivi : elles ne
  sont plus incluses dans le chemin initial de la page d’accueil.
- Cache public de 30 jours pour les images et logos versionnés du portail.
- Aucun outil d’analyse d’audience, pixel publicitaire ou script tiers n’est
  injecté dans le portail.

## Vérifications à maintenir avant chaque publication

```powershell
npm run format:check
npm run typecheck
npm run lint
npm run test
npm run build
```

Après publication, vérifier au minimum `/`, `/robots.txt`, `/sitemap.xml`, les
pages légales publiques, `/_next/image` pour l’image héroïque, ainsi que les
endpoints de santé API et SMTP. La découverte et le classement par les moteurs
restent progressifs : le sitemap doit être déclaré dans les outils pour
webmasters des moteurs utilisés par MonarQue Group.
