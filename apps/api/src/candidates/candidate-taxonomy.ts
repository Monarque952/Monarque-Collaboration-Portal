export const TARGETED_NEED_IDS = new Set([
  "developpement_logiciel",
  "ventes_marketing_operations",
  "produit_analyse_metier",
  "architecture_devops_securite",
  "design_ui_ux",
  "qa_qualite",
  "support_deploiement",
  "documentation_formation",
]);

export const SPONTANEOUS_EXPERTISE_IDS = new Set([
  ...TARGETED_NEED_IDS,
  "ressources_humaines",
  "finance_administration",
  "juridique_conformite",
  "autre_transversal",
]);

export const TAXONOMY_LABELS: Record<string, string> = {
  developpement_logiciel: "Développement frontend, backend et mobile",
  design_ui_ux: "Design UI/UX",
  produit_analyse_metier: "Produit et analyse métier",
  architecture_devops_securite: "Architecture, DevOps et sécurité",
  qa_qualite: "QA et qualité",
  documentation_formation: "Documentation et formation",
  support_deploiement: "Support, déploiement et accompagnement",
  ventes_marketing_operations:
    "Ventes, marketing, communication, partenariats et opérations",
  ressources_humaines: "Ressources humaines",
  finance_administration: "Finance et administration",
  juridique_conformite: "Juridique et conformité",
  autre_transversal: "Autre expertise ou contribution transversale",
};

export function getTaxonomyLabel(value?: string): string | undefined {
  const normalized = normalizeOptionalTaxonomyValue(value);
  return normalized
    ? (TAXONOMY_LABELS[normalized] ?? value?.trim())
    : undefined;
}

/** Labels accepted by older clients before taxonomy identifiers were explicit. */
export const LEGACY_ORIENTATION_ALIASES = new Map<string, string>([
  ["développement logiciel", "developpement_logiciel"],
  ["développement frontend, backend et mobile", "developpement_logiciel"],
  ["ventes & opérations", "ventes_marketing_operations"],
  [
    "ventes, marketing, communication, partenariats et opérations",
    "ventes_marketing_operations",
  ],
  ["produit", "produit_analyse_metier"],
  ["produit et analyse métier", "produit_analyse_metier"],
  ["architecture, devops et sécurité", "architecture_devops_securite"],
  ["design ui/ux", "design_ui_ux"],
  ["design ui/ux et expérience utilisateur", "design_ui_ux"],
  ["qualité et tests", "qa_qualite"],
  ["qa et qualité", "qa_qualite"],
  ["documentation et formation", "documentation_formation"],
  ["support, déploiement et accompagnement", "support_deploiement"],
  ["ressources humaines", "ressources_humaines"],
  [
    "ressources humaines et développement organisationnel",
    "ressources_humaines",
  ],
  ["finance et administration", "finance_administration"],
  ["juridique et conformité", "juridique_conformite"],
  ["autre expertise ou contribution transversale", "autre_transversal"],
]);

export function normalizeOptionalTaxonomyValue(
  value?: string,
): string | undefined {
  const normalized = value?.trim().toLowerCase();
  return normalized || undefined;
}

export function normalizeLegacyOrientation(value?: string): string | undefined {
  const normalized = normalizeOptionalTaxonomyValue(value);
  return normalized
    ? (LEGACY_ORIENTATION_ALIASES.get(normalized) ?? normalized)
    : undefined;
}
