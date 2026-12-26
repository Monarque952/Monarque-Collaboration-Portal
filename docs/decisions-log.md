# Journal des décisions validées

Ce document centralise les décisions prises pour MonarQue Collaboration Portal. Il sert de référence lorsqu’un autre document ou une implémentation doit être vérifié.

## 1. Positionnement

- Le portail s’appelle **MonarQue Collaboration**.
- Il est porté publiquement par **MonarQue Group S.A.S.**
- Il ne s’agit pas d’un portail de recrutement salarié classique.
- Le portail ne promet ni salaire fixe ni revenu garanti au départ.
- Le langage public doit rester professionnel, transparent, ambitieux et respectueux des candidats.
- Les candidats doivent se sentir considérés, même lorsqu’ils ne sont pas retenus.

## 2. Objectif et périmètre

- Le portail sert à rechercher, recevoir, qualifier, évaluer et suivre des collaborateurs potentiels.
- Il couvre toute la chaîne de valeur : produit, analyse métier, développement, design, architecture, infrastructure, sécurité, qualité, documentation, formation, support, déploiement, vente, prospection, marketing, communication, partenariats, opérations et gestion de projet.
- Il accepte les candidatures ciblées, les candidatures spontanées et les recommandations.
- Il ne présente pas publiquement les détails des projets internes.
- MonarQue Connect et ShuleOps O.R.I.E.N.T. sont les projets prioritaires internes, mais leurs détails sont réservés aux personnes contactées ou présélectionnées selon leur profil.

## 3. Zones géographiques

- Kolwezi et Lubumbashi sont prioritaires au même niveau.
- Kolwezi reste la ville d’ancrage et le siège social de MonarQue Group.
- Le portail doit rester ouvert à d’autres localisations lorsque le profil et le mode de collaboration le justifient.

## 4. Communication

- L’e-mail est le canal officiel et prioritaire.
- Telegram est le canal secondaire facultatif.
- Le téléphone est le dernier canal.
- WhatsApp est exclu.
- Les communications importantes et les décisions doivent être traçables dans le système.

## 5. Parcours candidat

- Le formulaire est en français pour la V1.
- Le formulaire comporte un socle commun et des sections dynamiques selon le domaine, le niveau et les déclarations du candidat.
- Le candidat ne crée pas de mot de passe.
- Après dépôt, il reçoit une confirmation, une référence et un accès sécurisé à usage unique par e-mail.
- Un code envoyé par e-mail peut compléter le lien d’accès.
- L’espace candidat expose uniquement les informations utiles au candidat : statut général, prochaines étapes, invitations, évaluations accessibles, rendez-vous et messages officiels.
- Les notes internes et scores détaillés ne sont jamais exposés.
- Le candidat peut demander une correction, un retrait ou une suppression selon les règles publiées.
- Un candidat non retenu est informé clairement et peut être invité à repostuler après environ six mois ou plus tôt si son profil évolue.

## 6. Évaluation

- L’évaluation est proportionnée au profil, au niveau attendu et à l’impact du rôle.
- Elle combine déclarations, preuves, exercices, échanges et observations.
- Un socle commun est conservé pour comparer les candidats d’un même parcours.
- Des questions ou exercices personnalisés peuvent confronter les affirmations et les réalisations déclarées.
- Une partie de l’évaluation se fait sans IA.
- Une partie peut autoriser l’IA si son usage est déclaré et documenté.
- Une défense orale ou écrite et une modification imprévue peuvent être utilisées lorsque cela est pertinent.
- Les exercices ne doivent pas devenir du travail de production gratuit.
- L’IA peut assister les analyses internes, mais ne décide jamais seule et ne remplace pas le jugement humain.

## 7. Gouvernance interne

