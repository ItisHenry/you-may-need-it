
"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

export default function WordCounter() {
    const [text, setText] = useState("");
    const [copied, setCopied] = useState(false);

    const locale = useLocale();
    const t = useTranslations("tools.wordCounter");

    const segmenter = new Intl.Segmenter(locale, {
        granularity: "word",
    });

    const wordCount = text.trim()
        ? Array.from(segmenter.segment(text)).filter(
            (segment) => segment.isWordLike
        ).length
        : 0;

    const characterCount = text.length;
    const characterCountWithoutSpaces = text.replace(/\s/g, "").length;
    const lineCount = text.length ? text.split("\n").length : 0;

    const paragraphCount = text.trim()
        ? text.trim().split(/\n\s*\n/).filter(Boolean).length
        : 0;

    const readingTime =
        wordCount === 0
            ? 0
            : Math.max(1, Math.ceil(wordCount / 200));

    const handleCopy = async () => {
        if (!text) return;

        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);

            setTimeout(() => {
                setCopied(false);
            }, 2000);
        } catch {
            alert(t("copyError"));
        }
    };

    const handleDownload = () => {
        if (!text) return;

        const blob = new Blob([text], {
            type: "text/plain;charset=utf-8",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "my-text.txt";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    const handleClear = () => {
        if (!text) return;

        const confirmed = window.confirm(t("clearConfirmation"));

        if (confirmed) {
            setText("");
            setCopied(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6 sm:py-12">
            <div className="mx-auto max-w-4xl">
                <div className="mt-10 text-center">
                    <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {t("title")}
                    </h1>

                    <p className="mt-4 text-slate-600 dark:text-slate-400">
                        {t("subtitle")}
                    </p>
                </div>

                <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                    <label
                        htmlFor="text-input"
                        className="mb-3 block font-semibold text-slate-900 dark:text-slate-100"
                    >
                        {t("inputLabel")}
                    </label>

                    <textarea
                        id="text-input"
                        value={text}
                        onChange={(event) => {
                            setText(event.target.value);
                            setCopied(false);
                        }}
                        placeholder={t("placeholder")}
                        className="min-h-64 w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400 dark:focus:ring-blue-950"
                    />

                    <div className="mt-4 flex flex-wrap gap-2 sm:justify-end">
                        <button
                            type="button"
                            onClick={handleCopy}
                            disabled={!text}
                            className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                        >
                            {copied ? t("copied") : t("copy")}
                        </button>

                        <button
                            type="button"
                            onClick={handleDownload}
                            disabled={!text}
                            className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                        >
                            {t("download")}
                        </button>

                        <button
                            type="button"
                            onClick={handleClear}
                            disabled={!text}
                            className="flex-1 rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600 sm:flex-none"
                        >
                            {t("clear")}
                        </button>
                    </div>
                </section>

                <section
                    aria-label={t("statistics")}
                    className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
                >
                    <StatCard title={t("words")} value={wordCount} />
                    <StatCard title={t("characters")} value={characterCount} />
                    <StatCard
                        title={t("withoutSpaces")}
                        value={characterCountWithoutSpaces}
                    />
                    <StatCard title={t("lines")} value={lineCount} />
                    <StatCard title={t("paragraphs")} value={paragraphCount} />
                    <StatCard
                        title={t("readingTime")}
                        value={readingTime}
                    />
                </section>
            </div>
        </main>
    );
}

function StatCard({
    title,
    value,
}: {
    title: string;
    value: number;
}) {
    return (
        <article className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
            <p className="text-sm text-slate-500 dark:text-slate-400">
                {title}
            </p>

            <p className="mt-2 text-2xl font-bold text-blue-600 dark:text-blue-400 sm:text-3xl">
                {value}
            </p>
        </article>
    );
}
