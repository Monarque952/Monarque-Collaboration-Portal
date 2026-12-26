import {
  COLLABORATION_MODES,
  CONTRIBUTION_DOMAINS,
  DOCUMENT_SLOTS,
  SPONTANEOUS_EXPERTISES,
  STATUS_META,
} from "@/data/portal-content";
import type {
  ApplicationStatus,
  CollaborationMode,
  DocumentCategory,
  ProfileType,
} from "@/types/portal";
import type {
  InternalApplicationFilters,
  InternalApplicationSummary,
} from "@/types/internal";

export function sanitizeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

export function isValidEmailFormat(email: string): boolean {
  const trimmed = email.trim();
  return (
    Boolean(trimmed) &&
    trimmed.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)
  );
}

export function isValidReferenceFormat(reference: string): boolean {
  return /^[A-Z0-9][A-Z0-9-]{4,30}$/.test(reference.trim().toUpperCase());
}

export function normalizeReference(reference: string): string {
  return reference.trim().toUpperCase();
}

export function maskEmailAddress(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 1) return trimmed;
  const local = trimmed.slice(0, atIndex);
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}${"•".repeat(Math.max(2, Math.min(5, local.length - prefix.length)))}${trimmed.slice(atIndex)}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 o";
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MQ";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

export function getDomainLabel(domainId?: string): string {
  return (
    CONTRIBUTION_DOMAINS.find((domain) => domain.id === domainId)?.title ??
    SPONTANEOUS_EXPERTISES.find((item) => item.id === domainId)?.label ??
    "Domaine non précisé"
  );
}

export function getDomainShortLabel(domainId?: string): string {
  const labels: Record<string, string> = {
    developpement_logiciel: "Développement logiciel",
    design_ui_ux: "Design UI/UX",
    produit_analyse_metier: "Produit & analyse",
    architecture_devops_securite: "Architecture & sécurité",
    qa_qualite: "QA & qualité",
    documentation_formation: "Documentation & formation",
    support_deploiement: "Support & déploiement",
    ventes_marketing_operations: "Ventes & opérations",
  };
  const spontaneousLabels: Record<string, string> = {
    ressources_humaines: "Ressources humaines",
    finance_administration: "Finance & administration",
    juridique_conformite: "Juridique & conformité",
    autre_transversal: "Expertise transversale",
  };
  return (
    labels[domainId ?? ""] ?? spontaneousLabels[domainId ?? ""] ?? "Non précisé"
  );
}

export function getModeLabel(mode: CollaborationMode): string {
  return (
    COLLABORATION_MODES.find((item) => item.id === mode)?.label ?? "À préciser"
  );
}

export function getProfileTypeLabel(profileType: ProfileType): string {
  if (profileType === "collectif") return "Collectif";
  if (profileType === "organisation") return "Organisation";
  return "Personne";
}

export function getStatusLabel(status: ApplicationStatus): string {
  return STATUS_META[status]?.label ?? status;
}

export function getStatusShortLabel(status: ApplicationStatus): string {
  return STATUS_META[status]?.shortLabel ?? status;
}

export function getDocumentCategoryLabel(category: DocumentCategory): string {
  return (
    DOCUMENT_SLOTS.find((slot) => slot.category === category)?.title ??
    "Document"
  );
}

export const ALL_OFFICIAL_STATUSES: ApplicationStatus[] = [
  "candidature_recue",
  "en_analyse",
  "informations_complementaires_demandees",
  "preselectionnee",
  "evaluation_a_realiser",
  "evaluation_en_cours",
  "echange_demande",
  "retenue_pour_discussion",
  "non_retenue",
  "a_recontacter",
  "retiree",
  "archivee",
];

export function filterAndSortInternalApplications(
  items: InternalApplicationSummary[],
  filters: InternalApplicationFilters,
): InternalApplicationSummary[] {
  const query = filters.search.trim().toLowerCase();
  return [...items]
    .filter((item) => {
      if (
        filters.domain &&
        item.primaryDomain !== filters.domain &&
        item.secondaryDomain !== filters.domain &&
        item.expertiseFamily !== filters.domain
      )
        return false;
      if (filters.status && item.status !== filters.status) return false;
      if (filters.mode && item.collaborationMode !== filters.mode) return false;
      if (!query) return true;
      return [
        item.reference,
        item.fullName,
        item.email,
        getDomainLabel(item.expertiseFamily),
        getDomainLabel(item.primaryDomain),
        getDomainShortLabel(item.primaryDomain),
        getStatusLabel(item.status),
        getModeLabel(item.collaborationMode),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    })
    .sort((a, b) => {
      if (filters.sortBy === "name")
        return a.fullName.localeCompare(b.fullName, "fr");
      if (filters.sortBy === "oldest")
        return a.lastUpdatedSortKey - b.lastUpdatedSortKey;
      return b.lastUpdatedSortKey - a.lastUpdatedSortKey;
    });
}

export function formatShortFrenchDateNow(): string {
  return new Date().toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatFrenchDateTimeNow(): string {
  const now = new Date();
  return `${now.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })} · ${now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
}
