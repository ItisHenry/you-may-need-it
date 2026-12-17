
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

const contactTopics = [
    { icon: "🐛", key: "problem" },
    { icon: "💡", key: "suggestion" },
    { icon: "💬", key: "feedback" },
] as const;

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("contact");

    return {
        title: t("metaTitle"),
        description: t("metaDescription"),
    };
}

export default async function ContactPage() {
    const t = await getTranslations("contact");

    return (
        <main className="flex-1 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">

                {/* Hero */}
                <section className="mx-auto max-w-3xl text-center">
                    <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                        {t("eyebrow")}
                    </p>

                    <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                        {t("title")}
                    </h1>

                    <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-400">
                        {t("description")}
                    </p>
                </section>

                {/* Contact Topics */}
                <section className="mt-16 grid gap-5 sm:grid-cols-3">
                    {contactTopics.map((topic) => (
                        <article
                            key={topic.key}
                            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className="text-3xl">
                                {topic.icon}
                            </div>

                            <h2 className="mt-5 font-bold text-slate-900 dark:text-white">
                                {t(`topics.${topic.key}.title`)}
                            </h2>

                            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
                                {t(`topics.${topic.key}.description`)}
                            </p>
                        </article>
                    ))}
                </section>

                {/* Contact Information */}
                <section className="mt-12 rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-12">
                    <div className="text-4xl">✉️</div>

                    <h2 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">
                        {t("contactTitle")}
                    </h2>

                    <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-600 dark:text-slate-400">
                        {t("contactDescription")}
                    </p>

                    {/* Email */}
                    <div className="mt-8 space-y-4">
                        <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
                            <h3 className="font-semibold">
                                {t("emailLabel")}
                            </h3>

                            <a
                                href="mailto:Henryvu4personal@outlook.com"
                                className="mt-2 inline-block break-all text-blue-600 hover:underline dark:text-blue-400"
                            >
                                Henryvu4personal@outlook.com
                            </a>
                        </div>

                        {/* X Profile */}
                        <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
                            <h3 className="font-semibold">
                                {t("xLabel")}
                            </h3>

                            <a
                                href="https://x.com/Owlitshenry"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-block text-blue-600 hover:underline dark:text-blue-400"
                            >
                                @Owlitshenry
                            </a>
                        </div>
                    </div>

                    <p className="mt-5 text-sm text-slate-500 dark:text-slate-500">
                        {t("contactNote")}
                    </p>

                    <Link
                        href="/#tools"
                        className="mt-7 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
                    >
                        {t("ctaButton")}
                    </Link>
                </section>
            </div>
        </main>
    );
}
