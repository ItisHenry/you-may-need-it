
"use client";

import { useState } from "react";

export default function WordCounterPage() {
    const [text, setText] = useState("");
    const [copied, setCopied] = useState(false);

    const segmenter = new Intl.Segmenter("vi", {
        granularity: "word",
    });

    const wordCount = text.trim()
        ? Array.from(segmenter.segment(text)).filter(
            (segment) => segment.isWordLike
        ).length
        : 0;

    const characterCount = text.length;

    const characterCountWithoutSpaces = text.replace(/\s/g, "").length;

    const lineCount = text.length
        ? text.split("\n").length
        : 0;

    const paragraphCount = text.trim()
        ? text.trim().split(/\n\s*\n/).filter(Boolean).length
        : 0;

    const readingTime = wordCount === 0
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
            alert("Unable to copy text. Please try again.");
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


    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6 sm:py-12">
            <div className="mx-auto max-w-4xl">
                <a
                    href="/"
                    className="text-sm font-medium text-blue-600 hover:underline"
                >
                    ← Back to Home
                </a>

                <div className="mt-10 text-center">
                    <h1 className="text-4xl font-bold tracking-tight">
                        Word Counter
                    </h1>

                    <p className="mt-4 text-slate-600">
                        Count words, characters and lines in your text.
                    </p>
                </div>

                <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6">
                    <label
                        htmlFor="text-input"
                        className="mb-3 block font-semibold"
                    >
                        Enter your text
                    </label>

                    <textarea
                        id="text-input"
                        value={text}
                        onChange={(event) => {
                            setText(event.target.value);
                            setCopied(false);
                        }}
                        placeholder="Type or paste your text here..."
                        className="min-h-64 w-full resize-y rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    <div className="mt-4 flex flex-wrap gap-2 sm:justify-end">
                        <button
                            onClick={handleCopy}
                            disabled={!text}
                            className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                        >
                            {copied ? "Copied!" : "Copy text"}
                        </button>

                        <button
                            onClick={handleDownload}
                            disabled={!text}
                            className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                        >
                            Download TXT
                        </button>

                        <button
                            onClick={() => {
                                const confirmed = window.confirm(
                                    "Are you sure you want to clear all text?"
                                );

                                if (confirmed) {
                                    setText("");
                                    setCopied(false);
                                }
                            }}
                            className="flex-1 rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600 sm:flex-none"
                        >
                            Clear text
                        </button>
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                    <StatCard title="Words" value={wordCount} />
                    <StatCard title="Characters" value={characterCount} />
                    <StatCard
                        title="Without spaces"
                        value={characterCountWithoutSpaces}
                    />
                    <StatCard title="Lines" value={lineCount} />
                    <StatCard title="Paragraphs" value={paragraphCount} />
                    <StatCard title="Reading Time (min)" value={readingTime} />
                </div>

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
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm sm:p-5">
            <p className="text-sm text-slate-500">{title}</p>
            <p className="mt-2 text-2xl font-bold text-blue-600 sm:text-3xl">{value}</p>
        </div>
    );
}
