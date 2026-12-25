import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MonarQue Collaboration",
  description: "Socle frontend du portail MonarQue Collaboration",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
