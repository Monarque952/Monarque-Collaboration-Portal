# Spécification des écrans Figma — Phase 1

**Verticale :** statuts et transitions de candidature
**Contrat backend :** `phase-1.v1`
**Référence :** [`docs/status-transition-policy-v1.md`](status-transition-policy-v1.md)

## Objectif

Préparer les écrans opérateur avant toute intégration frontend. Les écrans ne
doivent jamais inventer une transition : les options visibles proviennent de
`GET /admin/candidates/:reference/status-options` et les erreurs proviennent du
contrat `PATCH /admin/candidates/:reference/status`.

## Frames à produire

Chaque frame doit être décliné en desktop et mobile, avec une version claire et
lisible en cas de texte long.

| Frame                     | Contenu obligatoire                                                                                                                 | Contrat associé                              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| F1 — Changement autorisé  | candidature, statut actuel, liste filtrée des statuts suivants, motif si requis, bouton d’enregistrement, indication de traçabilité | `GET .../status-options`, `PATCH .../status` |
| F2 — Transition interdite | ancien statut, statut demandé, message compréhensible, aucune mutation visible, retour au dossier                                   | `409 Conflict`                               |
| F3 — Permission refusée   | action réservée au décideur, rôle courant, aucune mutation visible                                                                  | `403 Forbidden`                              |
| F4 — Motif obligatoire    | champ de motif contextualisé, compteur/limite, blocage de la confirmation tant que vide                                             | `400 Bad Request`                            |
| F5 — Décision finale      | confirmation explicite, rappel du caractère humain et historisé, motif non vide, action destructive clairement distinguée           | statuts finaux + `changedByRole`             |
| F6 — Conflit concurrent   | dossier rechargé, statut actuel serveur, proposition de réessayer                                                                   | `409 Conflict` de concurrence                |
| F7 — Requête répétée      | confirmation non dupliquée, indication de résultat déjà enregistré                                                                  | `Idempotency-Key`                            |

## Règles éditoriales

- Utiliser les libellés officiels, jamais les valeurs enum brutes dans l’interface.
- Afficher « Évaluation à réaliser » pour `EVALUATION` et
  `EVALUATION_PENDING` tant qu’une phase d’évaluation dédiée ne distingue pas
  ces deux valeurs.
- Ne jamais présenter une décision finale comme automatique ou prise par une
  IA.
- Pour `INFORMATION_REQUESTED`, `WITHDRAWN`, `NOT_SELECTED`,
  `COLLABORATION_PROPOSED` et `ARCHIVED`, expliquer pourquoi un motif est
  demandé.
- Aucun score, secret, détail Drive ou note interne ne doit apparaître dans un
  écran candidat.

## État de conception

Un fichier Figma a été créé pour cette verticale :
https://www.figma.com/design/qrMMU5j8jxCo3CjpMSDoUi

La création des frames est bloquée par la limite d’appels MCP du forfait Figma
Starter dans la session d’exécution. Le fichier existe, mais il ne constitue
pas encore une maquette validée. P1.9 reste donc au niveau **cadré** et bloque
la validation frontend de cette verticale.
