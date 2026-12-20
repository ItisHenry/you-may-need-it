
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

const values = [
    { icon: "🎯", key: "simple" },
    { icon: "🆓", key: "free" },
    { icon: "🔒", key: "privacy" },
    { icon: "🚀", key: "improving" },
] as const;

const categories = [
    { icon: "📄", key: "pdf" },
    { icon: "🖼️", key: "image" },
    { icon: "📝", key: "text" },
    { icon: "💻", key: "developer" },
    { icon: "🔳", key: "qr" },
    { icon: "🧮", key: "calculator" },
    { icon: "🎬", key: "video" },
] as const;

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("about");

    return {
        title: t("metaTitle"),
        description: t("metaDescription"),
    };
}

export default async function AboutPage() {
    const t = await getTranslations("about");

    return (
        <main className="flex-1 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">

                {/* Hero */}
                <section className="mx-auto max-w-3xl text-center">
                    <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                        {t("eyebrow")}
                    </p>

                    <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
                        {t("heroLine1")}
                        <br />
                        {t("heroLine2")}
                    </h1>

                    <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-400">
                        {t("intro")}
                    </p>

                    <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-400">
                        {t("introSecondary")}
                    </p>
                </section>

                {/* Mission */}
                <section className="mt-20 grid gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 sm:p-12">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                            {t("missionLabel")}
                        </p>

                        <h2 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">
                            {t("missionTitle")}
                        </h2>
                    </div>

                    <p className="text-base leading-8 text-slate-600 dark:text-slate-400">
                        {t("missionDescription")}
                    </p>
                </section>

                {/* Values */}
                <section className="mt-20">
                    <div className="mb-8 text-center">
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
                            {t("valuesTitle")}
                        </h2>

                        <p className="mt-3 text-slate-600 dark:text-slate-400">
                            {t("valuesSubtitle")}
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {values.map((value) => (
                            <article
                                key={value.key}
                                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="text-3xl">
                                    {value.icon}
                                </div>

                                <h3 className="mt-5 font-bold text-slate-900 dark:text-white">
                                    {t(`values.${value.key}.title`)}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
                                    {t(`values.${value.key}.description`)}
                                </p>
                            </article>
                        ))}
                    </div>
                </section>

                {/* Categories */}
                <section className="mt-20">
                    <div className="mb-8 text-center">
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
                            {t("categoriesTitle")}
                        </h2>

                        <p className="mt-3 text-slate-600 dark:text-slate-400">
                            {t("categoriesSubtitle")}
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {categories.map((category) => (
                            <article
                                key={category.key}
                                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="text-3xl">
                                    {category.icon}
                                </div>

                                <h3 className="mt-4 font-bold text-slate-900 dark:text-white">
                                    {t(`categories.${category.key}.title`)}
                                </h3>

                                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                                    {t(`categories.${category.key}.description`)}
                                </p>
                            </article>
                        ))}
                    </div>
                </section>

                {/* CTA */}
                <section className="mt-20 rounded-3xl bg-blue-600 px-8 py-12 text-center text-white sm:px-12">
                    <h2 className="text-3xl font-bold">
                        {t("ctaTitle")}
                    </h2>

                    <p className="mx-auto mt-4 max-w-xl leading-7 text-blue-100">
                        {t("ctaDescription")}
                    </p>

                    <Link
                        href="/#tools"
                        className="mt-8 inline-flex rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
                    >
                        {t("ctaButton")}
                    </Link>
                </section>

            </div>
        </main>
    );
}
