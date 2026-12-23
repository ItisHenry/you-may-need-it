"use client";

import { useTranslations } from "next-intl";
import { Image as ImageIcon } from "lucide-react";

import ImageCompressor from "@/components/tools/ImageCompressor";

export default function ImageStudio() {
    const t = useTranslations("studios.image");

    return (
        <div className="space-y-6">
            <header>
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                        <ImageIcon size={26} strokeWidth={1.8} />
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                            {t("title")}
                        </h2>

                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                            {t("description")}
                        </p>
                    </div>
                </div>
            </header>

            <section>
                <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
                    {t("compress")}
                </h3>

                <ImageCompressor />
            </section>
        </div>
    );
}