import type { Metadata } from "next";
import { PublicPolicyPage } from "@/components/portal/PublicPolicyPage";

export const metadata: Metadata = {
  title: "Utilisation de l’IA",
  description:
    "Les principes de transparence et de responsabilité pour l’utilisation de l’intelligence artificielle.",
  alternates: { canonical: "/utilisation-ia" },
};

export default function AiUsePage() {
  return <PublicPolicyPage kind="ai" />;
}
