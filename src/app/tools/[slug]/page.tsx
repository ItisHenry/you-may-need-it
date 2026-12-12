

import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { tools, type ToolStatus } from "@/registry/tools";
import { validateApplication } from "@/validation";
import { getToolComponent } from "@/components/tools";
import ToolLayout from "@/components/tool-ui/ToolLayout";

validateApplication();

type ToolPageProps = {
    params: Promise<{
        slug: string;
    }>;
};

export function generateStaticParams() {
    return tools.map((tool) => ({
        slug: tool.slug,
    }));
}
export async function generateMetadata({
    params,
}: ToolPageProps): Promise<Metadata> {
    const { slug } = await params;

    const tool = tools.find((item) => item.slug === slug);

    if (!tool) {
        notFound();
    }

    return {
        title: tool.seo.title,
        description: tool.seo.description,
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
    const { slug } = await params;

    const tool = tools.find((item) => item.slug === slug);

    if (!tool) {
        notFound();
    }

    return (
        <ToolLayout
            title={tool.name}
            description={tool.description}
            category={tool.category}
        >
            {tool.status === "planned" ? (
                <div className="rounded-xl bg-amber-50 p-5 text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                    <h2 className="font-semibold">Coming Soon</h2>
                    <p className="mt-2 text-sm">
                        This tool is planned for a future release.
                    </p>
                </div>

            ) : (tool.status as ToolStatus) === "disabled" ? (
                <div className="rounded-xl bg-slate-100 p-5 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <h2 className="font-semibold">Temporarily Unavailable</h2>
                    <p className="mt-2 text-sm">
                        This tool is temporarily unavailable. Please check back later.
                    </p>
                </div>
            ) : (

                (() => {
                    const ToolComponent = getToolComponent(tool.slug);

                    if (!ToolComponent) {
                        return (
                            <div className="rounded-xl bg-slate-50 p-5 dark:bg-slate-800">
                                <h2 className="font-semibold">Tool Workspace</h2>
                                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                                    The workspace for this tool will be added here.
                                </p>
                            </div>
                        );
                    }

                    return <ToolComponent />;
                })()
            )}
        </ToolLayout>
    );
}
