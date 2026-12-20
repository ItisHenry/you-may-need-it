"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

type VideoMetadata = {
    duration: number;
    width: number;
    height: number;
};

type Preset = "high" | "balanced" | "small";

export default function VideoCompressor() {
    const t = useTranslations("tools.videoCompressor");

    const [file, setFile] = useState<File | null>(null);
    const [videoUrl, setVideoUrl] = useState("");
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
            if (videoUrl) URL.revokeObjectURL(videoUrl);
            if (outputUrl) URL.revokeObjectURL(outputUrl);
        };
    }, [videoUrl, outputUrl]);

    function handleFile(selectedFile?: File) {
        if (!selectedFile) return;

        if (!selectedFile.type.startsWith("video/")) {
            setError(t("invalidFile"));
            return;
        }

        if (videoUrl) URL.revokeObjectURL(videoUrl);
        if (outputUrl) URL.revokeObjectURL(outputUrl);

        setFile(selectedFile);
        setVideoUrl(URL.createObjectURL(selectedFile));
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
        if (!file || !metadata) return;

        if (file.size > 500 * 1024 * 1024) {
            setError(t("fileTooLarge"));
            return;
        }

        setLoading(true);
        setProgress(0);
        setError("");
        setOutputUrl("");
        setStatus(t("preparing"));

        let ffmpeg: FFmpeg | null = null;

        try {
            ffmpeg = await loadFFmpeg();

            const inputName = "input-video";
            const outputName = "compressed-video.mp4";

            setStatus(t("compressing"));

            await ffmpeg.writeFile(inputName, await fetchFile(file));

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
                throw new Error("Unable to read compressed video.");
            }

            const blob = new Blob([data.buffer as ArrayBuffer], {
                type: "video/mp4",
            });

            const newUrl = URL.createObjectURL(blob);

            setOutputUrl(newUrl);
            setOutputSize(blob.size);
            setProgress(100);
            setStatus(t("completed"));

            await ffmpeg.deleteFile(inputName);
            await ffmpeg.deleteFile(outputName);
        } catch (err) {
            console.error("Video compression error:", err);
            setError(t("compressionError"));
            setStatus("");
        } finally {
            setLoading(false);
        }
    }

    function clearAll() {
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        if (outputUrl) URL.revokeObjectURL(outputUrl);

        setFile(null);
        setVideoUrl("");
        setMetadata(null);
        setOutputUrl("");
        setOutputSize(0);
        setProgress(0);
        setStatus("");
        setError("");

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

            {videoUrl && (
                <video
                    src={videoUrl}
                    preload="metadata"
                    onLoadedMetadata={handleMetadataLoaded}
                    onError={() => setError(t("invalidFile"))}
                    className="hidden"
                />
            )}

            {file && (
                <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <div>
                        <h3 className="font-semibold">{t("fileName")}</h3>
                        <p className="mt-1 break-all text-sm text-slate-600 dark:text-slate-300">
                            {file.name}
                        </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <InfoItem
                            label={t("fileSize")}
                            value={formatFileSize(file.size)}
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