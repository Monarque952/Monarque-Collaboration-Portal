import {
  ApplicationKind,
  ApplicationStatus,
  CollaborationMode,
  ContributionDomain,
  ContributionTypeOption,
  DocumentSlotConfig,
  SpontaneousExpertise,
} from "@/types/portal";

export const BRAND_CONTACT = {
  email: "contact@monarquegrp.com",
  location: "Kolwezi & Lubumbashi · RDC",
  name: "MonarQue Group",
  tagline: "Des solutions numériques utiles, construites avec méthode.",
};

export const PRODUCTS_BUILT = [
  {
    name: "MonarQue Connect",
    scope: "Plateforme et API",
    description:
      "Plateforme et API de gestion d’activités conçues pour structurer les opérations et les échanges.",
  },
  {
    name: "ShuleOps O.R.I.E.N.T.",
    scope: "Domaine éducatif",
    description: "Solution de gestion dédiée au domaine éducatif.",
  },
];

export const STATUS_META: Record<
  ApplicationStatus,
  {
    label: string;
    shortLabel: string;
    description: string;
    tone: "neutral" | "ink" | "orange" | "yellow" | "green" | "red";
  }
> = {
  candidature_recue: {
    label: "Candidature reçue",
    shortLabel: "Reçue",
    description: "Votre dossier a été enregistré dans le portail.",
    tone: "ink",
  },
  en_analyse: {
    label: "En analyse",
    shortLabel: "En analyse",
    description: "Le dossier est en cours d’étude documentaire.",
    tone: "orange",
  },
  informations_complementaires_demandees: {
    label: "Informations complémentaires demandées",
    shortLabel: "Compléments demandés",
    description: "Des précisions ou éléments supplémentaires ont été demandés.",
    tone: "yellow",
  },
  preselectionnee: {
    label: "Présélectionnée",
    shortLabel: "Présélectionnée",
    description:
      "Votre candidature franchit l’étape de présélection documentaire.",
    tone: "green",
  },
  evaluation_a_realiser: {
    label: "Évaluation à réaliser",
    shortLabel: "Évaluation à réaliser",
    description:
      "Une évaluation adaptée au domaine et au niveau déclaré est prévue.",
    tone: "yellow",
  },
  evaluation_en_cours: {
    label: "Évaluation en cours",
    shortLabel: "Évaluation en cours",
    description: "L’évaluation transmise ou planifiée est en cours d’examen.",
    tone: "orange",
  },
  echange_demande: {
    label: "Échange demandé",
    shortLabel: "Échange demandé",
    description:
      "Un échange initial ou professionnel est souhaité pour approfondir votre dossier.",
    tone: "orange",
  },
  retenue_pour_discussion: {
    label: "Retenue pour discussion",
    shortLabel: "Retenue pour discussion",
    description:
      "Votre profil est retenu pour clarifier ensemble le rôle, les responsabilités et les conditions éventuelles.",
    tone: "green",
  },
  non_retenue: {
    label: "Non retenue",
    shortLabel: "Non retenue",
    description:
      "Il n’est pas donné suite à cette candidature dans le contexte actuel.",
    tone: "red",
  },
  a_recontacter: {
    label: "À recontacter",
    shortLabel: "À recontacter",
    description:
      "Votre profil est conservé afin de pouvoir vous recontacter ultérieurement si un besoin correspond.",
    tone: "neutral",
  },
  retiree: {
    label: "Retirée",
    shortLabel: "Retirée",
    description: "La candidature a été retirée à votre demande.",
    tone: "neutral",
  },
  archivee: {
    label: "Archivée",
    shortLabel: "Archivée",
    description:
      "Le dossier est classé et archivé conformément à la politique de conservation.",
    tone: "neutral",
  },
};

export const COLLABORATION_JOURNEY_STEPS = [
  {
    index: "01",
    title: "Dépôt de la candidature",
    description:
      "Transmission de votre dossier sans création de compte, avec référence de suivi.",
  },
  {
    index: "02",
    title: "Présélection documentaire",
    description:
      "Lecture des informations, du domaine visé et des pièces fournies.",
  },
  {
    index: "03",
    title: "Échange initial en ligne",
    description:
      "Premier entretien pour situer votre parcours, votre contexte et vos attentes.",
  },
  {
    index: "04",
    title: "Évaluation adaptée au domaine et au niveau déclaré",
    description:
      "Mise en situation ou étude ciblée proportionnée au rôle envisagé.",
  },
  {
    index: "05",
    title: "Défense ou échange technique/professionnel",
    description:
      "Discussion approfondie autour de votre démarche, de vos choix et de votre méthode.",
  },
  {
    index: "06",
    title: "Rencontre éventuelle à Kolwezi, Lubumbashi ou à distance",
    description:
      "Selon votre localisation, le domaine et la nature de la contribution.",
  },
  {
    index: "07",
    title:
      "Proposition de collaboration après clarification du rôle, des responsabilités et des conditions",
    description:
      "Aucune contribution substantielle n’est engagée sans cadre explicitement convenu.",
  },
];

