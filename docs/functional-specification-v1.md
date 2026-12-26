# Spécification fonctionnelle V1

## 1. Objectif

MonarQue Collaboration est un portail public destiné à attirer, qualifier, évaluer et suivre des personnes capables de contribuer à la chaîne de valeur de MonarQue Group.

Il couvre les profils techniques, produit, commerciaux, marketing, support, opérations, partenariats et représentation locale.

## 2. Parcours public

Le site public comprend :

- une présentation courte de MonarQue Group ;
- les principes de collaboration ;
- les domaines de contribution ;
- les types de collaboration possibles ;
- les zones Kolwezi et Lubumbashi ;
- les règles d’évaluation ;
- la politique d’utilisation de l’IA ;
- les conditions de confidentialité ;
- les pages légales ;
- un accès à la candidature ciblée ;
- un accès à la candidature spontanée ;
- un formulaire de recommandation.

Aucun détail sensible sur MonarQue Connect, ShuleOps ou les autres projets internes ne doit être publié.

## 3. Domaines de contribution

- produit et analyse métier ;
- développement logiciel ;
- design UI/UX ;
- architecture, infrastructure et sécurité ;
- qualité et tests ;
- documentation et formation ;
- support et déploiement ;
- vente et prospection ;
- marketing et communication ;
- partenariats ;
- opérations et gestion de projet.

## 4. Candidature dynamique

Le formulaire comporte un socle commun :

- nom complet ;
- photo ;
- âge déclaré ;
- adresse e-mail ;
- téléphone ;
- ville ;
- moyen de communication préféré ;
- domaine principal ;
- domaines secondaires ;
- niveau déclaré ;
- disponibilité ;
- type de collaboration recherché ;
- présentation personnelle ;
- confirmation de compréhension du modèle non salarié ;
- consentements et confirmations requis, présentés séparément et tous
  obligatoires à la soumission.

Des sections complémentaires sont affichées selon le domaine :

- liens GitHub, portfolio ou site ;
- CV ;
- projets réalisés ;
- expérience commerciale ;
- références ;
- certificats ;
- canaux de prospection ;
- expériences de déploiement ou de support ;
- outils utilisés ;
- usage habituel de l’IA.

## 5. Espace candidat

Le candidat ne crée pas de mot de passe.

Après l’envoi :

1. le système crée une référence unique ;
2. un e-mail confirme la réception ;
3. un lien sécurisé et un code permettent d’accéder à l’espace candidat ;
4. Telegram peut recevoir une notification secondaire si le candidat l’a fourni ;
5. l’e-mail reste le canal officiel.

L’espace candidat affiche :

- référence de candidature ;
- statut général ;
- prochaines étapes ;
- invitations ;
- évaluations accessibles ;
- rendez-vous ;
- messages officiels ;
- possibilité de modifier certaines données ;
- possibilité de demander le retrait ou la suppression.

Les notes internes et les scores détaillés ne sont jamais exposés.

## 6. Espace interne

L’espace interne est privé et réservé à MonarQue Group.

Il comprend :

- tableau de bord ;
- liste et recherche des candidats ;
- filtres par domaine, ville, niveau, statut et disponibilité ;
- fiche complète du candidat ;
- historique des candidatures ;
- évaluations ;
- notes structurées ;
- décisions ;
- messages ;
- journal d’audit ;
- synchronisation des documents ;
- suivi des erreurs d’intégration ;
- gestion des rôles et permissions futures.

Ameno Kizele est le décideur final et la seule personne qui modifie les statuts définitifs au lancement. L’IA peut assister l’analyse, mais ne décide jamais seule.

## 7. Évaluation

Chaque candidat reçoit une évaluation proportionnée à son profil.

Le système utilise :

- un socle commun par domaine et niveau ;
- des questions personnalisées ;
- des exercices ciblant les déclarations du candidat ;
- une partie personnelle sans IA ;
- une partie avec IA autorisée et déclarée ;
- une défense orale ou écrite ;
- une modification imprévue lorsque nécessaire.

Les tests sont limités et ne doivent pas devenir du travail de production gratuit.

## 8. Décisions et notifications

Statuts généraux :

- reçue ;
- en analyse ;
- informations complémentaires demandées ;
- présélectionnée ;
- évaluation à effectuer ;
- évaluation en cours ;
- échange demandé ;
- retenue pour discussion ;
- non retenue ;
- à recontacter ;
- retirée ;
- archivée.

Un refus est communiqué clairement et peut inviter le candidat à repostuler après six mois ou plus tôt si son profil évolue sensiblement.

## 9. Conservation

Les candidatures sont conservées 24 mois par défaut, sous réserve des règles légales applicables et d’une demande de suppression.

Les consentements au traitement et au recontact sont séparés. Le recontact est
accepté explicitement au dépôt et peut être retiré séparément depuis l’espace
candidat.

## 10. Intégrations et stockage

La V1 utilise uniquement les intégrations suivantes :

- backend propriétaire NestJS ;
- PostgreSQL sur le VPS pour les candidatures structurées, les statuts, l’historique, les évaluations, les messages et les journaux d’audit ;
- Google Drive privé via API pour les CV, pièces jointes, livrables et exports ;
- service SMTP existant de MonarQue Group pour les e-mails transactionnels ;
- Telegram Bot API uniquement pour les notifications secondaires facultatives ;
- système d’IA d’assistance optionnel, derrière des fonctions contrôlées, sans clé exposée dans le client.

Les documents doivent être téléversés directement vers Google Drive. PostgreSQL conserve uniquement les métadonnées nécessaires, notamment l’identifiant du fichier Drive, son type, sa taille et son état. Le backend ne conserve pas de copie candidate sur le disque du VPS. Aucun accès direct au Drive n’est donné au candidat.

Firebase, Supabase et les autres plateformes BaaS ne sont pas utilisés dans la V1.

## 11. Contraintes

- français dans la V1 ;
- mobile-first ;
- aucun WhatsApp ;
- aucun projet interne détaillé sur le site public ;
- aucune décision définitive entièrement automatisée ;
- aucune exposition publique des dossiers ;
- aucune clé secrète dans le client ;
- aucun lien de fichier candidat public ;
- aucune donnée candidate personnelle dans les journaux techniques ;
- le compte Google dédié et les identifiants OAuth sont fournis par variables d’environnement ou gestionnaire de secrets, jamais par le dépôt.
