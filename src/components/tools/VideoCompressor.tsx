"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import { useWorkspace } from "@/components/workspace/useWorkspace";
import { createFileResource } from "@/lib/workspace/file-manager";
import type { FileResource } from "@/lib/workspace/types";
import WorkspaceFileManager from "@/components/workspace/WorkspaceFileManager";
import JSZip from "jszip";

type VideoMetadata = {
    duration: number;
    width: number;
    height: number;
};

type Preset = "high" | "balanced" | "small";

export default function VideoCompressor() {
    const t = useTranslations("tools.videoCompressor");
    const { resources, addResource } = useWorkspace();
    const [selectedResourceId, setSelectedResourceId] =
        useState<string | null>(null);

    const [selectedResourceIds, setSelectedResourceIds] =
        useState<string[]>([]);

    const [batchResults, setBatchResults] = useState<
        {
            id: string;
            name: string;
            url: string;
            originalSize: number;
            size: number;
            status: "completed" | "error";
            error?: string;
        }[]
    >([]);
    const [batchProgress, setBatchProgress] = useState(0);
    const [batchStatus, setBatchStatus] = useState("");

    const selectedResource = resources.find(
        (resource): resource is FileResource =>
            resource.id === selectedResourceId &&
            resource.type === "file"
    );
    const selectedResources = resources.filter(
        (resource): resource is FileResource =>
            selectedResourceIds.includes(resource.id) &&
            resource.type === "file" &&
            resource.mimeType.startsWith("video/")
    );
    const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
    const [preset, setPreset] = useState<Preset>("balanced");
    const [resolution, setResolution] = useState("original");
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState("");
    const [error, setError] = useState("");
    const [outputUrl, setOutputUrl] = useState("");
    const [outputSize, setOutputSize] = useState(0);

    const inputRef = useRef<HTMLInputElement>(null);
    const ffmpegRef = useRef<FFmpeg | null>(null);

    useEffect(() => {
        return () => {
            if (outputUrl) {
                URL.revokeObjectURL(outputUrl);
            }
        };
    }, [outputUrl]);

    function handleFile(selectedFile?: File) {
        if (!selectedFile) return;

        if (!selectedFile.type.startsWith("video/")) {
            setError(t("invalidFile"));
            return;
        }

        const resource = createFileResource(selectedFile);

        addResource(resource);

        setSelectedResourceId(resource.id);
        setSelectedResourceIds([resource.id]);
        setBatchResults([]);

        setMetadata(null);
        setOutputUrl("");
        setOutputSize(0);
        setProgress(0);
        setError("");
        setStatus("");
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
        if (!Number.isFinite(seconds)) return "--";

        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = Math.floor(seconds % 60);

        const formattedMinutes = String(minutes).padStart(2, "0");
        const formattedSeconds = String(remainingSeconds).padStart(2, "0");

        return hours > 0
            ? `${hours}:${formattedMinutes}:${formattedSeconds}`
            : `${minutes}:${formattedSeconds}`;
    }

    function formatFileSize(bytes: number) {
        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }
    function calculateSavings(originalSize: number, compressedSize: number) {
        if (originalSize <= 0) return 0;

        return Math.round(
            ((originalSize - compressedSize) / originalSize) * 100
        );
    }
    async function downloadAll() {
        const completedResults = batchResults.filter(
            (result) => result.status === "completed" && result.url
        );

        if (completedResults.length === 0) return;

        try {
            const zip = new JSZip();

            for (const result of completedResults) {
                const response = await fetch(result.url);

                if (!response.ok) {
                    throw new Error(t("fileReadError", { name: result.name }));
                }

                const blob = await response.blob();
                zip.file(result.name, blob);
            }

            const zipBlob = await zip.generateAsync({
                type: "blob",
            });

            const downloadUrl = URL.createObjectURL(zipBlob);
            const link = document.createElement("a");

            link.href = downloadUrl;
            link.download = "compressed-videos.zip";
            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error("Download All failed:", error);
            setError(
                error instanceof Error
                    ? error.message
                    : t("zipError")
            );
        }
    }

    async function loadFFmpeg() {
        if (ffmpegRef.current?.loaded) {
            return ffmpegRef.current;
        }

        const ffmpeg = new FFmpeg();

        ffmpeg.on("progress", ({ progress }) => {
            setProgress(Math.min(99, Math.round(progress * 100)));
        });

        setStatus(t("loadingEngine"));

        const basePath = window.location.pathname.startsWith(
            "/you-may-need-it"
        )
            ? "/you-may-need-it"
            : "";

        const baseURL = `${window.location.origin}${basePath}/ffmpeg`;

        await ffmpeg.load({
            coreURL: await toBlobURL(
                `${baseURL}/ffmpeg-core.js`,
                "text/javascript"
            ),
            wasmURL: await toBlobURL(
                `${baseURL}/ffmpeg-core.wasm`,
                "application/wasm"
            ),
        });

        ffmpegRef.current = ffmpeg;

        return ffmpeg;
    }


    async function compressVideo() {
        if (!selectedResource || !metadata || loading) return;

        if (selectedResource.size > 500 * 1024 * 1024) {
            setError(t("fileTooLarge"));
            return;
        }

        setLoading(true);
        setProgress(0);
        setError("");
        setOutputUrl("");
        setStatus(t("preparing"));

        let ffmpeg: FFmpeg | null = null;

        const inputName = "input-video";
        const outputName = "compressed-video.mp4";

        try {
            ffmpeg = await loadFFmpeg();

            setStatus(t("compressing"));

            await ffmpeg.writeFile(
                inputName,
                await fetchFile(selectedResource.file)
            );

            const crf = {
                high: "20",
                balanced: "26",
                small: "32",
            }[preset];

            const args = [
                "-i",
                inputName,
                "-c:v",
                "libx264",
                "-preset",
                "ultrafast",
                "-crf",
                crf,
                "-c:a",
                "aac",
                "-b:a",
                "128k",
            ];

            if (resolution !== "original") {
                args.push("-vf", `scale=-2:${resolution}`);
            }

            args.push("-movflags", "+faststart", outputName);

            await ffmpeg.exec(args);

            const data = await ffmpeg.readFile(outputName);

            if (!(data instanceof Uint8Array)) {
                throw new Error(t("unableToRead"));
            }

            const blob = new Blob([data.buffer as ArrayBuffer], {
                type: "video/mp4",
            });

            const newUrl = URL.createObjectURL(blob);

            setOutputUrl(newUrl);
            setOutputSize(blob.size);
            setProgress(100);
            setStatus(t("completed"));

        } catch (err) {
            console.error("Video compression error:", err);
            setError(t("compressionError"));
            setStatus("");

        } finally {
            if (ffmpeg) {
                try {
                    await ffmpeg.deleteFile(inputName);
                } catch {
                    // Temporary input file may not exist.
                }

                try {
                    await ffmpeg.deleteFile(outputName);
                } catch {
                    // Temporary output file may not exist.
                }
            }

            setLoading(false);
        }
    }


    async function compressSelectedVideos() {
        if (selectedResources.length === 0 || loading) return;

        const videos = [...selectedResources];

        setLoading(true);
        setBatchProgress(0);
        setBatchStatus(t("batchPreparing"));
        setBatchResults([]);
        setError("");
        setProgress(0);

        let ffmpeg: FFmpeg | null = null;
        const results: typeof batchResults = [];

        try {
            ffmpeg = await loadFFmpeg();

            const crf = {
                high: "20",
                balanced: "26",
                small: "32",
            }[preset];

            for (let index = 0; index < videos.length; index++) {
                const video = videos[index];

                const inputName = `batch-input-${index}.mp4`;
                const outputName = `batch-output-${index}.mp4`;

                setBatchStatus(
                    t("batchCompressing", {
                        current: index + 1,
                        total: videos.length,
                        name: video.name,
                    })
                );
                setProgress(0);

                try {
                    if (video.size > 500 * 1024 * 1024) {
                        throw new Error(t("fileTooLarge"));
                    }

                    await ffmpeg.writeFile(
                        inputName,
                        await fetchFile(video.file)
                    );

                    const args = [
                        "-i",
                        inputName,
                        "-c:v",
                        "libx264",
                        "-preset",
                        "ultrafast",
                        "-crf",
                        crf,
                        "-c:a",
                        "aac",
                        "-b:a",
                        "128k",
                    ];

                    if (resolution !== "original") {
                        args.push("-vf", `scale=-2:${resolution}`);
                    }

                    args.push("-movflags", "+faststart", outputName);

                    await ffmpeg.exec(args);

                    const data = await ffmpeg.readFile(outputName);

                    if (!(data instanceof Uint8Array)) {
                        throw new Error(t("unableToRead"));
                    }

                    const blob = new Blob([data.buffer as ArrayBuffer], {
                        type: "video/mp4",
                    });

                    const baseName = video.name.replace(/\.[^/.]+$/, "");
                    const outputFile = new File(
                        [blob],
                        `${baseName}-compressed.mp4`,
                        { type: "video/mp4" }
                    );

                    const outputResource = createFileResource(outputFile);

                    addResource(outputResource);

                    results.push({
                        id: outputResource.id,
                        name: outputResource.name,
                        url: outputResource.url,
                        originalSize: video.size,
                        size: outputResource.size,
                        status: "completed",
                    });
                } catch (fileError) {
                    console.error(
                        `Failed to compress ${video.name}:`,
                        fileError
                    );

                    results.push({
                        id: video.id,
                        name: video.name,
                        url: "",
                        originalSize: video.size,
                        size: 0,
                        status: "error",
                        error:
                            fileError instanceof Error
                                ? fileError.message
                                : t("batchFileError"),
                    });
                } finally {
                    // Clean up temporary input file
                    try {
                        await ffmpeg.deleteFile(inputName);
                    } catch {
                        // Input file may not exist.
                    }

                    // Clean up temporary output file
                    try {
                        await ffmpeg.deleteFile(outputName);
                    } catch {
                        // Output file may not exist.
                    }
                }

                setBatchResults([...results]);
                setBatchProgress(
                    Math.round(((index + 1) / videos.length) * 100)
                );
            }

            setBatchStatus(t("batchCompleted"));
        } catch (err) {
            console.error("Batch compression error:", err);
            setBatchStatus("");
            setError(t("compressionError"));
        } finally {
            setLoading(false);
            setProgress(0);
        }
    }


    function clearAll() {
        // Clear selected files
        setSelectedResourceId(null);
        setSelectedResourceIds([]);

        // Clear video metadata
        setMetadata(null);

        // Clear single compression result
        setOutputUrl("");
        setOutputSize(0);
        setProgress(0);
        setStatus("");

        // Clear batch compression results
        setBatchResults([]);
        setBatchProgress(0);
        setBatchStatus("");

        // Clear errors
        setError("");

        // Reset file input
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    }

    return (
        <section className="space-y-6 text-slate-900 dark:text-slate-100">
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
                    🎞️
                </div>

                <p className="mb-3 text-slate-600 dark:text-slate-300">
                    {t("uploadDescription")}
                </p>

                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={loading}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                    {t("chooseVideo")}
                </button>
            </div>

            {/* Workspace Files */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <WorkspaceFileManager
                    selectableMimePrefix="video/"
                    selectedResourceIds={selectedResourceIds}
                    onSelectionChange={(ids) => {
                        setSelectedResourceIds(ids);
                        setSelectedResourceId(ids[0] ?? null);

                        setMetadata(null);
                        setOutputUrl("");
                        setOutputSize(0);
                        setProgress(0);
                        setStatus("");
                        setError("");
                        setBatchResults([]);

                        if (inputRef.current) {
                            inputRef.current.value = "";
                        }
                    }}
                />

                {selectedResources.length > 0 && (
                    <p className="mt-3 text-sm font-medium text-blue-600 dark:text-blue-400">
                        {t("selectedVideos", { count: selectedResources.length })}
                    </p>
                )}
            </div>

            {selectedResource && (
                <video
                    src={selectedResource.url}
                    preload="metadata"
                    onLoadedMetadata={handleMetadataLoaded}
                    onError={() => setError(t("invalidFile"))}
                    className="hidden"
                />
            )}

            {selectedResource && (
                <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <div>
                        <h3 className="font-semibold">{t("fileName")}</h3>
                        <p className="mt-1 break-all text-sm text-slate-600 dark:text-slate-300">
                            {selectedResource.name}
                        </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <InfoItem
                            label={t("fileSize")}
                            value={formatFileSize(selectedResource.size)}
                        />
                        <InfoItem
                            label={t("duration")}
                            value={
                                metadata
                                    ? formatDuration(metadata.duration)
                                    : "--"
                            }
                        />
                        <InfoItem
                            label={t("resolution")}
                            value={
                                metadata
                                    ? `${metadata.width} × ${metadata.height} px`
                                    : "--"
                            }
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">
                            {t("preset")}
                        </label>

                        <select
                            value={preset}
                            onChange={(event) =>
                                setPreset(event.target.value as Preset)
                            }
                            disabled={loading}
                            className="w-full rounded-lg border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-800"
                        >
                            <option value="high">{t("highQuality")}</option>
                            <option value="balanced">{t("balanced")}</option>
                            <option value="small">{t("smallSize")}</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">
                            {t("resolution")}
                        </label>

                        <select
                            value={resolution}
                            onChange={(event) =>
                                setResolution(event.target.value)
                            }
                            disabled={loading}
                            className="w-full rounded-lg border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-800"
                        >
                            <option value="original">{t("original")}</option>
                            <option value="1080">{t("1080p")}</option>
                            <option value="720">{t("720p")}</option>
                            <option value="480">{t("480p")}</option>
                        </select>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={compressVideo}
                            disabled={loading || !metadata}
                            className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? t("compressing") : t("compress")}
                        </button>
                        {selectedResources.length > 0 && (
                            <button
                                type="button"
                                onClick={compressSelectedVideos}
                                disabled={loading}
                                className="rounded-lg bg-purple-600 px-5 py-2.5 font-medium text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading
                                    ? t("processing")
                                    : t("compressSelected", { count: selectedResources.length })}
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={clearAll}
                            disabled={loading}
                            className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                        >
                            {t("clear")}
                        </button>
                    </div>

                    {loading && (
                        <div className="space-y-2">
                            <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                                <div
                                    className="h-full rounded-full bg-blue-600 transition-all"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                {status} ({progress}%)
                            </p>
                        </div>
                    )}

                    {status && !loading && (
                        <p className="text-sm text-green-600 dark:text-green-400">
                            {status}
                        </p>
                    )}

                    {outputUrl && (
                        <div className="space-y-3 rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
                            <h3 className="font-semibold">
                                {t("result")}
                            </h3>

                            <p className="text-sm">
                                {t("outputSize")}: {formatFileSize(outputSize)}
                            </p>

                            <a
                                href={outputUrl}
                                download="compressed-video.mp4"
                                className="inline-block rounded-lg bg-green-600 px-5 py-2.5 font-medium text-white transition hover:bg-green-700"
                            >
                                {t("download")}
                            </a>
                        </div>
                    )}
                </div>
            )}
            {batchStatus && (
                <div className="space-y-2 rounded-xl border border-purple-200 bg-purple-50 p-4 dark:border-purple-900 dark:bg-purple-950">
                    <p className="font-medium text-purple-800 dark:text-purple-200">
                        {batchStatus}
                    </p>

                    <div className="h-3 overflow-hidden rounded-full bg-purple-200 dark:bg-purple-900">
                        <div
                            className="h-full rounded-full bg-purple-600 transition-all"
                            style={{ width: `${batchProgress}%` }}
                        />
                    </div>

                    <p className="text-sm text-purple-700 dark:text-purple-300">
                        {t("batchProgress", { progress: batchProgress })}
                    </p>
                </div>
            )}
            {batchResults.length > 0 && (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <h3 className="font-semibold">
                        {t("batchResults")}
                    </h3>
                    {batchResults.some((result) => result.status === "completed") && (
                        <button
                            onClick={downloadAll}
                            disabled={loading}
                            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {t("downloadAll")}
                        </button>
                    )}
                    {batchResults.map((result) => (
                        <div
                            key={result.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800"
                        >
                            <div className="min-w-0">
                                <p className="break-all text-sm font-medium">
                                    {result.name}
                                </p>

                                {result.status === "completed" ? (
                                    <div className="space-y-1 text-xs">
                                        <p className="text-green-600 dark:text-green-400">
                                            {t("completed")}
                                        </p>

                                        <p className="text-slate-600 dark:text-slate-300">
                                            {t("originalSize")}: {formatFileSize(result.originalSize)}
                                        </p>

                                        <p className="text-slate-600 dark:text-slate-300">
                                            {t("compressedSize")}: {formatFileSize(result.size)}
                                        </p>

                                        <p className="font-semibold text-green-600 dark:text-green-400">
                                            {t("saved")}: {calculateSavings(result.originalSize, result.size)}%
                                        </p>
                                    </div>
                                ) : (
                                    <p className="text-xs text-red-600 dark:text-red-400">
                                        {t("failed")}: {result.error}
                                    </p>
                                )}
                            </div>

                            {result.status === "completed" && (
                                <a
                                    href={result.url}
                                    download={result.name}
                                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                                >
                                    {t("download")}
                                </a>
                            )}
                        </div>
                    ))}
                </div>
            )}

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

function InfoItem({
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
            <p className="mt-1 break-all font-semibold">{value}</p>
        </div>
    );
}