export const CONTRIBUTION_DOMAINS: ContributionDomain[] = [
  {
    id: "developpement_logiciel",
    index: "01",
    title: "Développement frontend, backend et mobile",
    description:
      "Conception, implémentation et maintenance d’interfaces web, d’API et d’applications mobiles.",
    recommendedDocs: ["cv", "portfolio"],
    imageUrl: "/images/mq_ref_cap_tech_1798221496302.jpg",
    imageAlt:
      "Mains d’un développeur travaillant sur un ordinateur portable dans un studio sobre aux tons vert forêt",
  },
  {
    id: "ventes_marketing_operations",
    index: "02",
    title: "Ventes, marketing, communication, partenariats et opérations",
    description:
      "Développement de l’adoption, relations partenaires, communication factuelle et coordination opérationnelle.",
    recommendedDocs: ["cv", "experience_commerciale", "references"],
    imageUrl: "/images/monarque-commercial-development-editorial.png",
    imageAlt:
      "Équipe africaine discutant d’un partenariat commercial autour d’une tablette dans un espace de travail à Kolwezi ou Lubumbashi",
  },
  {
    id: "produit_analyse_metier",
    index: "03",
    title: "Produit et analyse métier",
    description:
      "Compréhension des besoins terrain, structuration des fonctionnalités, priorisation et suivi produit.",
    recommendedDocs: ["cv", "references"],
  },
  {
    id: "architecture_devops_securite",
    index: "04",
    title: "Architecture, DevOps et sécurité",
    description:
      "Fiabilité des systèmes, déploiement continu, observabilité et bonnes pratiques de sécurité.",
    recommendedDocs: ["cv", "certificats"],
  },
  {
    id: "design_ui_ux",
    index: "05",
    title: "Design UI/UX et expérience utilisateur",
    description:
      "Recherche utilisateur, parcours, maquettes, systèmes de design et cohérence visuelle des interfaces.",
    recommendedDocs: ["cv", "portfolio"],
    imageUrl: "/images/mq_ref_cap_creative_1798221496233.jpg",
    imageAlt:
      "Mains disposant des échantillons de papier et un carnet d’esquisses sur un bureau clair",
  },
  {
    id: "qa_qualite",
    index: "06",
    title: "QA et qualité",
    description:
      "Scénarios de test, vérification fonctionnelle, détection des régressions et amélioration continue.",
    recommendedDocs: ["cv", "certificats"],
  },
  {
    id: "support_deploiement",
    index: "07",
    title: "Support, déploiement et accompagnement",
    description:
      "Mise en service sur le terrain, assistance aux utilisateurs et remontée structurée des retours.",
    recommendedDocs: ["cv", "support_deploiement", "references"],
  },
  {
    id: "documentation_formation",
    index: "08",
    title: "Documentation et formation",
    description:
      "Rédaction de guides clairs, documentation technique ou utilisateur et accompagnement à la prise en main.",
    recommendedDocs: ["cv", "portfolio"],
  },
];

export const APPLICATION_KINDS: {
  id: ApplicationKind;
  label: string;
  hint: string;
}[] = [
  {
    id: "ciblee",
    label: "Candidature ciblée",
    hint: "Votre proposition répond à un domaine précis de contribution.",
  },
  {
    id: "spontanee",
    label: "Candidature spontanée",
    hint: "Vous proposez une contribution complémentaire hors besoin annoncé.",
  },
];

export const SPONTANEOUS_EXPERTISES: SpontaneousExpertise[] = [
  ...CONTRIBUTION_DOMAINS.map((domain) => ({
    id: domain.id,
    label: domain.title,
    description: domain.description,
    recommendedDocs: domain.recommendedDocs,
  })),
  {
    id: "ressources_humaines",
    label: "Ressources humaines et développement organisationnel",
    description:
      "Recrutement, structuration RH, développement des talents, formation interne et accompagnement organisationnel.",
    recommendedDocs: ["cv", "references", "certificats"],
  },
  {
    id: "finance_administration",
    label: "Finance et administration",
    description:
      "Organisation administrative, suivi financier, contrôle, procédures et structuration des fonctions support.",
    recommendedDocs: ["cv", "references", "certificats"],
  },
  {
    id: "juridique_conformite",
    label: "Juridique et conformité",
    description:
      "Contrats, conformité, protection des données, propriété intellectuelle et sécurisation des collaborations.",
    recommendedDocs: ["cv", "references", "certificats"],
  },
  {
    id: "autre_transversal",
    label: "Autre expertise ou contribution transversale",
    description:
      "Une compétence utile à MonarQue Group qui ne correspond pas aux familles précédentes.",
    recommendedDocs: ["cv", "references", "autre"],
  },
];

