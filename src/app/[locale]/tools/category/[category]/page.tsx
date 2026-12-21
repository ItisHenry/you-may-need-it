import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import {
    getToolsByCategory,
    type ToolCategory,
} from "@/registry/tools";

import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";



type CategoryPageProps = {
    params: Promise<{
        locale: string;
        category: string;
    }>;
};

const categories: ToolCategory[] = [
    "pdf",
    "image",
    "text",
    "developer",
    "qr",
    "calculator",
    "video",
];

const toolTranslationKeys: Record<string, string> = {
    "word-counter": "word-counter",
    "json-formatter": "json-formatter",
    "image-compressor": "image-compressor",
    "pdf-merger": "pdf-merger",
    "qr-generator": "qr-generator",
    "percentage-calculator": "percentage-calculator",
    "video-metadata-viewer": "video-metadata-viewer",
    "video-compressor": "video-compressor",
};

export function generateStaticParams() {
    return routing.locales.flatMap((locale) =>
        categories.map((category) => ({
            locale,
            category,
        }))
    );
}

export async function generateMetadata({
    params,
}: CategoryPageProps): Promise<Metadata> {
    const { locale, category } = await params;

    if (!categories.includes(category as ToolCategory)) {
        notFound();
    }

    const t = await getTranslations({
        locale,
        namespace: "home",
    });

    const categoryName = t(`categoriesList.${category}`);

    return {
        title: categoryName,
        description: t(`categoryDescriptions.${category}`),

        alternates: {
            canonical: `${locale}/tools/category/${category}/`,
            languages: {
                en: `en/tools/category/${category}/`,
                vi: `vi/tools/category/${category}/`,
                "x-default": `en/tools/category/${category}/`,
            },
        },
    };
}
async function CategoryPageContent({
    params,
}: CategoryPageProps) {
    const { locale, category } = await params;

    if (!categories.includes(category as ToolCategory)) {
        notFound();
    }

    const categoryId = category as ToolCategory;

    const categoryTools = getToolsByCategory(categoryId)
        .filter((tool) => tool.status === "active");

    const t = await getTranslations({
        locale,
        namespace: "home",
    });

    const pageT = await getTranslations({
        locale,
        namespace: "toolPage",
    });

    const categoryName = t(`categoriesList.${category}`);

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6 sm:py-12">
            <div className="mx-auto max-w-5xl">

                <nav className="text-sm">
                    <Link
                        href="/"
                        className="text-blue-600 hover:underline"
                    >
                        {pageT("home")}
                    </Link>

                    <span className="mx-2 text-slate-400">/</span>

                    <span className="font-medium">
                        {categoryName}
                    </span>
                </nav>

                <header className="mt-8">
                    <h1 className="text-3xl font-bold sm:text-4xl">
                        {categoryName}
                    </h1>

                    <p className="mt-4 text-slate-600 dark:text-slate-400">
                        {pageT("categoryDescription")}
                    </p>
                </header>

                <section className="mt-8 grid gap-5 sm:grid-cols-2">
                    {categoryTools.map((tool) => {
                        const translationKey =
                            toolTranslationKeys[tool.slug];

                        const title = translationKey
                            ? t(`toolNames.${translationKey}`)
                            : tool.name;

                        const description = translationKey
                            ? t(`toolDescriptions.${translationKey}`)
                            : tool.description;

                        return (
                            <Link
                                key={tool.id}
                                href={`/tools/${tool.slug}`}
                                className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                                    <tool.icon
                                        size={26}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />
                                </div>

                                <h2 className="mt-4 text-xl font-bold">
                                    {title}
                                </h2>

                                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                    {description}
                                </p>

                                <p className="mt-5 text-sm font-semibold text-blue-600">
                                    {locale === "vi"
                                        ? "Mở công cụ →"
                                        : "Open tool →"}
                                </p>
                            </Link>
                        );
                    })}
                </section>

                <div className="mt-10">
                    <Link
                        href="/#tools"
                        className="text-sm font-medium text-blue-600 hover:underline"
                    >
                        ← {pageT("backToTools")}
                    </Link>
                </div>

            </div>
        </main>
    );
}
export default function CategoryPage({
    params,
}: CategoryPageProps) {
    return (
        <Suspense
            fallback={
                <main className="min-h-screen px-4 py-8">
                    <p className="text-slate-500">
                        Loading...
                    </p>
                </main>
            }
        >
            <CategoryPageContent params={params} />
        </Suspense>
    );
}