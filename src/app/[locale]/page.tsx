import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import HomeClient from "./HomeClient";

type Props = {
    params: Promise<{ locale: string }>;
};

export async function generateMetadata({
    params,
}: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "home" });

    const title = `${t("title")} | You May Need It!`;

    return {
        title,
        description: t("subtitle"),

        alternates: {
            canonical: `${locale}/`,
            languages: {
                en: "en/",
                vi: "vi/",
                "x-default": "en/",
            },
        },
    };
}
export default function HomePage() {
    return <HomeClient />;
}