export const COLLABORATION_MODES: {
  id: CollaborationMode;
  label: string;
  hint: string;
}[] = [
  {
    id: "kolwezi",
    label: "Kolwezi",
    hint: "Ancrage prioritaire.",
  },
  {
    id: "lubumbashi",
    label: "Lubumbashi",
    hint: "Ancrage prioritaire.",
  },
  {
    id: "hybride",
    label: "Hybride",
    hint: "Selon le domaine et le contexte.",
  },
  {
    id: "a_distance",
    label: "À distance",
    hint: "Selon le profil, le rôle et le contexte.",
  },
];

export const CONTRIBUTION_TYPES: {
  id: ContributionTypeOption;
  label: string;
}[] = [
  { id: "conception_produit", label: "Conseil et expertise" },
  { id: "realisation_technique", label: "Mise en œuvre opérationnelle" },
  { id: "design_experience", label: "Conception et structuration" },
  {
    id: "qualite_documentation",
    label: "Audit, qualité, documentation ou formation",
  },
  {
    id: "deploiement_support",
    label: "Support, accompagnement ou déploiement",
  },
  {
    id: "croissance_partenariats",
    label: "Croissance, communication, partenariats ou opérations",
  },
  { id: "autre_contribution", label: "Autre forme de contribution" },
];

export const AVAILABILITY_OPTIONS = [
  "Disponible dès que le cadre est clarifié",
  "Disponible prochainement",
  "Disponibilité partielle ou ponctuelle",
  "Disponibilité à convenir selon le contexte",
];

export const DECLARED_LEVEL_OPTIONS = [
  "Débutant ou en apprentissage",
  "Autonome sur des missions ciblées",
  "Confirmé avec expérience de responsabilité",
  "Expert ou référent dans son domaine",
  "À préciser selon le rôle",
];

export const PREFERRED_COMMUNICATION_OPTIONS = [
  { value: "EMAIL", label: "E-mail" },
  { value: "TELEGRAM", label: "Telegram" },
  { value: "PHONE", label: "Téléphone" },
] as const;

