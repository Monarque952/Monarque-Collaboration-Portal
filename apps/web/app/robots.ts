import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/interne/"],
    },
    sitemap: "https://partners.monarquegrp.com/sitemap.xml",
  };
}
