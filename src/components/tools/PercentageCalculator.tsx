
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

type CalculationMode = "of" | "what-percent" | "change";

export default function PercentageCalculator() {
    const t = useTranslations("tools.percentageCalculator");
    const [mode, setMode] = useState<CalculationMode>("of");
    const [first, setFirst] = useState("20");
    const [second, setSecond] = useState("200");

    function calculate(): string | null {
        const a = Number(first);
        const b = Number(second);

        if (!first.trim() || !second.trim()) return null;
        if (!Number.isFinite(a) || !Number.isFinite(b)) return null;

        let result: number;

        if (mode === "of") {
            result = (a / 100) * b;
        } else if (mode === "what-percent") {
            if (b === 0) return null;
            result = (a / b) * 100;
        } else {
            if (a === 0) return null;
            result = ((b - a) / Math.abs(a)) * 100;
        }

        return Number.isFinite(result)
            ? result.toLocaleString(undefined, {
                maximumFractionDigits: 6,
            })
            : null;
    }

    const result = calculate();

    const errorMessage =
        !first.trim() || !second.trim()
            ? t("enterBothValues")
            : mode === "what-percent" && Number(second) === 0
                ? t("secondCannotBeZero")
                : mode === "change" && Number(first) === 0
                    ? t("originalCannotBeZero")
                    : t("invalidNumber");

    return (
        <section className="space-y-6 text-slate-900 dark:text-slate-100">
            <div className="space-y-2">
                <label
                    htmlFor="calculation-mode"
                    className="block font-semibold"
                >
                    {t("calculationType")}
                </label>

                <select
                    id="calculation-mode"
                    value={mode}
                    onChange={(event) =>
                        setMode(event.target.value as CalculationMode)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-950"
                >
                    <option value="of">{t("modeOf")}</option>
                    <option value="what-percent">{t("modeWhatPercent")}</option>
                    <option value="change">{t("modeChange")}</option>
                </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <label
                        htmlFor="first-value"
                        className="block font-medium text-slate-700 dark:text-slate-300"
                    >
                        {mode === "change"
                            ? t("originalValue")
                            : t("firstValue")}
                    </label>

                    <input
                        id="first-value"
                        type="number"
                        value={first}
                        onChange={(event) => setFirst(event.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-950"
                    />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="second-value"
                        className="block font-medium text-slate-700 dark:text-slate-300"
                    >
                        {mode === "change"
                            ? t("newValue")
                            : t("secondValue")}
                    </label>

                    <input
                        id="second-value"
                        type="number"
                        value={second}
                        onChange={(event) => setSecond(event.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-950"
                    />
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {t("result")}
                </p>

                {result === null ? (
                    <p role="alert" className="mt-3 text-sm font-medium text-red-600 dark:text-red-400">
                        {errorMessage}
                    </p>
                ) : (
                    <>
                        <p className="mt-2 break-words text-3xl font-bold text-blue-600 dark:text-blue-400">
                            {result}
                            {mode !== "of" ? "%" : ""}
                        </p>

                        {mode === "change" && (
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                {Number(result.replace(/,/g, "")) > 0
                                    ? t("increase")
                                    : Number(result.replace(/,/g, "")) < 0
                                        ? t("decrease")
                                        : t("noChange")}
                            </p>
                        )}
                    </>
                )}
            </div>

            <button
                type="button"
                onClick={() => {
                    setFirst("20");
                    setSecond("200");
                    setMode("of");
                }}
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
                {t("reset")}
            </button>
        </section>
    );
}
