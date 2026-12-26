import type { Metadata } from "next";
import { CandidatePortalApp } from "@/components/candidate/CandidatePortalApp";

export const metadata: Metadata = {
  title: "Espace candidat privé — MonarQue Group",
  description:
    "Consultez l’avancement de votre candidature de collaboration, vos messages officiels, vos pièces jointes et vos évaluations par code de vérification.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CandidateSpacePage() {
  return <CandidatePortalApp />;
}
