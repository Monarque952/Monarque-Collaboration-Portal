import type { Metadata } from "next";
import { PublicPolicyPage } from "@/components/portal/PublicPolicyPage";

export const metadata: Metadata = {
  title: "Règles du portail",
  description:
    "Les règles publiques pour déposer une candidature utile et fiable.",
  alternates: { canonical: "/regles-portail" },
};

export default function PortalRulesPage() {
  return <PublicPolicyPage kind="rules" />;
}
