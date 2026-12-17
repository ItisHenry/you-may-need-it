
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { PDFDocument } from "pdf-lib";

type PdfFile = {
    id: string;
    file: File;
};

export default function PdfMerger() {
    const t = useTranslations("tools.pdfMerger");
    const [files, setFiles] = useState<PdfFile[]>([]);
    const [processing, setProcessing] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    function addFiles(selectedFiles: FileList | null) {
        if (!selectedFiles) return;

        const validFiles = Array.from(selectedFiles).filter(
            (file) => file.type === "application/pdf"
        );

        if (validFiles.length !== selectedFiles.length) {
            setError(t("invalidFile"));
        } else {
            setError("");
        }

        setFiles((current) => [
            ...current,
            ...validFiles.map((file) => ({
                id: crypto.randomUUID(),
                file,
            })),
        ]);

        setMessage("");
    }

    function removeFile(id: string) {
        setFiles((current) => current.filter((item) => item.id !== id));
        setMessage("");
        setError("");
    }

    function moveFile(index: number, direction: -1 | 1) {
        const targetIndex = index + direction;

        if (targetIndex < 0 || targetIndex >= files.length) return;

        const updated = [...files];
        [updated[index], updated[targetIndex]] = [
            updated[targetIndex],
            updated[index],
        ];

        setFiles(updated);
        setMessage("");
    }

    async function mergePdfs() {
        if (files.length < 2) {
            setError(t("minimumFiles"));
            return;
        }

        setProcessing(true);
        setError("");
        setMessage("");

        try {
            const mergedPdf = await PDFDocument.create();

            for (const item of files) {
                const bytes = await item.file.arrayBuffer();
                const pdf = await PDFDocument.load(bytes);
                const pages = await mergedPdf.copyPages(
                    pdf,
                    pdf.getPageIndices()
                );

                pages.forEach((page) => mergedPdf.addPage(page));
            }

            const mergedBytes = await mergedPdf.save();
            const blob = new Blob([mergedBytes as BlobPart], {
                type: "application/pdf",
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "merged-document.pdf";

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.setTimeout(() => URL.revokeObjectURL(url), 1000);

            setMessage(t("success"));
        } catch {
            setError(t("mergeError"));
        } finally {
            setProcessing(false);
        }
    }

    function clearAll() {
        setFiles([]);
        setMessage("");
        setError("");
    }

    return (
        <section className="space-y-5 text-slate-900 dark:text-slate-100">
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
                <div className="mb-4 text-4xl" aria-hidden="true">📄</div>

                <p className="mb-3 text-slate-600 dark:text-slate-300">
                    {t("uploadDescription")}
                </p>

                <label className="inline-block cursor-pointer rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700">
                    {t("chooseFiles")}
                    <input
                        type="file"
                        accept="application/pdf,.pdf"
                        multiple
                        onChange={(event) => {
                            addFiles(event.target.files);
                            event.target.value = "";
                        }}
                        className="hidden"
                    />
                </label>

                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    {t("privacy")}
                </p>
            </div>

            {files.length > 0 && (
                <section className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                        <h3 className="font-semibold">
                            {t("selectedFiles", { count: files.length })}
                        </h3>

                        <button
                            type="button"
                            onClick={clearAll}
                            className="text-sm font-medium text-red-600 hover:underline dark:text-red-400"
                        >
                            {t("clearAll")}
                        </button>
                    </div>

                    <div className="space-y-2">
                        {files.map((item, index) => (
                            <article
                                key={item.id}
                                className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                            >
                                <span className="font-mono text-sm text-slate-500">
                                    {index + 1}.
                                </span>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium">
                                        {item.file.name}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {(item.file.size / 1024).toFixed(1)} KB
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => moveFile(index, -1)}
                                    disabled={index === 0 || processing}
                                    aria-label={t("moveUp")}
                                    title={t("moveUp")}
                                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-slate-700 disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                >
                                    ↑
                                </button>

                                <button
                                    type="button"
                                    onClick={() => moveFile(index, 1)}
                                    disabled={index === files.length - 1 || processing}
                                    aria-label={t("moveDown")}
                                    title={t("moveDown")}
                                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-slate-700 disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                >
                                    ↓
                                </button>

                                <button
                                    type="button"
                                    onClick={() => removeFile(item.id)}
                                    disabled={processing}
                                    className="rounded-md px-3 py-1.5 text-sm font-medium text-red-600 disabled:opacity-40 dark:text-red-400"
                                >
                                    {t("remove")}
                                </button>
                            </article>
                        ))}
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t("reorderHint")}
                    </p>
                </section>
            )}

            <button
                type="button"
                onClick={mergePdfs}
                disabled={files.length < 2 || processing}
                className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {processing ? t("merging") : t("mergeButton")}
            </button>

            {error && (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
                    {error}
                </div>
            )}

            {message && (
                <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-200">
                    {message}
                </div>
            )}
        </section>
    );
}
