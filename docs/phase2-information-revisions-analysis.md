# Phase 2 — demandes d’informations et révisions

## Diagnostic de départ

La V1 possède déjà un espace candidat authentifié, une mise à jour limitée du
profil, des fichiers Google Drive et des statuts. Elle ne possède cependant
pas de mécanisme permettant à l’opérateur de demander une information précise,
au candidat d’y répondre puis à l’équipe de clôturer la demande sans recréer
une candidature.

Les manques vérifiés sont les suivants :

- aucune table de demande, d’élément attendu ou de réponse versionnée ;
- aucun état `brouillon`, `soumise`, `expirée` ou `clôturée` pour ces échanges ;
- aucun contrôle serveur des champs obligatoires et des fichiers demandés ;
- aucun historique de relance ou de clôture ;
- les fichiers existants ne portent pas de contexte de demande ;
- l’espace candidat n’affiche aucune demande dynamique ;
- l’espace interne n’a aucun écran pour créer ou suivre une demande.

## Décision fonctionnelle

Une demande appartient toujours à une candidature. Elle contient un titre, une
explication, un message candidat, une échéance facultative et une liste
ordonnée d’éléments attendus. Chaque élément est typé (`TEXT`, `LONG_TEXT`,
`FILE` ou `URL`), peut être obligatoire et, pour un fichier, impose une
catégorie, des MIME autorisés et une taille maximale.

Le candidat peut enregistrer un brouillon autant de fois que nécessaire, puis
soumettre une seule réponse. Une réponse soumise devient immuable ; une
nouvelle demande est nécessaire pour une nouvelle révision. Les fichiers
attachés à une demande sont vérifiés côté serveur et restent invisibles hors
de la candidature concernée.

## États

| Objet   | États                                    | Règle principale                                                                                  |
| ------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Demande | `OPEN`, `RESPONDED`, `CLOSED`, `EXPIRED` | `OPEN`/`RESPONDED` acceptent les actions prévues ; l’échéance fait passer la demande à `EXPIRED`. |
| Réponse | `DRAFT`, `SUBMITTED`                     | un brouillon est modifiable ; une réponse soumise ne peut pas être doublée.                       |
| Relance | `PENDING`, `SENT`, `FAILED`              | chaque relance est historisée, sans exposer d’erreur SMTP au candidat.                            |

## Contrats exposés

### Opérateur authentifié

- `POST /admin/candidates/:reference/information-requests`
- `GET /admin/candidates/:reference/information-requests`
- `GET /admin/candidates/:reference/information-requests/:requestId`
- `POST /admin/candidates/:reference/information-requests/:requestId/reminders`
- `PATCH /admin/candidates/:reference/information-requests/:requestId/close`

### Candidat authentifié

- `GET /candidates/:reference/information-requests`
- `GET /candidates/:reference/information-requests/:requestId`
- `PUT /candidates/:reference/information-requests/:requestId/response`
- `POST /candidates/:reference/information-requests/:requestId/response/submit`
- `POST /candidates/:reference/files` avec le contexte optionnel de demande et
  d’élément fichier.

## Garanties de sécurité et de confidentialité

- toutes les routes candidates vérifient simultanément la session, la
  référence et l’identifiant candidat ;
- les routes opérateur utilisent `AdminGuard` et ne renvoient aucune note
  privée ni donnée d’un autre candidat ;
- l’échéance, le statut et les champs obligatoires sont recalculés côté
  serveur, jamais déduits uniquement de l’interface ;
- les fichiers sont contrôlés par catégorie, MIME, extension, taille et
  candidature avant leur envoi Drive ;
- chaque création, sauvegarde, soumission, relance, expiration et clôture crée
  un événement d’audit ;
- les anciennes réponses restent lisibles par l’opérateur mais ne sont jamais
  écrasées par une nouvelle réponse.

## Scénarios couverts

1. création d’une demande avec texte obligatoire et fichier facultatif ;
2. brouillon candidat incomplet puis reprise après reconnexion ;
3. soumission complète et nouvelle soumission refusée ;
4. soumission après échéance refusée et demande marquée expirée ;
5. relance avant échéance, historique conservé même si le SMTP échoue ;
6. clôture opérateur et refus de toute mutation candidate ultérieure ;
7. tentative d’accès avec une autre référence ou un autre candidat refusée ;
8. fichier attaché à une mauvaise demande ou au mauvais élément refusé.

## Limite volontaire

La file outbox transactionnelle et les politiques générales de notification
relèvent de la Phase 3. P2 enregistre déjà chaque relance et son résultat,
mais ne prétend pas fournir encore la reprise automatique de l’envoi SMTP.
