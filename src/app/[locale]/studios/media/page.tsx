import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";
import ToolLayout from "@/components/tool-ui/ToolLayout";
import MediaStudio from "@/components/studios/MediaStudio";

type MediaStudioPageProps = {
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
}: MediaStudioPageProps): Promise<Metadata> {
    const { locale } = await params;

    const t = await getTranslations({
        locale,
        namespace: "studios.media",
    });

    return {
        title: t("title"),
        description: t("description"),
    };
}

export default async function MediaStudioPage({
    params,
}: MediaStudioPageProps) {
    const { locale } = await params;

    const t = await getTranslations({
        locale,
        namespace: "home",
    });

    const studioT = await getTranslations({
        locale,
        namespace: "studios.media",
    });

    return (
        <ToolLayout
            title={studioT("title")}
            description={studioT("description")}
            category={t("categoriesList.video")}
        >
            <MediaStudio />
        </ToolLayout>
    );
}