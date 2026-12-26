# Gouvernance des consentements et confirmations

## Principe

La soumission d’une candidature exige que toutes les confirmations affichées
dans l’étape finale soient cochées séparément. Une seule case ne doit jamais
regrouper plusieurs finalités.

Le frontend prépare la sélection, mais l’API reste l’autorité : elle exige la
liste complète des identifiants et versions attendus, refuse les doublons et
refuse les versions inconnues.

## Registre V1

| Identifiant         | Version | Nature                                        | Obligatoire à la soumission |
| ------------------- | ------- | --------------------------------------------- | --------------------------- |
| PROCESSING          | v2      | traitement de la candidature et des pièces    | oui                         |
| CONTACT             | v2      | conservation pour un recontact ultérieur      | oui                         |
| ACCURACY            | v1      | confirmation de l’exactitude des informations | oui                         |
| NON_SALARY          | v1      | compréhension du modèle de collaboration      | oui                         |
| COLLABORATION_TERMS | v1      | acceptation des conditions publiées           | oui                         |
| AI_POLICY           | v1      | acceptation des règles d’utilisation de l’IA  | oui                         |

ACCURACY, NON_SALARY, COLLABORATION_TERMS et AI_POLICY sont des confirmations
ou acceptations de cadre. Elles sont conservées dans le même registre technique
pour prouver le parcours complet, mais ne doivent pas être présentées comme une
autorisation générale de traitement.

## Preuve enregistrée

Chaque ligne conserve :

- le candidat ;
- l’identifiant normalisé ;
- la version publiée attendue par l’API ;
- la source PUBLIC_APPLICATION ;
- la date d’acceptation générée par le serveur ;
- la date de révocation lorsqu’elle existe.

Les versions sont contrôlées côté serveur. Un client modifié ne peut pas
déclarer une notice inventée ou remplacer la version publiée.

## Retrait

Le retrait global de la candidature ou la demande de suppression restent
disponibles dans l’espace candidat. L’autorisation CONTACT peut également être
retirée seule depuis cet espace ; cette action est journalisée et ne supprime
pas automatiquement la candidature en cours.

Les brouillons peuvent contenir les choix temporaires de l’interface, mais ils
ne constituent jamais une acceptation. Seule la création finale de la
candidature génère le registre d’acceptations.
