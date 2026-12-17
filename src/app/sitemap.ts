
import type { MetadataRoute } from "next";
import { tools } from "@/registry/tools";

export default function sitemap(): MetadataRoute.Sitemap {
    const siteUrl =
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    const activeTools = tools.filter(
        (tool) => tool.status === "active"
    );

    return [
        {
            url: siteUrl,
            changeFrequency: "weekly",
            priority: 1,
        },
        {
            url: `${siteUrl}/privacy`,
            changeFrequency: "yearly",
            priority: 0.3,
        },
        ...activeTools.map((tool) => ({
            url: `${siteUrl}/tools/${tool.slug}`,
            changeFrequency: "monthly" as const,
            priority: 0.8,
        })),
    ];
}
