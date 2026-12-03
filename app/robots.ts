import type { MetadataRoute } from "next";

import { resolveSiteUrl } from "@/lib/seo";

// Адрес сайта берётся из окружения на запросе: иначе `Host` и `Sitemap`
// навсегда застывают на том домене, который был при сборке.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const site = resolveSiteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/auth/"],
    },
    sitemap: new URL("/sitemap.xml", site).toString(),
    host: site.origin,
  };
}
