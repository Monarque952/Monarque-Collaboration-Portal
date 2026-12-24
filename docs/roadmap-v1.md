# Feuille de route V1

## Phase 0 — Fondations

- créer le projet Firebase ;
- choisir la région ;
- activer les alertes de budget ;
- configurer les environnements local, préproduction et production ;
- connecter GitHub à Firebase App Hosting ;
- configurer le sous-domaine ;
- préparer les règles de sécurité ;
- créer les comptes administrateurs autorisés.

## Phase 1 — Site public

- accueil ;
- vision de MonarQue Collaboration ;
- domaines de contribution ;
- types de collaboration ;
- Kolwezi et Lubumbashi ;
- règles de candidature ;
- politique IA ;
- confidentialité ;
- conditions d’utilisation ;
- candidature ciblée ;
- candidature spontanée ;
- recommandation.

## Phase 2 — Candidatures

- formulaire dynamique ;
- validation Zod ;
- upload des documents ;
- génération de la référence ;
- accusé de réception ;
- lien et code d’accès candidat ;
- création de l’espace candidat ;
- détection des doublons ;
- consentements.

## Phase 3 — Espace interne

- authentification admin ;
- tableau de bord ;
- recherche et filtres ;
- fiche candidat ;
- statuts ;
- notes structurées ;
- historique ;
- journal d’audit ;
- messages ;
- archivage.

## Phase 4 — Évaluations

- modèles de compétences ;
- socles par domaine ;
- variantes d’exercices ;
- partie sans IA ;
- partie avec IA déclarée ;
- dépôt des réponses ;
- défense ;
- modification imprévue ;
- grille d’évaluation ;
- décision humaine.

## Phase 5 — Intégrations

- e-mails transactionnels ;
- notifications Telegram facultatives ;
- synchronisation Google Drive ;
- reprise sur erreur ;
- alertes internes.

## Phase 6 — Vérification avant ouverture

- tests de sécurité ;
- tests des règles Firebase ;
- tests de permissions ;
- tests de suppression et d’archivage ;
- tests de liens d’accès ;
- tests d’envoi d’e-mails ;
- tests Drive ;
- tests mobiles ;
- test avec candidatures fictives ;
- vérification des textes légaux ;
- déploiement public contrôlé.

## Ordre strict

Une phase n’est considérée comme terminée que lorsque :

- le frontend fonctionne ;
- les fonctions serveur fonctionnent ;
- les règles de sécurité sont testées ;
- les erreurs principales sont traitées ;
- le parcours mobile est vérifié ;
- la documentation correspond au comportement réel.

Le portail public ne doit pas ouvrir la collecte réelle de candidatures avant la fin des tests de sécurité et de confidentialité.
