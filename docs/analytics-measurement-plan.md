# Plan de mesure — MonarQue Collaboration

## Décision

Le portail utilise Umami auto-hébergé pour la mesure d’audience et le parcours
public. Umami est isolé dans une stack Docker et une base PostgreSQL dédiées.
Le backend métier reste la source de vérité pour les candidatures, les fichiers,
les notifications et les changements de statut.

## Indicateurs principaux

| Indicateur               | Définition                                                     | Source                |
| ------------------------ | -------------------------------------------------------------- | --------------------- |
| Conversion publique      | Sessions ayant commencé une candidature puis soumis un dossier | Umami + API           |
| Achèvement candidature   | Soumissions réussies / débuts de candidature                   | Umami + API           |
| Abandon par étape        | Étape atteinte sans progression ou soumission dans la session  | Événements explicites |
| Fiabilité opérationnelle | Soumissions, uploads et notifications réussis ou échoués       | Journal d’audit API   |

## Événements frontend

Les propriétés sont limitées à des valeurs contrôlées : étape, type de démarche,
type de profil, catégorie de pièce, tranche de taille et code d’erreur. Aucun
contenu saisi par l’utilisateur n’est envoyé.

- `portal_view`
- `cta_click`
- `application_start`
- `application_step_view`
- `application_step_continue`
- `application_validation_error`
- `application_draft_resumed`
- `application_file_upload_started`
- `application_file_upload_succeeded`
- `application_file_upload_failed`
- `application_submit_attempted`
- `application_submit_succeeded`
- `application_submit_failed`
- `tracking_search_attempted`
- `tracking_search_succeeded`
- `tracking_search_failed`

## Données interdites

Ne jamais transmettre à Umami : nom, e-mail, téléphone, numéro de référence,
numéro d’identification, nom de fichier, URL personnelle, contenu de message,
contenu de candidature, données de l’espace candidat ou données de l’espace
opérateur.

Les replays, heatmaps et autocaptures sont désactivés sur le formulaire,
l’espace candidat et l’espace interne. Le suivi de ces zones repose sur les
événements explicites et les journaux backend.

## Consentement

Les cookies de session et de brouillon restent strictement nécessaires. La
mesure d’audience est optionnelle, chargée uniquement après autorisation et
révocable depuis les réglages du navigateur. La politique cookies doit rester
alignée sur le comportement réel du déploiement.

## Limites d’interprétation

Un navigateur ne permet pas de prouver avec certitude pourquoi une personne
quitte une page. L’abandon est donc calculé à partir des étapes atteintes, des
erreurs, des uploads et de l’absence de progression pendant une fenêtre définie.
Les créations de dossiers, fichiers et notifications confirmées par l’API
restent les faits opérationnels de référence.
