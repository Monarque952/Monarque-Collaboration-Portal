import type { Metadata } from "next";
import { DM_Sans, IBM_Plex_Mono } from "next/font/google";
import { CookieNotice } from "@/components/portal/CookieNotice";
import { AnalyticsLoader } from "@/components/analytics/AnalyticsLoader";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://partners.monarquegrp.com"),
  title: {
    default: "Portail de collaboration numérique en RDC | MonarQue Group",
    template: "%s | MonarQue Group",
  },
  description:
    "MonarQue Collaboration est le portail public de collaboration numérique de MonarQue Group en République démocratique du Congo. Proposez votre contribution sans compte et suivez votre dossier par référence.",
  applicationName: "MonarQue Collaboration",
  creator: "MonarQue Group",
  publisher: "MonarQue Group",
  category: "collaboration numérique",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Portail de collaboration numérique en RDC | MonarQue Group",
    description:
      "Proposez votre contribution à MonarQue Group sans créer de compte et suivez votre dossier par référence.",
    type: "website",
    locale: "fr_CD",
    url: "/",
    siteName: "MonarQue Collaboration",
    images: [
      {
        url: "/images/mq_ref_hero_duo_1798221496323.jpg",
        alt: "Deux contributeurs échangeant autour d’un projet numérique",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Portail de collaboration numérique en RDC | MonarQue Group",
    description:
      "Proposez votre contribution à MonarQue Group sans créer de compte et suivez votre dossier par référence.",
    images: ["/images/mq_ref_hero_duo_1798221496323.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://partners.monarquegrp.com/#organization",
      name: "MonarQue Group",
      alternateName: "MonarQue Group S.A.S.",
      url: "https://partners.monarquegrp.com/",
      logo: "https://partners.monarquegrp.com/brand/monarque-group-horizontal.svg",
      image: "https://partners.monarquegrp.com/brand/monarque-group-icon.svg",
      description:
        "MonarQue Group construit des produits numériques utiles pour renforcer la souveraineté numérique congolaise.",
      email: "contact@monarquegrp.com",
      areaServed: {
        "@type": "Country",
        name: "République démocratique du Congo",
      },
      knowsAbout: [
        "Développement frontend, backend et mobile",
        "Design UI/UX",
        "Produit et analyse métier",
        "Architecture, DevOps et sécurité",
        "QA et qualité",
        "Documentation et formation",
        "Support, déploiement et accompagnement",
        "Ventes, marketing, communication, partenariats et opérations",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://partners.monarquegrp.com/#website",
      url: "https://partners.monarquegrp.com/",
      name: "MonarQue Collaboration",
      description:
        "Portail public de collaboration numérique de MonarQue Group.",
      inLanguage: "fr-CD",
      publisher: {
        "@id": "https://partners.monarquegrp.com/#organization",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${dmSans.variable} ${ibmMono.variable}`}>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#FBFBF9] text-[#10241C] font-sans antialiased"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
        <AnalyticsLoader />
        <CookieNotice />
      </body>
    </html>
  );
}
