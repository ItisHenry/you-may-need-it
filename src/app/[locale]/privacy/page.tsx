
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

const sectionKeys = [
    "introduction",
    "processing",
    "website",
    "thirdParty",
    "changes",
    "contact",
] as const;

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("privacy");

    return {
        title: t("metaTitle"),
        description: t("metaDescription"),
    };
}

export default async function PrivacyPolicyPage() {
    const t = await getTranslations("privacy");

    return (
        <main className="flex-1 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <div className="mx-auto max-w-4xl px-6 py-16 sm:py-20">
                <header className="mb-12">
                    <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                        {t("eyebrow")}
                    </p>

                    <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                        {t("title")}
                    </h1>

                    <p className="mt-5 text-lg leading-8 text-slate-600 dark:text-slate-400">
                        {t("description")}
                    </p>
                </header>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">
                    <div className="space-y-10">
                        {sectionKeys.map((key) => {
                            const paragraphs = t.raw(
                                `sections.${key}.paragraphs`
                            ) as string[];

                            return (
                                <section key={key}>
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                        {t(`sections.${key}.title`)}
                                    </h2>

                                    <div className="mt-4 space-y-3">
                                        {paragraphs.map((paragraph, index) => (
                                            <p
                                                key={index}
                                                className="text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base"
                                            >
                                                {paragraph}
                                            </p>
                                        ))}
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                </div>

                <p className="mt-8 text-sm text-slate-500 dark:text-slate-500">
                    {t("thankYou")}
                </p>
            </div>
        </main>
    );
}
