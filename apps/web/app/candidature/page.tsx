import type { Metadata } from "next";
import { MonarquePortalApp } from "@/components/portal/MonarquePortalApp";

export const metadata: Metadata = {
  title: "Déposer une candidature",
  description:
    "Déposez votre candidature auprès de MonarQue Group sans créer de compte.",
  alternates: { canonical: "/candidature" },
  robots: { index: false, follow: false },
};

export default function ApplicationPage() {
  return <MonarquePortalApp initialView="apply" />;
}
