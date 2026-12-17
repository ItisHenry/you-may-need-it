import type { MetadataRoute } from "next";
import { tools } from "@/registry/tools";
import { routing } from "@/i18n/routing";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
    const siteUrl =
        process.env.NEXT_PUBLIC_SITE_URL ||
        (process.env.GITHUB_PAGES === "true"
            ? "https://itishenry.github.io/you-may-need-it"
            : "http://localhost:3000");

    const activeTools = tools.filter(
        (tool) => tool.status === "active"
    );

    return routing.locales.flatMap((locale) => {
        const localeUrl = `${siteUrl}/${locale}`;

        return [
            {
                url: `${localeUrl}/`,
                changeFrequency: "weekly" as const,
                priority: 1,
            },
            {
                url: `${localeUrl}/about/`,
                changeFrequency: "yearly" as const,
                priority: 0.5,
            },
            {
                url: `${localeUrl}/contact/`,
                changeFrequency: "yearly" as const,
                priority: 0.5,
            },
            {
                url: `${localeUrl}/privacy/`,
                changeFrequency: "yearly" as const,
                priority: 0.3,
            },
            ...activeTools.map((tool) => ({
                url: `${localeUrl}/tools/${tool.slug}/`,
                changeFrequency: "monthly" as const,
                priority: 0.8,
            })),
        ];
    });
}