- L’accès interne est privé.
- Ameno Kizele est le décideur final au lancement.
- Ameno Kizele est la seule personne qui modifie les statuts définitifs au lancement.
- Son épouse peut participer à la revue et ajouter des observations selon les permissions définies.
- Les décisions, raisons, observations et changements importants sont historisés.
- Le système doit prévoir une évolution vers plusieurs rôles et permissions sans exposer les dossiers à des personnes non autorisées.
- Le système doit conserver l’historique d’un même candidat et détecter les doublons ou candidatures liées.

## 8. Conservation et confidentialité

- La conservation par défaut est de 24 mois, sous réserve des règles applicables et des demandes de suppression.
- Le consentement au traitement et le consentement au recontact sont séparés.
- La soumission exige l’acceptation distincte de toutes les notices et
  confirmations affichées dans l’étape finale. Le recontact est obligatoire à
  la soumission, mais son autorisation peut ensuite être retirée séparément.
- Les données collectées sont limitées à ce qui est utile à l’objectif.
- Les informations médicales, financières détaillées, familiales et les documents d’identité non nécessaires sont évités en V1.
- Les CV, pièces jointes et fichiers candidats ne sont pas stockés sur le disque applicatif du VPS ; PostgreSQL sur le VPS conserve les données structurées nécessaires, protégées et sauvegardées.
- Les journaux techniques ne contiennent pas de données personnelles candidates.
- Les liens de fichiers ne sont jamais publics.

## 9. Stockage et architecture V1

- Le système métier est construit par MonarQue Group.
- Le frontend utilise Next.js et TypeScript.
- L’API utilise NestJS et TypeScript.
- Tailwind CSS est utilisé pour l’interface.
- La validation est appliquée côté client et côté serveur avec une approche de schémas partagés.
- PostgreSQL sur le VPS stocke les données structurées de la V1.
- Google Drive privé stocke les CV, pièces jointes, réponses, évaluations, messages exportables et archives.
- Le backend utilise les API Google Drive et Google Sheets avec OAuth et des scopes minimaux.
- Les fichiers sont téléversés directement vers Drive, avec contrôle du type, de la taille et de l’état d’upload.
- Le dossier et le classeur Google restent privés.
- Le compte Google dédié est fourni par secret d’environnement et n’est jamais codé en dur.
- Le VPS héberge le code, les conteneurs, les secrets techniques, les fichiers statiques nécessaires et les journaux techniques sans données personnelles.
- Docker Compose, Caddy et HTTPS sont retenus pour le déploiement initial.
- SMTP existant est privilégié pour les e-mails.
- Telegram Bot API est facultatif.
- L’interface de stockage doit être isolée afin de permettre l’évolution de PostgreSQL et de Google Drive indépendamment.

## 10. Solutions explicitement écartées

- Firebase n’est pas retenu pour la V1.
- Supabase Cloud n’est pas retenu pour la V1.
- Supabase self-hosted n’est pas retenu pour la V1.
- Appwrite self-hosted n’est pas retenu pour la V1.
- Le stockage de fichiers candidats directement sur le disque du VPS n’est pas retenu ; PostgreSQL sur le VPS est retenu pour les données structurées.
- Un accès direct des candidats à Google Drive ou Google Sheets n’est pas retenu.
- Une décision de sélection entièrement automatisée n’est pas retenue.
- WhatsApp n’est pas retenu comme canal de communication.

## 11. Conditions avant ouverture publique

Avant d’accepter de vraies candidatures, il faut vérifier :

- OAuth Google et scopes minimaux ;
- protection des secrets ;
- absence de partage public Drive/Sheets ;
- sécurité du VPS et HTTPS ;
- e-mails de bout en bout ;
- liens et codes à usage unique ;
- permissions internes ;
- détection des doublons ;
- suppression et archivage ;
- reprise après erreur Google ;
- sauvegarde et restauration contrôlées ;
- absence de fichiers candidats sur le disque applicatif du VPS ;
- sauvegarde et restauration PostgreSQL ;
- tests mobiles ;
- textes légaux et consentements ;
- parcours complet avec données fictives.