export const DOCUMENT_SLOTS: DocumentSlotConfig[] = [
  {
    category: "photo",
    title: "Photo ou portrait professionnel",
    baseRequired: false,
    description:
      "Photo facultative permettant de mieux identifier votre dossier lors des échanges.",
    acceptedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
    acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    maxSizeMb: 5,
    maxFiles: 1,
  },
  {
    category: "cv",
    title: "CV ou présentation du parcours",
    baseRequired: true,
    description:
      "Présentation synthétique de votre parcours, de vos compétences ou de votre structure.",
    acceptedExtensions: [".pdf", ".doc", ".docx"],
    acceptedMimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    maxSizeMb: 8,
    maxFiles: 1,
  },
  {
    category: "portfolio",
    title: "Portfolio ou échantillons de travaux",
    baseRequired: false,
    recommendedForDomains: [
      "design_ui_ux",
      "developpement_logiciel",
      "documentation_formation",
    ],
    description:
      "Sélection de réalisations, maquettes, guides ou extraits de projets pertinents.",
    acceptedExtensions: [".pdf", ".jpg", ".jpeg", ".png"],
    acceptedMimeTypes: ["application/pdf", "image/jpeg", "image/png"],
    maxSizeMb: 10,
    maxFiles: 3,
  },
  {
    category: "project",
    title: "Projet ou réalisation pertinente",
    baseRequired: false,
    recommendedForDomains: [
      "produit_analyse_metier",
      "developpement_logiciel",
      "qa_qualite",
      "support_deploiement",
    ],
    description:
      "Exemple de projet, étude, procédure ou réalisation permettant de comprendre votre contribution.",
    acceptedExtensions: [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"],
    acceptedMimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
    ],
    maxSizeMb: 10,
    maxFiles: 3,
  },
  {
    category: "certificats",
    title: "Certificats ou attestations",
    baseRequired: false,
    recommendedForDomains: ["architecture_devops_securite", "qa_qualite"],
    description:
      "Certifications techniques, formations ou attestations utiles à l’examen du domaine choisi.",
    acceptedExtensions: [".pdf", ".jpg", ".jpeg", ".png"],
    acceptedMimeTypes: ["application/pdf", "image/jpeg", "image/png"],
    maxSizeMb: 8,
    maxFiles: 3,
  },
  {
    category: "references",
    title: "Références professionnelles",
    baseRequired: false,
    recommendedForDomains: [
      "produit_analyse_metier",
      "support_deploiement",
      "ventes_marketing_operations",
    ],
    description:
      "Lettres, recommandations ou synthèses de collaborations passées.",
    acceptedExtensions: [".pdf", ".doc", ".docx"],
    acceptedMimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    maxSizeMb: 8,
    maxFiles: 3,
  },
  {
    category: "experience_commerciale",
    title: "Expérience commerciale, marketing ou partenariats",
    baseRequired: false,
    recommendedForDomains: ["ventes_marketing_operations"],
    description:
      "Présentation de campagnes, actions commerciales, opérations ou partenariats menés.",
    acceptedExtensions: [".pdf", ".doc", ".docx"],
    acceptedMimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    maxSizeMb: 10,
    maxFiles: 3,
  },
  {
    category: "support_deploiement",
    title: "Éléments de support ou de déploiement",
    baseRequired: false,
    recommendedForDomains: ["support_deploiement"],
    description:
      "Exemples de procédures, bilans d’accompagnement ou contextes de mise en service.",
    acceptedExtensions: [".pdf", ".doc", ".docx"],
    acceptedMimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    maxSizeMb: 10,
    maxFiles: 3,
  },
  {
    category: "autre",
    title: "Autres éléments pertinents",
    baseRequired: false,
    description:
      "Tout document complémentaire utile à la compréhension de votre candidature.",
    acceptedExtensions: [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"],
    acceptedMimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
    ],
    maxSizeMb: 10,
    maxFiles: 3,
  },
];

export const PRIVACY_COMMITMENTS = [
  {
    title: "Finalité claire",
    detail:
      "Les coordonnées et documents transmis servent à l’étude de la candidature et sont traités selon la politique de confidentialité.",
  },
  {
    title: "Accès réservé",
    detail:
      "L’accès aux informations et pièces déposées est réservé aux membres habilités chargés de l’étude du dossier.",
  },
  {
    title: "Suivi public anonymisé",
    detail:
      "Une référence permet de consulter l’avancement de la candidature sans exposer le nom, l’adresse e-mail ni le contenu des fichiers.",
  },
  {
    title: "Sans compte, brouillon par cookie sécurisé",
    detail:
      "Aucun compte n’est demandé. En environnement connecté à l’API, le brouillon est rattaché à un cookie sécurisé côté serveur.",
  },
  {
    title: "Choix obligatoires et distincts",
    detail:
      "Avant l’envoi, chaque candidat confirme séparément l’exactitude de ses informations, le traitement de son dossier, sa compréhension du modèle de collaboration, les conditions publiées et les règles d’utilisation de l’IA.",
  },
  {
    title: "Recontact explicite",
    detail:
      "La conservation du dossier pour un éventuel recontact fait l’objet d’une acceptation séparée. Cette autorisation peut être retirée depuis l’espace candidat.",
  },
  {
    title: "Conservation encadrée",
    detail:
      "La conservation par défaut est de 24 mois, sous réserve des règles applicables et des demandes de retrait ou de suppression.",
  },
];

export const WIZARD_STEPS: {
  number: 1 | 2 | 3 | 4;
  label: string;
  shortLabel: string;
  subtitle: string;
}[] = [
  {
    number: 1,
    label: "Identité et contact",
    shortLabel: "Identité",
    subtitle: "Nature du profil et coordonnées pour la suite du parcours.",
  },
  {
    number: 2,
    label: "Domaines et modalités",
    shortLabel: "Domaines",
    subtitle:
      "Candidature ciblée ou spontanée, domaines principal et secondaire, ville ou mode et disponibilité.",
  },
  {
    number: 3,
    label: "Présentation et attentes",
    shortLabel: "Présentation",
    subtitle:
      "Décrivez votre parcours, vos liens de projets et ce que vous attendez de cette collaboration.",
  },
  {
    number: 4,
    label: "Pièces jointes",
    shortLabel: "Pièces",
    subtitle:
      "Ajoutez les éléments adaptés aux domaines sélectionnés. La durée dépend des informations et pièces de votre dossier.",
  },
];
