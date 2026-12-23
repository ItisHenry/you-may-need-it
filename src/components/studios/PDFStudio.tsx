"use client";

import { useTranslations } from "next-intl";
import { FileText } from "lucide-react";

import PdfMerger from "@/components/tools/PdfMerger";

export default function PDFStudio() {
    const t = useTranslations("studios.pdf");

    return (
        <div className="space-y-6">
            <header>
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                        <FileText size={26} strokeWidth={1.8} />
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
                    {t("merge")}
                </h3>

                <PdfMerger />
            </section>
        </div>
    );
}