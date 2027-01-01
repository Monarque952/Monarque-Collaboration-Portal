# Plan d’exécution — Phase 2 informations et révisions

## Scope

Livrer la verticale complète de demandes d’informations complémentaires sans
modifier le contrat de candidature initial ni exposer les notes internes.

## Tâches

1. **Modèle et contrats** — migration Prisma, DTOs, module, règles d’états et
   sérialisation privée/candidate.
2. **API opérateur** — création, lecture, relance historisée et clôture.
3. **API candidat** — lecture, brouillon reprenable, soumission unique,
   expiration et contrôle des réponses/fichiers.
4. **Fichiers ciblés et audit** — rattacher les uploads au contexte de demande,
   refuser les associations incohérentes et auditer toutes les mutations.
5. **Interfaces** — écran interne de gestion et composant candidat dynamique,
   avec états de chargement, erreur, expiration et succès.
6. **Vérification et livraison** — tests unitaires/intégration, typecheck,
   build, CI, fusion sur `main`, CI post-fusion et nettoyage.

## Critères de sortie

- un opérateur crée et clôture une demande structurée ;
- un candidat la voit, sauvegarde un brouillon, reprend puis soumet une réponse ;
- les réponses soumises, les fichiers et les versions sont historisés ;
- les doubles soumissions, expirations, accès croisés et fichiers incohérents
  sont refusés côté serveur ;
- les deux espaces consomment uniquement ces contrats réels ;
- aucune donnée de test réelle n’est créée ni conservée ;
- CI verte sur la PR et sur le commit fusionné de `main`.

## Vérification différée

La reprise automatique SMTP/outbox est explicitement reportée à P3 ; P2 garde
la trace de chaque tentative de relance et son état.
