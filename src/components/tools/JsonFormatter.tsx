
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export default function JsonFormatter() {
    const [input, setInput] = useState("");
    const [output, setOutput] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const t = useTranslations("tools.jsonFormatter");

    function processJson(mode: "format" | "minify") {
        setError("");
        setMessage("");

        try {
            const parsed = JSON.parse(input);

            const result =
                mode === "format"
                    ? JSON.stringify(parsed, null, 2)
                    : JSON.stringify(parsed);

            setOutput(result);
            setMessage(
                mode === "format"
                    ? t("formatSuccess")
                    : t("minifySuccess")
            );
        } catch (err) {
            setOutput("");

            const detail =
                err instanceof Error ? err.message : t("invalidJson");

            setError(`${t("invalidJson")}: ${detail}`);
        }
    }

    async function copyOutput() {
        if (!output) return;

        try {
            await navigator.clipboard.writeText(output);
            setMessage(t("copySuccess"));
            setError("");
        } catch {
            setError(t("copyError"));
            setMessage("");
        }
    }

    function clearAll() {
        setInput("");
        setOutput("");
        setError("");
        setMessage("");
    }

    return (
        <section className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-2">
                {/* Input */}
                <div className="space-y-2">
                    <label
                        htmlFor="json-input"
                        className="block font-semibold text-slate-900 dark:text-slate-100"
                    >
                        {t("inputLabel")}
                    </label>

                    <textarea
                        id="json-input"
                        value={input}
                        onChange={(event) => {
                            setInput(event.target.value);
                            setError("");
                            setMessage("");
                        }}
                        placeholder={t("inputPlaceholder")}
                        spellCheck={false}
                        aria-label={t("inputLabel")}
                        className="min-h-72 w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400 dark:focus:ring-blue-950"
                    />
                </div>

                {/* Output */}
                <div className="space-y-2">
                    <label
                        htmlFor="json-output"
                        className="block font-semibold text-slate-900 dark:text-slate-100"
                    >
                        {t("outputLabel")}
                    </label>

                    <textarea
                        id="json-output"
                        value={output}
                        readOnly
                        placeholder={t("outputPlaceholder")}
                        spellCheck={false}
                        aria-label={t("outputLabel")}
                        className="min-h-72 w-full rounded-xl border border-slate-300 bg-slate-50 p-4 font-mono text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={() => processJson("format")}
                    disabled={!input.trim()}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {t("format")}
                </button>

                <button
                    type="button"
                    onClick={() => processJson("minify")}
                    disabled={!input.trim()}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    {t("minify")}
                </button>

                <button
                    type="button"
                    onClick={copyOutput}
                    disabled={!output}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    {t("copyOutput")}
                </button>

                <button
                    type="button"
                    onClick={clearAll}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    {t("clear")}
                </button>
            </div>

            {/* Error */}
            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
                >
                    <strong>{t("errorTitle")}</strong> {error}
                </div>
            )}

            {/* Success */}
            {message && !error && (
                <div
                    role="status"
                    className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-200"
                >
                    {message}
                </div>
            )}
        </section>
    );
}
