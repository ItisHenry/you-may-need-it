import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { LucideIcon } from "lucide-react";

type RelatedTool = {
    slug: string;
    icon: LucideIcon;
    title: string;
    description: string;
};

type ToolLayoutProps = {
    title: string;
    description: string;
    category: string;
    children: ReactNode;
    relatedTools?: RelatedTool[];
};

export default function ToolLayout({
    title,
    description,
    category,
    children,
    relatedTools = [],
}: ToolLayoutProps) {
    const t = useTranslations("toolPage");

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6 sm:py-12">
            <div className="mx-auto max-w-4xl">

                {/* Breadcrumb */}
                <nav className="text-sm">
                    <Link
                        href="/"
                        className="text-blue-600 hover:underline"
                    >
                        {t("home")}
                    </Link>

                    <span className="mx-2 text-slate-400">/</span>

                    <span className="text-slate-500 dark:text-slate-400">
                        {category}
                    </span>

                    <span className="mx-2 text-slate-400">/</span>

                    <span className="font-medium">{title}</span>
                </nav>

                {/* Tool Header */}
                <header className="mt-8">
                    <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                        {t("categoryTool", { category })}
                    </p>

                    <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                        {title}
                    </h1>

                    <p className="mt-4 text-slate-600 dark:text-slate-400">
                        {description}
                    </p>
                </header>

                {/* Tool Workspace */}
                <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-8">
                    {children}
                </section>

                {/* How to Use */}
                <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-8">
                    <h2 className="text-xl font-bold">
                        {t("howToUse")}
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                        {t("howToUseDescription")}
                    </p>
                </section>

                {/* You May Also Need */}
                {relatedTools.length > 0 && (
                    <section className="mt-8">
                        <h2 className="text-xl font-bold">
                            {t("youMayAlsoNeed")}
                        </h2>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            {relatedTools.map((relatedTool) => (
                                <Link
                                    key={relatedTool.slug}
                                    href={`/tools/${relatedTool.slug}`}
                                    className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-500"
                                >
                                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                                        <relatedTool.icon
                                            size={26}
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                        />
                                    </div>

                                    <h3 className="mt-3 font-semibold">
                                        {relatedTool.title}
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                        {relatedTool.description}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* Footer Navigation */}
                <div className="mt-8">
                    <Link
                        href="/#tools"
                        className="text-sm font-medium text-blue-600 hover:underline"
                    >
                        ← {t("backToTools")}
                    </Link>
                </div>

            </div>
        </main>
    );
}