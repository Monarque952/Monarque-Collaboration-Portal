import type { Metadata } from "next";
import { PublicPolicyPage } from "@/components/portal/PublicPolicyPage";

export const metadata: Metadata = {
  title: "Conditions de collaboration",
  description:
    "Le cadre public des collaborations proposées par MonarQue Group.",
  alternates: { canonical: "/conditions-collaboration" },
};

export default function CollaborationConditionsPage() {
  return <PublicPolicyPage kind="conditions" />;
}
