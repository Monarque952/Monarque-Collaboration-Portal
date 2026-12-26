import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { InternalPortalApp } from "@/components/internal/InternalPortalApp";

export const metadata: Metadata = {
  title: "Espace interne — MonarQue Group",
  description:
    "Interface privée de suivi opérationnel et d’instruction des candidatures de collaboration MonarQue Group.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function InternalSpacePage() {
  const cookieStore = await cookies();
  if (!cookieStore.has("mc_admin_session")) {
    redirect("/interne/connexion?next=%2Finterne");
  }

  return <InternalPortalApp />;
}
