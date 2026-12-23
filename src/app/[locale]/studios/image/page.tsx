import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";
import ToolLayout from "@/components/tool-ui/ToolLayout";
import ImageStudio from "@/components/studios/ImageStudio";

type ImageStudioPageProps = {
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
}: ImageStudioPageProps): Promise<Metadata> {
    const { locale } = await params;

    const t = await getTranslations({
        locale,
        namespace: "studios.image",
    });

    return {
        title: t("title"),
        description: t("description"),
    };
}

export default async function ImageStudioPage({
    params,
}: ImageStudioPageProps) {
    const { locale } = await params;

    const t = await getTranslations({
        locale,
        namespace: "home",
    });

    const studioT = await getTranslations({
        locale,
        namespace: "studios.image",
    });

    return (
        <ToolLayout
            title={studioT("title")}
            description={studioT("description")}
            category={t("categoriesList.image")}
        >
            <ImageStudio />
        </ToolLayout>
    );
}