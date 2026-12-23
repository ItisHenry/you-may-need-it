import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";
import ToolLayout from "@/components/tool-ui/ToolLayout";
import PDFStudio from "@/components/studios/PDFStudio";

type PDFStudioPageProps = {
    params: Promise<{
        locale: string;
    }>;
};

export function generateStaticParams() {
    return routing.locales.map((locale) => ({
        locale,
    }));
}

export async function generateMetadata({
    params,
}: PDFStudioPageProps): Promise<Metadata> {
    const { locale } = await params;

    const t = await getTranslations({
        locale,
        namespace: "studios.pdf",
    });

    return {
        title: t("title"),
        description: t("description"),
    };
}

export default async function PDFStudioPage({
    params,
}: PDFStudioPageProps) {
    const { locale } = await params;

    const t = await getTranslations({
        locale,
        namespace: "home",
    });

    const studioT = await getTranslations({
        locale,
        namespace: "studios.pdf",
    });

    return (
        <ToolLayout
            title={studioT("title")}
            description={studioT("description")}
            category={t("categoriesList.pdf")}
        >
            <PDFStudio />
        </ToolLayout>
    );
}
