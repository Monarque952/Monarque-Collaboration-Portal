import type { Metadata } from "next";
import { PortalInformationPage } from "@/components/portal/PortalInformationPage";

export const metadata: Metadata = {
  title: "Parcours de collaboration",
  description:
    "Les étapes du parcours de collaboration proposé par MonarQue Group.",
  alternates: { canonical: "/parcours" },
};

export default function CollaborationJourneyPage() {
  return <PortalInformationPage kind="journey" />;
}
