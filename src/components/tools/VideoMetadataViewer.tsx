"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

type VideoMetadata = {
    duration: number;
    width: number;
    height: number;
};

export default function VideoMetadataViewer() {
    const t = useTranslations("tools.videoMetadataViewer");

    const [file, setFile] = useState<File | null>(null);
    const [videoUrl, setVideoUrl] = useState("");
    const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
    const [error, setError] = useState("");

    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        return () => {
            if (videoUrl) {
                URL.revokeObjectURL(videoUrl);
            }
        };
    }, [videoUrl]);

    function handleFile(selectedFile?: File) {
        if (!selectedFile) return;

        if (!selectedFile.type.startsWith("video/")) {
            setError(t("unknown"));
            return;
        }

        const newUrl = URL.createObjectURL(selectedFile);

        setFile(selectedFile);
        setVideoUrl(newUrl);
        setMetadata(null);
        setError("");
    }

    function handleMetadataLoaded(
        event: React.SyntheticEvent<HTMLVideoElement>
    ) {
        const video = event.currentTarget;

        setMetadata({
            duration: video.duration,
            width: video.videoWidth,
            height: video.videoHeight,
        });
    }

    function formatDuration(seconds: number) {
        if (!Number.isFinite(seconds)) return t("unknown");

        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = Math.floor(seconds % 60);

        const formattedSeconds = String(remainingSeconds).padStart(2, "0");
        const formattedMinutes = String(minutes).padStart(2, "0");

        if (hours > 0) {
            return `${hours}:${formattedMinutes}:${formattedSeconds}`;
        }

        return `${minutes}:${formattedSeconds}`;
    }

    function formatFileSize(bytes: number) {
        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    function clearAll() {
        setFile(null);
        setVideoUrl("");
        setMetadata(null);
        setError("");

        if (inputRef.current) {
            inputRef.current.value = "";
        }
    }

    return (
        <section className="space-y-6 text-slate-900 dark:text-slate-100">
            {/* Video Upload */}
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
                <input
                    ref={inputRef}
                    type="file"
                    accept="video/*"
                    onChange={(event) =>
                        handleFile(event.target.files?.[0])
                    }
                    className="hidden"
                />

                <div className="mb-4 text-4xl" aria-hidden="true">
                    🎬
                </div>

                <p className="mb-3 text-slate-600 dark:text-slate-300">
                    {t("uploadDescription")}
                </p>

                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700"
                >
                    {t("chooseVideo")}
                </button>
            </div>

            {/* Hidden Video Element */}
            {videoUrl && (
                <video
                    src={videoUrl}
                    preload="metadata"
                    onLoadedMetadata={handleMetadataLoaded}
                    onError={() => setError(t("unknown"))}
                    className="hidden"
                />
            )}

            {/* Video Information */}
            {file && (
                <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <h3 className="text-lg font-semibold">
                        {t("fileName")}
                    </h3>

                    <p className="break-all text-sm text-slate-600 dark:text-slate-300">
                        {file.name}
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <MetadataItem
                            label={t("fileType")}
                            value={file.type || t("unknown")}
                        />

                        <MetadataItem
                            label={t("fileSize")}
                            value={formatFileSize(file.size)}
                        />

                        <MetadataItem
                            label={t("duration")}
                            value={
                                metadata
                                    ? formatDuration(metadata.duration)
                                    : t("unknown")
                            }
                        />

                        <MetadataItem
                            label={t("resolution")}
                            value={
                                metadata
                                    ? `${metadata.width} × ${metadata.height} px`
                                    : t("unknown")
                            }
                        />
                    </div>

                    <button
                        type="button"
                        onClick={clearAll}
                        className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        {t("clear")}
                    </button>
                </section>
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

function MetadataItem({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">
                {label}
            </p>

            <p className="mt-1 break-all font-semibold">
                {value}
            </p>
        </div>
    );
}