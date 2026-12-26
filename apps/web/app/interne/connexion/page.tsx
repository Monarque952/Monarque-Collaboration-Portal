import type { Metadata } from "next";
import { InternalLoginView } from "@/components/internal/InternalLoginView";

export const metadata: Metadata = {
  title: "Connexion interne — MonarQue Group",
  robots: { index: false, follow: false },
};

export default function InternalLoginPage() {
  return <InternalLoginView />;
}
