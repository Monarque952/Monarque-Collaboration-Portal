# MonarQue Collaboration Portal

Dépôt de référence pour concevoir et construire le portail public de collaboration de **MonarQue Group S.A.S.**

Le portail permettra à des personnes intéressées de découvrir les domaines de contribution recherchés, de déposer une candidature ciblée ou spontanée, de suivre leur dossier sans mot de passe et de participer, si nécessaire, à une évaluation adaptée à leur profil.

## Décision de positionnement

Le portail ne constitue pas un site de recrutement salarié classique. Il présente des possibilités de collaboration non salariée, sans promesse de salaire fixe ni de revenu garanti au départ.

## Projets prioritaires internes

- **MonarQue Connect**
- **ShuleOps O.R.I.E.N.T.**

Les détails de ces projets ne seront pas publiés sur le portail public. Ils seront présentés uniquement aux personnes contactées ou présélectionnées selon leur profil.

## Zones prioritaires

MonarQue Group est ancrée à **Kolwezi**, où se trouve son siège social, et développe également un pôle stratégique à **Lubumbashi**. Les deux villes sont prioritaires au même niveau.

## Décision technique V1

La V1 utilise un système propriétaire léger hébergé sur le VPS de MonarQue Group :

- Next.js et TypeScript pour le portail web ;
- NestJS et TypeScript pour l’API ;
- PostgreSQL sur le VPS comme base de données structurée ;
- Google Drive privé comme stockage des CV, pièces jointes et livrables ;
- liens candidats à usage unique envoyés par e-mail ;
- SMTP existant de MonarQue Group pour les e-mails ;
- Telegram uniquement comme canal secondaire facultatif ;
- Docker Compose, Caddy et HTTPS sur le VPS.

Le VPS héberge le code, PostgreSQL, les conteneurs, les secrets techniques et les journaux techniques minimisés. Les fichiers candidats restent dans Google Drive privé ; les métadonnées et données structurées sont stockées dans PostgreSQL.

Aucun Firebase, Supabase, Appwrite ou autre backend-as-a-service n’est retenu pour la V1. Aucun nouvel abonnement n’est nécessaire au lancement si le VPS, le domaine, la messagerie SMTP et le compte Google dédiés sont déjà disponibles. PostgreSQL est la base structurée officielle de la V1 ; Google Drive reste le stockage documentaire privé.

Le compte Google dédié est configuré par secret d’environnement et ne doit jamais être écrit en clair dans le dépôt.

## Documentation

### Décisions de référence

- [Journal des décisions validées](docs/decisions-log.md)

### Spécification fonctionnelle

- [Vision et périmètre](docs/vision-and-scope.md)
- [Spécification fonctionnelle V1](docs/functional-specification-v1.md)
- [Modèle de collaboration](docs/collaboration-model.md)
- [Processus de candidature](docs/application-process.md)
- [Rôles et zones géographiques](docs/roles-and-locations.md)
- [Protection des données candidates](docs/candidate-data.md)

### Évaluation

- [Cadre général d’évaluation](docs/evaluation-framework.md)
- [Parcours d’évaluation par domaine](docs/assessment-tracks.md)
- [Politique d’utilisation de l’IA](docs/ai-use-policy.md)
- [Plan maître d’exécution Codex](docs/codex-execution-master-plan.md)
- [Checklists Codex par phase](docs/codex-phase-checklists.md)
- [Plan d’exécution détaillé](docs/superpowers/plans/2027-01-01-portal-evolution-execution.md)
- [Matrice de suivi de l’évolution](docs/portal-evolution-tracking-matrix.md)
- [Audit baseline de l’évolution](docs/audits/portal-evolution-baseline.md)
- [Matrice de compatibilité des statuts](docs/audits/portal-status-compatibility-matrix.md)
- [Périmètre Figma des évolutions](docs/audits/portal-evolution-figma-perimeter.md)
- [Décisions ouvertes](docs/decisions-open.md)
- [Politique de statuts et transitions v1](docs/status-transition-policy-v1.md)

### Technique

- [Analyse finale de la stack technique](docs/technical-stack-analysis.md)
- [Contrats API V1](docs/api-contracts-v1.md)
- [Configuration Google Drive V1](docs/google-drive-setup.md)
- [Préparation OAuth Google production](docs/oauth-production-readiness.md)
- [Analyse des options écartées](docs/self-hosted-options-analysis.md)
- [Feuille de route V1](docs/roadmap-v1.md)
- [Plan de développement phase par phase](docs/development-plan.md)
- [Audit de fonctionnement réel](docs/functional-runtime-audit.md)

## Statut

Le parcours public et l’API réelle sont implémentés et validés par typecheck, build, tests de services et smoke test HTTP local avec PostgreSQL. Le frontend consomme l’API sans mode mock, les brouillons sont protégés par cookie HttpOnly, les pièces jointes sont gérées par catégorie et l’espace candidat couvre l’accès par code, les messages et les évaluations.

Le plan d’évolution est documenté dans `docs/codex-execution-master-plan.md` et détaillé dans `docs/superpowers/plans/2027-01-01-portal-evolution-execution.md`. L’audit baseline, la matrice de suivi et les décisions ouvertes doivent être maintenus avec chaque phase. Le plan impose un audit préalable, la validation Figma avant chaque interface, des phases séparées, des critères de sortie et une CI stricte.

La mise en production publique reste conditionnée par la validation du Compose production avec les vrais secrets, le déploiement HTTPS sur `partners.monarquegrp.com`, la restauration d’une sauvegarde et le smoke test HTTP en CI. L’état détaillé se trouve dans [l’audit de fonctionnement réel](docs/functional-runtime-audit.md).

## Propriété

© MonarQue Group S.A.S. Tous droits réservés.
