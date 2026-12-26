export type PortalView =
  "home" | "apply" | "confirmation" | "tracking" | "journey" | "privacy";

export type ApplicationStep = 1 | 2 | 3 | 4;

/**
 * Statuts métier officiels retournés par le portail de suivi MonarQue Group.
 */
export type ApplicationStatus =
  | "candidature_recue"
  | "en_analyse"
  | "informations_complementaires_demandees"
  | "preselectionnee"
  | "evaluation_a_realiser"
  | "evaluation_en_cours"
  | "echange_demande"
  | "retenue_pour_discussion"
  | "non_retenue"
  | "a_recontacter"
  | "retiree"
  | "archivee";

export type ContributionDomainId =
  | "produit_analyse_metier"
  | "design_ui_ux"
  | "developpement_logiciel"
  | "architecture_devops_securite"
  | "qa_qualite"
  | "documentation_formation"
  | "support_deploiement"
  | "ventes_marketing_operations";

export type ApplicationKind = "ciblee" | "spontanee";

export type SpontaneousExpertiseId =
  | ContributionDomainId
  | "ressources_humaines"
  | "finance_administration"
  | "juridique_conformite"
  | "autre_transversal";

export type CollaborationMode =
  "kolwezi" | "lubumbashi" | "hybride" | "a_distance";

export type ContributionTypeOption =
  | "conception_produit"
  | "realisation_technique"
  | "design_experience"
  | "qualite_documentation"
  | "deploiement_support"
  | "croissance_partenariats"
  | "autre_contribution";

export type DocumentCategory =
  | "photo"
  | "cv"
  | "portfolio"
  | "project"
  | "certificats"
  | "references"
  | "experience_commerciale"
  | "support_deploiement"
  | "autre";

export type ProfileType = "personne" | "collectif" | "organisation";

export type PreferredCommunication = "EMAIL" | "TELEGRAM" | "PHONE";

export interface IdentityFormData {
  profileType: ProfileType;
  fullName: string;
  email: string;
  phone: string;
  telegramHandle: string;
  ageDeclared: string;
  residenceCity: string;
  currentRole: string;
  preferredCommunication: PreferredCommunication | "";
  organization: string;
  representativeRole: string;
  websiteOrLinkedIn: string;
}

export interface CollaborationFormData {
  applicationKind: ApplicationKind;
  targetNeedId: ContributionDomainId | "";
  secondaryNeedId: ContributionDomainId | "";
  spontaneousExpertise: SpontaneousExpertiseId | "";
  expertiseDetails: string;
  collaborationMode: CollaborationMode | "";
  declaredLevel: string;
  availabilityWindow: string;
  availabilityDetails: string;
  contributionType: ContributionTypeOption | "";
  workLanguages: string;
}

export interface ProposalFormData {
  title: string;
  presentation: string;
  expectations: string;
  aiUseDeclaration: string;
  projectLinks: string;
  consentAccuracy: boolean;
  consentProcessing: boolean;
  consentContact: boolean;
  consentCollaboration: boolean;
  consentAiPolicy: boolean;
  acknowledgeNonSalary: boolean;
}

export interface UploadedDocument {
  id: string;
  category: DocumentCategory;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  status: "uploading" | "ready" | "error";
  progress: number;
  errorMessage?: string;
}

export interface ApplicationDraft {
  draftId: string | null;
  lastSavedAt: string | null;
  currentStep: ApplicationStep;
  identity: IdentityFormData;
  collaboration: CollaborationFormData;
  proposal: ProposalFormData;
  documents: UploadedDocument[];
}

export interface SubmissionResult {
  reference: string;
  submittedAt: string;
  email: string;
  applicationKindLabel: string;
  primaryDomainLabel: string;
  secondaryDomainLabel?: string;
  collaborationModeLabel: string;
  proposalTitle: string;
  documentCount: number;
}

export interface TrackingTimelineStep {
  id: string;
  status: ApplicationStatus;
  title: string;
  description: string;
  dateLabel: string | null;
  state: "completed" | "current" | "upcoming" | "action_required";
}

export interface TrackingRecord {
  reference: string;
  status: ApplicationStatus;
  applicationKindLabel: string;
  primaryDomainLabel: string;
  secondaryDomainLabel?: string;
  collaborationModeLabel: string;
  submittedAt: string;
  lastUpdatedAt: string;
  documentCount: number;
  summaryMessage: string;
  actionNotice?: {
    title: string;
    detail: string;
    ctaLabel: string;
  };
  timeline: TrackingTimelineStep[];
}

export interface ContributionDomain {
  id: ContributionDomainId;
  index: string;
  title: string;
  description: string;
  recommendedDocs: DocumentCategory[];
  imageUrl?: string;
  imageAlt?: string;
}

export interface SpontaneousExpertise {
  id: SpontaneousExpertiseId;
  label: string;
  description: string;
  recommendedDocs: DocumentCategory[];
}

export interface DocumentSlotConfig {
  category: DocumentCategory;
  title: string;
  baseRequired: boolean;
  recommendedForDomains?: ContributionDomainId[];
  description: string;
  acceptedExtensions: string[];
  acceptedMimeTypes: string[];
  maxSizeMb: number;
  maxFiles: number;
}

export interface ApiError {
  code:
    | "NETWORK_ERROR"
    | "NOT_FOUND"
    | "VALIDATION_ERROR"
    | "FILE_TOO_LARGE"
    | "UNSUPPORTED_FORMAT"
    | "SERVER_ERROR";
  message: string;
}
