# Checklists Codex — exécution, revue et fusion

Ce fichier est la checklist opérationnelle associée à `docs/codex-execution-master-plan.md`.

## 1. Checklist obligatoire avant de coder

- [ ] J’ai lu `docs/decisions-log.md`.
- [ ] J’ai lu le plan maître et les documents de la verticale concernée.
- [ ] J’ai inspecté le code réel, les routes, le schéma et les migrations.
- [ ] J’ai vérifié les workflows GitHub Actions existants.
- [ ] J’ai vérifié les tests existants et leurs limites.
- [ ] J’ai vérifié les intégrations PostgreSQL, Google Drive et SMTP.
- [ ] J’ai identifié les données ou candidatures existantes qui doivent rester compatibles.
- [ ] J’ai mis à jour l’audit si la réalité diffère de la documentation.
- [ ] J’ai listé les décisions ouvertes au lieu d’inventer une règle.
- [ ] Pour une interface : le périmètre Figma, les états et les écrans sont définis.

## 2. Checklist Figma avant frontend

- [ ] Le parcours est décrit par rôle : candidat ou opérateur.
- [ ] Les écrans desktop et mobile sont présents.
- [ ] Les états chargement, vide, erreur, expiration et succès sont présents.
- [ ] Les textes finaux et les actions sont validés.
- [ ] Les erreurs de validation sont prévues.
- [ ] Les permissions visibles sont cohérentes avec l’API.
- [ ] La version Figma est identifiable.
- [ ] La revue MonarQue Group est enregistrée.
- [ ] Le PR contient le lien ou l’identifiant de la version Figma.
- [ ] Le code frontend n’a pas commencé avant cette validation.

## 3. Checklist backend

- [ ] Le modèle de données est documenté.
- [ ] La migration est sûre et testée.
- [ ] Les contrôles d’autorisation sont côté serveur.
- [ ] Les transitions de statut sont validées côté serveur.
- [ ] Les opérations sensibles sont idempotentes.
- [ ] Les événements importants sont historisés.
- [ ] Les données internes ne sont jamais renvoyées aux candidats.
- [ ] Les fichiers passent par le stockage privé prévu.
- [ ] Les échecs externes sont récupérables.
- [ ] Les limites de taille, format, délai et tentative sont testées.
- [ ] Les erreurs ne contiennent ni secret ni donnée personnelle inutile.

## 4. Checklist tests théoriques

- [ ] La banque est versionnée.
- [ ] Chaque question possède un domaine, une compétence, un niveau et une difficulté.
- [ ] Les questions sont revues par un responsable.
- [ ] La sélection couvre les compétences configurées.
- [ ] La sélection est aléatoire sans sacrifier l’équilibre.
- [ ] La durée globale est contrôlée côté serveur.
- [ ] La durée de chaque question est contrôlée côté serveur.
- [ ] L’expiration passe automatiquement à la question suivante.
- [ ] Une réponse vide est traitée selon une règle publiée.
- [ ] La tentative est limitée et journalisée.
- [ ] Le candidat ne peut pas demander la correction dans le frontend.
- [ ] Les réponses et le corrigé ne sont pas exposés à l’avance.
- [ ] Le score utilisé est associé à la version de la banque.

## 5. Checklist exercices développeurs

- [ ] L’exercice est fictif et non réutilisable.
- [ ] Aucun nom, code, donnée ou règle interne n’est utilisé.
- [ ] Le dépôt d’exercice ne contient aucun secret.
- [ ] L’énoncé indique clairement la durée et la date limite.
- [ ] La politique IA est explicite pour chaque partie.
- [ ] La partie sans IA est courte, proportionnée et annoncée.
- [ ] Le dépôt GitHub/GitLab est dédié et traçable.
- [ ] Un ZIP n’est pas demandé comme voie normale.
- [ ] Aucun piège caché ni mécanisme de surveillance non annoncé n’est présent.
- [ ] Le formulaire recueille la déclaration IA.
- [ ] La défense et la modification imprévue sont prévues.
- [ ] La grille évalue la compréhension, le raisonnement et la correction des erreurs.
- [ ] Le résultat ne sera pas intégré à un produit de MonarQue Group.

## 6. Checklist informations supplémentaires

