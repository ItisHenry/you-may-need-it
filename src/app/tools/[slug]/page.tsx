
import { assertValidTools } from "@/registry/validate-tools";
assertValidTools();
import type { Metadata } from "next";
assertValidTools();
import { Suspense } from "react";
assertValidTools();
import { notFound } from "next/navigation";
assertValidTools();
import { tools } from "@/registry/tools";
assertValidTools();
import ToolLayout from "@/components/tool-ui/ToolLayout";
assertValidTools();
import { getToolComponent } from "@/components/tools";
assertValidTools();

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
