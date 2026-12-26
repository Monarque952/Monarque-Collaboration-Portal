import type { Metadata } from "next";
import { PublicPolicyPage } from "@/components/portal/PublicPolicyPage";

export const metadata: Metadata = {
  title: "Politique des cookies",
  description:
    "Cookies techniques nécessaires au fonctionnement du portail MonarQue Collaboration.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return <PublicPolicyPage kind="cookies" />;
}
