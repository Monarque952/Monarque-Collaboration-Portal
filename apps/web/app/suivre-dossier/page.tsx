import type { Metadata } from "next";
import { MonarquePortalApp } from "@/components/portal/MonarquePortalApp";

export const metadata: Metadata = {
  title: "Suivre mon dossier",
  description:
    "Consultez l’état de votre candidature MonarQue Group avec votre référence de suivi.",
  alternates: { canonical: "/suivre-dossier" },
  robots: { index: false, follow: false },
};

export default function TrackingPage() {
  return <MonarquePortalApp initialView="tracking" />;
}
