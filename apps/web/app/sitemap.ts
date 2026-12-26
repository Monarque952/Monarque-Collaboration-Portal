import type { MetadataRoute } from "next";

const publicRoutes = [
  { path: "", priority: 1 },
  { path: "/parcours", priority: 0.7 },
  { path: "/conditions-collaboration", priority: 0.5 },
  { path: "/regles-portail", priority: 0.5 },
  { path: "/utilisation-ia", priority: 0.4 },
  { path: "/confidentialite", priority: 0.4 },
  { path: "/cookies", priority: 0.3 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map(({ path, priority }) => ({
    url: `https://partners.monarquegrp.com${path || "/"}`,
    changeFrequency: "monthly",
    priority,
  }));
}
