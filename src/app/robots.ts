
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
    const siteUrl =
        process.env.NEXT_PUBLIC_SITE_URL ||
        (process.env.GITHUB_PAGES === "true"
            ? "https://itishenry.github.io/you-may-need-it"
            : "http://localhost:3000");

    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/api/"],
        },
        sitemap: `${siteUrl}/sitemap.xml`,
    };
}
