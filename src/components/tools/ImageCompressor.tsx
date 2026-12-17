
"use client";

import { useEffect, useRef, useState } from "react";

import { useTranslations } from "next-intl";

export default function ImageCompressor() {
    const t = useTranslations("tools.imageCompressor");

    const [file, setFile] = useState<File | null>(null);
    const [quality, setQuality] = useState(0.8);
    const [preview, setPreview] = useState("");
    const [result, setResult] = useState("");
    const [resultSize, setResultSize] = useState(0);
    const [error, setError] = useState("");
    const [processing, setProcessing] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
            if (result) URL.revokeObjectURL(result);
        };
    }, [preview, result]);

    async function compressImage(
        selectedFile: File,
        selectedQuality: number
    ) {
        setProcessing(true);
        setError("");

        try {
            const imageUrl = URL.createObjectURL(selectedFile);

            try {
                const image = new Image();

                await new Promise<void>((resolve, reject) => {
                    image.onload = () => resolve();
                    image.onerror = () => reject(new Error(t("readError")));
                    image.src = imageUrl;
                });

                const canvas = document.createElement("canvas");
                canvas.width = image.naturalWidth;
                canvas.height = image.naturalHeight;

                const context = canvas.getContext("2d");

                if (!context) {
                    throw new Error(t("browserError"));
                }

                context.drawImage(image, 0, 0);

                const blob = await new Promise<Blob>((resolve, reject) => {
                    canvas.toBlob(
                        (value) => {
                            if (value) {
                                resolve(value);
                            } else {
                                reject(new Error(t("compressionError")));
                            }
                        },
                        "image/jpeg",
                        selectedQuality
                    );
                });

                const outputUrl = URL.createObjectURL(blob);

                setResult(outputUrl);
                setResultSize(blob.size);
            } finally {
                URL.revokeObjectURL(imageUrl);
            }
        } catch (err) {
            setError(
                err instanceof Error ? err.message : t("unknownError")
            );
        } finally {
            setProcessing(false);
        }
    }

    function handleFile(selectedFile?: File) {
        if (!selectedFile) return;

        if (!selectedFile.type.startsWith("image/")) {
            setError(t("invalidImage"));
            return;
        }

        if (
            !["image/jpeg", "image/png", "image/webp"].includes(
                selectedFile.type
            )
        ) {
            setError(t("unsupportedFormat"));
            return;
        }

        if (selectedFile.size > 20 * 1024 * 1024) {
            setError(t("fileTooLarge"));
            return;
        }

        setFile(selectedFile);
        setPreview(URL.createObjectURL(selectedFile));
        setResult("");
        setResultSize(0);
        setError("");

        compressImage(selectedFile, quality);
    }

    function handleQualityChange(value: number) {
        setQuality(value);

        if (file) {
            setResult("");
            setResultSize(0);
            compressImage(file, value);
        }
    }

    function downloadImage() {
        if (!result || !file) return;

        const link = document.createElement("a");
        link.href = result;
        link.download = `${file.name.replace(/\.[^.]+$/, "")}-compressed.jpg`;
        link.click();
    }

    function clearAll() {
        setFile(null);
        setPreview("");
        setResult("");
        setResultSize(0);
        setError("");

        if (inputRef.current) {
            inputRef.current.value = "";
        }
    }

    const savedPercent =
        file && resultSize > 0
            ? Math.max(0, ((file.size - resultSize) / file.size) * 100)
            : 0;

    return (
        <section className="space-y-6 text-slate-900 dark:text-slate-100">
            {/* Image Upload */}
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) =>
                        handleFile(event.target.files?.[0])
                    }
                    className="hidden"
                />

                <div className="mb-4 text-4xl" aria-hidden="true">
                    🖼️
                </div>

                <p className="mb-3 text-slate-600 dark:text-slate-300">
                    {t("uploadDescription")}
                </p>

                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700"
                >
                    {t("chooseImage")}
                </button>
            </div>

            {file && (
                <>
                    {/* Quality Control */}
                    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex justify-between gap-4">
                            <label
                                htmlFor="image-quality"
                                className="font-semibold text-slate-900 dark:text-slate-100"
                            >
                                {t("imageQuality")}
                            </label>

                            <span className="font-semibold text-blue-600 dark:text-blue-400">
                                {Math.round(quality * 100)}%
                            </span>
                        </div>

                        <input
                            id="image-quality"
                            type="range"
                            min="0.1"
                            max="1"
                            step="0.05"
                            value={quality}
                            onChange={(event) =>
                                handleQualityChange(Number(event.target.value))
                            }
                            className="w-full accent-blue-600"
                        />

                        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span>{t("smallerFile")}</span>
                            <span>{t("higherQuality")}</span>
                        </div>
                    </section>

                    {/* Image Previews */}
                    <div className="grid gap-5 md:grid-cols-2">
                        <section className="space-y-3">
                            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                                {t("originalImage")}
                            </h3>

                            {preview && (
                                <div className="flex min-h-48 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-800 dark:bg-slate-950">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={preview}
                                        alt={t("originalAlt")}
                                        className="max-h-64 w-full rounded-lg object-contain"
                                    />
                                </div>
                            )}

                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                {t("size")}: {(file.size / 1024).toFixed(1)} KB
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                                {t("compressedImage")}
                            </h3>

                            <div className="flex min-h-48 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-800 dark:bg-slate-950">
                                {result ? (
                                    <>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={result}
                                            alt={t("compressedAlt")}
                                            className="max-h-64 w-full rounded-lg object-contain"
                                        />
                                    </>
                                ) : (
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        {processing
                                            ? t("processing")
                                            : t("waitingResult")}
                                    </p>
                                )}
                            </div>

                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                {processing
                                    ? t("processing")
                                    : result
                                        ? `${t("size")}: ${(resultSize / 1024).toFixed(1)} KB`
                                        : t("waitingResult")}
                            </p>
                        </section>
                    </div>

                    {/* Compression Result */}
                    {result && !processing && (
                        <div
                            role="status"
                            className="rounded-xl border border-green-200 bg-green-50 p-4 text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-200"
                        >
                            {t("savedMessage", {
                                percent: savedPercent.toFixed(1),
                            })}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={downloadImage}
                            disabled={!result || processing}
                            className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {t("downloadImage")}
                        </button>

                        <button
                            type="button"
                            onClick={clearAll}
                            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            {t("clear")}
                        </button>
                    </div>
                </>
            )}

            {/* Error */}
            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
                >
                    {error}
                </div>
            )}
        </section>
    );
}
