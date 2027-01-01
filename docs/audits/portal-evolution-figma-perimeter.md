# Périmètre Figma — évolution du portail

**Date :** 1er janvier 2027
**Statut :** contrat P1 backend validé ; implémentation frontend directe livrée, maquette Figma optionnelle

Ce document fixe le périmètre de conception à utiliser pour les futures verticales. Il évite de refaire les pages publiques déjà réalisées et garantit que chaque écran backend est conçu avec ses états réels avant l'intégration frontend.

## Périmètre inclus

| Verticale                      | Utilisateurs                    | Écrans à couvrir dans Figma                                    | États obligatoires                                                     |
| ------------------------------ | ------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------- |
| P1 — Statuts et transitions    | Opérateur, décideur             | liste, fiche, changement de statut, historique, conflit        | chargement, vide, erreur, permission refusée, succès, conflit          |
| P2 — Informations et révisions | Candidat, opérateur             | demande, réponse, révision, expiration, clôture                | brouillon, envoyé, expiré, refusé, succès, erreur                      |
| P3 — Messages et notifications | Candidat, opérateur             | boîte de messages, composition, livraison, échec, relance      | non lu, vide, envoi, échec SMTP, reprise, permission                   |
| P4 — Évaluation théorique      | Candidat, évaluateur            | invitation, consignes, tentative, minuterie, soumission, revue | avant démarrage, en cours, expirée, soumise, indisponible, résultat    |
| P5 — Évaluation développeur    | Candidat développeur, opérateur | exercice, dépôt, soumission, défense, revue                    | lien invalide, échéance, doublon, secret détecté, succès, rejet        |
| P6 — Autres domaines           | Candidat, évaluateur            | consigne par domaine, dépôt de livrable, revue, décision       | formats, absence de pièce, envoi, erreur, expiration, retour           |
| P7 — Fichiers et Drive         | Candidat, opérateur             | upload, progression, validation, téléchargement, incident      | type refusé, taille refusée, progression, échec Drive, réessai, succès |
| P8 — Consolidation interface   | Tous les rôles                  | navigation et composants transversaux                          | responsive, accessibilité, focus, erreur, permission, état vide        |

Chaque écran doit être produit au minimum en desktop et mobile, avec les états obligatoires de sa verticale. Les permissions, les messages d'erreur, les libellés et les données affichées doivent provenir du contrat API validé, jamais d'une hypothèse visuelle.

Pour P1, toute future maquette doit reprendre `docs/status-transition-policy-v1.md`
et prévoir les chemins autorisés, le conflit de concurrence, le motif
obligatoire, le refus par rôle et le retour idempotent. L’implémentation
frontend actuelle est déjà considérée comme livrable parce qu’elle consomme
le contrat backend directement ; une future maquette ne pourra pas remplacer
ces contrôles serveur.

La spécification détaillée et l’état de la livraison sont dans
`docs/phase1-figma-screen-spec.md`. Le fichier Figma créé pour P1 est
https://www.figma.com/design/qrMMU5j8jxCo3CjpMSDoUi ; ses frames pourront être
construites plus tard pour reconstruire l’interface visuellement.

## Périmètre exclu de cette conception

- les pages publiques déjà intégrées (`/`, `/candidature`, pages légales et parcours publics), sauf composants partagés ou correction explicitement décidée ;
- les notes internes, scores internes, secrets et métadonnées Drive non destinés au candidat ;
- toute interface basée sur un endpoint ou une règle métier non validée ;
- toute implémentation frontend avant revue du contrat backend ; la validation
  d’une maquette Figma n’est pas un prérequis de livraison.

## Gouvernance du fichier

Le fichier Figma de référence, son propriétaire, sa version et le lien de validation restent à renseigner. Pour chaque verticale, le dossier de livraison devra conserver :

1. le lien et la version Figma validée ;
2. la liste des écrans et états couverts ;
3. la correspondance avec les endpoints et permissions ;
4. la preuve de validation avant intégration frontend.
