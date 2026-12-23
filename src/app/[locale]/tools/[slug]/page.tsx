
import type { Metadata } from "next";
import { createElement, Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import {
    tools,
    getToolBySlug,
    type ToolStatus,
} from "@/registry/tools";
import { routing } from "@/i18n/routing";
import { validateApplication } from "@/validation";
import { getToolComponent } from "@/components/tools";
import ToolLayout from "@/components/tool-ui/ToolLayout";
import MediaStudio from "@/components/studios/MediaStudio";

validateApplication();

type ToolPageProps = {
    params: Promise<{
        locale: string;
        slug: string;
    }>;
};

const toolTranslationKeys = {
    "word-counter": "word-counter",
    "json-formatter": "json-formatter",
    "image-compressor": "image-compressor",
    "pdf-merger": "pdf-merger",
    "qr-generator": "qr-generator",
    "percentage-calculator": "percentage-calculator",
    "video-metadata-viewer": "video-metadata-viewer",
    "video-compressor": "video-compressor",
    "video-converter": "video-converter",
} as const;

type TranslatableToolSlug = keyof typeof toolTranslationKeys;
const mediaStudioTabs = {
    "youtube-preview": "youtube",
    "video-metadata-viewer": "information",
    "video-compressor": "compress",
    "video-converter": "convert",
} as const;

export function generateStaticParams() {
    return routing.locales.flatMap((locale) =>
        tools.map((tool) => ({
            locale,
            slug: tool.slug,
        }))
    );
}

export async function generateMetadata({
    params,
}: ToolPageProps): Promise<Metadata> {
    const { locale, slug } = await params;
    const tool = getToolBySlug(slug);

    if (!tool) {
        notFound();
    }

    const t = await getTranslations({
        locale,
        namespace: "home",
    });

    const translationKey =
        tool.slug as TranslatableToolSlug;

    const title = toolTranslationKeys[translationKey]
        ? t(`toolNames.${toolTranslationKeys[translationKey]}`)
        : tool.name;

    const description = toolTranslationKeys[translationKey]
        ? t(`toolDescriptions.${toolTranslationKeys[translationKey]}`)
        : tool.description;

    return {
        title,
        description,
    };
}

export default function ToolPage({ params }: ToolPageProps) {
    return (
        <Suspense
            fallback={
                <div className="p-8 text-center text-slate-500">
                    Loading tool...
                </div>
            }
        >
            <ToolDetails params={params} />
        </Suspense>
    );
}

async function ToolDetails({ params }: ToolPageProps) {
    const { locale, slug } = await params;

    const tool = getToolBySlug(slug);

    if (!tool) {
        notFound();
    }

    const t = await getTranslations({
        locale,
        namespace: "home",
    });

    const pageT = await getTranslations({
        locale,
        namespace: "toolPage",
    });

    const translationKey =
        tool.slug as TranslatableToolSlug;

    const title = toolTranslationKeys[translationKey]
        ? t(`toolNames.${toolTranslationKeys[translationKey]}`)
        : tool.name;

    const description = toolTranslationKeys[translationKey]
        ? t(`toolDescriptions.${toolTranslationKeys[translationKey]}`)
        : tool.description;

    const category = t(`categoriesList.${tool.category}`);

    let workspace;

    if (tool.status === "planned") {
        workspace = (
            <div className="rounded-xl bg-amber-50 p-5 text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                <h2 className="font-semibold">
                    {pageT("comingSoon")}
                </h2>
                <p className="mt-2 text-sm">
                    {pageT("plannedDescription")}
                </p>
            </div>
        );
    } else if ((tool.status as ToolStatus) === "disabled") {
        workspace = (
            <div className="rounded-xl bg-slate-100 p-5 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <h2 className="font-semibold">
                    {pageT("unavailable")}
                </h2>
                <p className="mt-2 text-sm">
                    {pageT("unavailableDescription")}
                </p>
            </div>
        );
    } else {
        const mediaTab =
            mediaStudioTabs[
            tool.slug as keyof typeof mediaStudioTabs
            ];

        if (mediaTab) {
            workspace = createElement(MediaStudio, {
                initialTab: mediaTab,
            });
        } else {
            const ToolComponent = getToolComponent(tool.slug);

            workspace = ToolComponent ? (
                createElement(ToolComponent)
            ) : (
                <div className="rounded-xl bg-slate-50 p-5 dark:bg-slate-800">
                    <h2 className="font-semibold">
                        {pageT("workspace")}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        {pageT("workspaceDescription")}
                    </p>
                </div>
            );
        }
    }

    const relatedTools = tool.relatedTools.flatMap((relatedSlug) => {
        const relatedTool = getToolBySlug(relatedSlug);

        if (!relatedTool || relatedTool.status !== "active") {
            return [];
        }

        const relatedKey = relatedTool.slug as TranslatableToolSlug;

        return [
            {
                slug: relatedTool.slug,
                icon: relatedTool.icon,
                title: toolTranslationKeys[relatedKey]
                    ? t(`toolNames.${toolTranslationKeys[relatedKey]}`)
                    : relatedTool.name,
                description: toolTranslationKeys[relatedKey]
                    ? t(`toolDescriptions.${toolTranslationKeys[relatedKey]}`)
                    : relatedTool.description,
            },
        ];
    });

    return (
        <ToolLayout
            title={title}
            description={description}
            category={category}
            relatedTools={relatedTools}
        >
            {workspace}
        </ToolLayout>
    );
}
