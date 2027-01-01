# Implémentation frontend P1 — statuts et transitions

**Statut :** implémenté directement depuis le contrat backend `phase-1.v1`

## Décision de livraison

Figma ne constitue pas un prérequis de livraison pour le portail. Le frontend
P1 est construit directement à partir de la politique de transitions et de
l’API validées. Une future maquette Figma pourra reconstruire l’interface
visuellement, mais elle ne doit ni modifier le vocabulaire métier, ni inventer
une transition, ni déplacer une règle d’autorisation dans le navigateur.

## Comportement implémenté

- Le panneau opérateur appelle `GET /admin/candidates/:reference/status-options`
  lorsqu’un dossier est chargé ou sélectionné.
- Le sélecteur affiche uniquement les transitions autorisées pour le rôle
  courant, d’après les rôles déclarés par le serveur.
- Les libellés sont ceux du portail ; les valeurs enum backend ne sont jamais
  affichées à l’utilisateur.
- Les transitions qui exigent un motif sont bloquées côté interface tant que
  le motif est vide. Le serveur reste l’autorité finale.
- Les décisions finales affichent un rappel explicite de la validation humaine
  et de l’historisation.
- Chaque changement de statut envoie une clé `Idempotency-Key` unique et
  conserve cette clé pendant une nouvelle tentative du même envoi.
- Une modification réussie recharge le dossier, les options de transition, les
  indicateurs et les vues internes afin d’éviter une fiche obsolète.
- Les erreurs serveur restent visibles dans l’interface ; un refus `403`, un
  conflit `409` ou un motif refusé ne sont jamais transformés en succès local.

## Contrat de non-régression

Le frontend ne remplace pas les contrôles backend. Toute mutation demeure
soumise à la table de règles versionnée, à la transaction sérialisable, à la
vérification de concurrence, à l’historique immuable et à l’audit serveur.

## Vérifications

- Typecheck web : passé.
- Build web de production : passé.
- Tests API : 61/61 passés.
- Prettier ciblé sur les fichiers modifiés : passé.
- Le contrôle de formatage global signale des fichiers préexistants hors de
  cette verticale ; ils ne sont pas reformattés dans cette livraison.
