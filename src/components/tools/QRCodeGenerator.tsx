
"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import QRCode from "qrcode";

export default function QRCodeGenerator() {
    const t = useTranslations("tools.qrGenerator");
    const [text, setText] = useState("");
    const [qrImage, setQrImage] = useState("");
    const [error, setError] = useState("");
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function generate() {
            if (!text.trim()) {
                setQrImage("");
                setError("");
                return;
            }

            try {
                const dataUrl = await QRCode.toDataURL(text, {
                    width: 400,
                    margin: 2,
                    errorCorrectionLevel: "M",
                    color: {
                        dark: "#000000",
                        light: "#FFFFFF",
                    },
                });

                if (!cancelled) {
                    setQrImage(dataUrl);
                    setError("");
                }
            } catch {
                if (!cancelled) {
                    setQrImage("");
                    setError(t("generateError"));
                }
            }
        }

        generate();

        return () => {
            cancelled = true;
        };
    }, [text, t]);

    async function downloadQr() {
        if (!qrImage || downloading) return;

        setDownloading(true);

        try {
            const response = await fetch(qrImage);

            if (!response.ok) {
                throw new Error("Unable to prepare QR image.");
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "you-may-need-it-qr.png";

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch {
            setError(t("downloadError"));
        } finally {
            setDownloading(false);
        }
    }

    function clearAll() {
        setText("");
        setQrImage("");
        setError("");
    }

    return (
        <section className="space-y-6 text-slate-900 dark:text-slate-100">
            <div className="space-y-2">
                <label
                    htmlFor="qr-input"
                    className="block font-semibold"
                >
                    {t("inputLabel")}
                </label>

                <textarea
                    id="qr-input"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    placeholder={t("placeholder")}
                    rows={4}
                    maxLength={2000}
                    className="w-full rounded-xl border border-slate-300 bg-white p-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400 dark:focus:ring-blue-950"
                />

                <p className="text-right text-xs text-slate-500 dark:text-slate-400">
                    {t("characterCount", { count: text.length })}
                </p>
            </div>

            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={clearAll}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    {t("clear")}
                </button>
            </div>

            {qrImage && (
                <section className="flex flex-col items-center gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                    <h3 className="font-semibold">
                        {t("resultTitle")}
                    </h3>

                    <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700">
                        <img
                            src={qrImage}
                            alt={t("imageAlt")}
                            className="h-64 w-64 rounded-lg bg-white object-contain"
                        />
                    </div>

                    <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                        {t("scanHint")}
                    </p>

                    <button
                        type="button"
                        onClick={downloadQr}
                        disabled={downloading}
                        className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {downloading ? t("preparing") : t("download")}
                    </button>
                </section>
            )}

            {error && (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
                    {error}
                </div>
            )}
        </section>
    );
}