- [ ] La demande explique précisément pourquoi l’information est nécessaire.
- [ ] Chaque élément demandé possède un type et une contrainte.
- [ ] La date limite est visible.
- [ ] Le candidat peut répondre sans recréer une candidature.
- [ ] Le candidat peut ajouter ou remplacer uniquement les fichiers autorisés.
- [ ] Les modifications sont versionnées.
- [ ] Le candidat reçoit une confirmation de dépôt.
- [ ] Le dossier interne indique les éléments reçus et manquants.
- [ ] La demande peut être clôturée avec une justification.
- [ ] Une relance ne crée pas de doublon.

## 7. Checklist messages et e-mails

- [ ] Le message est enregistré avant ou avec la tentative d’envoi.
- [ ] Le candidat le voit dans son espace.
- [ ] L’e-mail reprend les informations nécessaires.
- [ ] L’e-mail contient un lien sécurisé vers l’espace candidat.
- [ ] L’état de livraison est enregistré.
- [ ] Une clé d’idempotence empêche les doublons.
- [ ] Une erreur SMTP n’efface pas le message.
- [ ] La relance est possible depuis l’espace interne.
- [ ] La notification correspond à une règle de statut activée.
- [ ] Aucun e-mail ne révèle les notes ou scores internes.

## 8. Checklist vidéo et fichiers

- [ ] La vidéo est demandée seulement à l’étape prévue.
- [ ] La durée, la taille et les formats sont publiés.
- [ ] Le consentement est séparé.
- [ ] Le fichier est envoyé dans le Drive privé.
- [ ] Le candidat n’obtient pas de lien Drive direct non contrôlé.
- [ ] L’équipe interne peut consulter le fichier selon ses permissions.
- [ ] L’échec d’upload est récupérable.
- [ ] La conservation et la suppression sont définies.
- [ ] La vidéo n’est jamais le seul critère de décision.

## 9. Checklist surveillance et respect du candidat

- [ ] Aucun écran n’est enregistré par défaut.
- [ ] Aucun microphone ou caméra n’est activé par défaut.
- [ ] Aucune frappe clavier n’est collectée.
- [ ] Aucune analyse biométrique ou émotionnelle n’est collectée.
- [ ] Toute collecte exceptionnelle est annoncée et consentie.
- [ ] Les événements techniques collectés sont minimaux.
- [ ] Les indicateurs d’intégrité sont présentés comme des signaux, jamais comme une preuve certaine.
- [ ] Le candidat peut comprendre les règles avant de commencer.

## 10. Checklist CI et PR

- [ ] Formatage réussi.
- [ ] Lint réussi.
- [ ] Typecheck réussi.
- [ ] Tests unitaires réussis.
- [ ] Tests d’intégration PostgreSQL réussis.
- [ ] Tests d’autorisation négatifs réussis.
- [ ] Tests de migration réussis.
- [ ] Tests notifications/idempotence réussis.
- [ ] Build frontend et API réussi.
- [ ] Smoke tests HTTP réussis.
- [ ] Scan secrets réussi.
- [ ] Audit dépendances examiné.
- [ ] Aucun secret ou fichier candidat n’est inclus.
- [ ] Documentation et ADR mises à jour.
- [ ] La PR décrit les changements, les limites et les preuves.
- [ ] La PR ne mélange pas plusieurs verticales non liées.
- [ ] La branche est supprimée après fusion.

## 11. Format minimal d’une PR Codex

### Objectif

Une phrase expliquant le résultat utilisateur.

### Périmètre

- inclus ;
- explicitement exclu.

### Analyse préalable

- état constaté ;
- documents consultés ;
- décisions prises ;
- décisions laissées ouvertes.

### Implémentation

- migrations ;
- API ;
- frontend ;
- intégrations ;
- CI.

### Vérifications

- commandes lancées ;
- résultat ;
- environnement utilisé ;
- limites éventuelles.

### Sécurité et confidentialité

- permissions ;
- données candidates ;
- fichiers ;
- logs ;
- secrets.

### Preuve Figma

- fichier ;
- version ;
- écrans ;
- validation.

### Suite

- prochaine phase ;
- dette restante ;
- rollback éventuel.

## 12. Condition d’arrêt

Codex doit s’arrêter et documenter un blocage si :

- une migration risque de casser les candidatures existantes ;
- une règle métier n’est pas décidée ;
- une permission n’est pas définie ;
- Figma n’est pas validé pour une interface ;
- un secret est nécessaire mais absent de l’environnement ;
- une dépendance externe ne peut pas être testée de façon sûre ;
- une fonctionnalité imposerait une collecte de données non prévue ;
- les tests sont insuffisants pour démontrer la non-régression.

Le blocage doit être inscrit dans `docs/decisions-open.md` ou dans une issue liée, avec le contexte, les options et la décision attendue.
