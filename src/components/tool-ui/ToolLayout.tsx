
import type { ReactNode } from "react";

type ToolLayoutProps = {
    title: string;
    description: string;
    category: string;
    children: ReactNode;
};

export default function ToolLayout({
    title,
    description,
    category,
    children,
}: ToolLayoutProps) {
    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6 sm:py-12">
            <div className="mx-auto max-w-4xl">

                {/* Breadcrumb */}
                <nav className="text-sm">
                    <a
                        href="/"
                        className="text-blue-600 hover:underline"
                    >
                        Home
                    </a>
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
                        {category} Tool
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
                        How to use this tool
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                        Follow the instructions provided in the workspace above to use this tool.
                    </p>
                </section>

                {/* Footer Navigation */}
                <div className="mt-8">
                    <a
                        href="/"
                        className="text-sm font-medium text-blue-600 hover:underline"
                    >
                        ← Back to all tools
                    </a>
                </div>

            </div>
        </main>
    );
}
