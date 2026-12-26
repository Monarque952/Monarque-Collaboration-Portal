import type { Metadata } from "next";
import { PortalInformationPage } from "@/components/portal/PortalInformationPage";

export const metadata: Metadata = {
  title: "Confidentialité et suivi",
  description:
    "Comprendre l’utilisation des données, la protection des pièces et le suivi des candidatures.",
  alternates: { canonical: "/confidentialite" },
};

export default function PrivacyPage() {
  return <PortalInformationPage kind="privacy" />;
}
