"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

type OutputFormat = "mp4" | "mp3";

export default function VideoConverter() {
    const t = useTranslations("tools.videoConverter");

    const [file, setFile] = useState<File | null>(null);
    const [videoUrl, setVideoUrl] = useState("");
    const [format, setFormat] = useState<OutputFormat>("mp4");
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState("");
    const [error, setError] = useState("");
    const [outputUrl, setOutputUrl] = useState("");
    const [outputSize, setOutputSize] = useState(0);

    const inputRef = useRef<HTMLInputElement>(null);
    const [youtubeUrl, setYoutubeUrl] = useState("");
    const [youtubeId, setYoutubeId] = useState("");
    const ffmpegRef = useRef<FFmpeg | null>(null);

    useEffect(() => {
        return () => {
            if (videoUrl) URL.revokeObjectURL(videoUrl);
            if (outputUrl) URL.revokeObjectURL(outputUrl);
        };
    }, [videoUrl, outputUrl]);

    function analyzeYouTubeUrl() {
        setError("");
        setYoutubeId("");

        const trimmedUrl = youtubeUrl.trim();

        try {
            const url = new URL(trimmedUrl);
            let videoId = "";

            if (url.hostname === "youtu.be") {
                videoId = url.pathname.slice(1).split("/")[0];
            } else if (
                url.hostname === "youtube.com" ||
                url.hostname === "www.youtube.com" ||
                url.hostname === "m.youtube.com"
            ) {
                if (url.pathname === "/watch") {
                    videoId = url.searchParams.get("v") || "";
                } else if (url.pathname.startsWith("/embed/")) {
                    videoId = url.pathname.split("/")[2] || "";
                } else if (url.pathname.startsWith("/shorts/")) {
                    videoId = url.pathname.split("/")[2] || "";
                }
            }

            if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
                setError(t("invalidUrl"));
                return;
            }

            setYoutubeId(videoId);
        } catch {
            setError(t("invalidUrl"));
        }
    }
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
        setOutputUrl("");
        setOutputSize(0);
        setProgress(0);
        setStatus("");
        setError("");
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

    async function convertVideo() {
        if (!file) return;

        if (file.size > 500 * 1024 * 1024) {
            setError(t("fileTooLarge"));
            return;
        }

        setLoading(true);
        setProgress(0);
        setError("");
        setOutputUrl("");
        setOutputSize(0);
        setStatus(t("preparing"));

        let ffmpeg: FFmpeg | null = null;

        const inputName = "input-video";
        const outputName =
            format === "mp4" ? "converted-video.mp4" : "converted-audio.mp3";

        try {
            ffmpeg = await loadFFmpeg();

            await ffmpeg.writeFile(inputName, await fetchFile(file));

            setStatus(t("converting"));

            const args =
                format === "mp4"
                    ? [
                        "-i",
                        inputName,
                        "-c:v",
                        "libx264",
                        "-preset",
                        "ultrafast",
                        "-crf",
                        "23",
                        "-c:a",
                        "aac",
                        "-b:a",
                        "128k",
                        "-movflags",
                        "+faststart",
                        outputName,
                    ]
                    : [
                        "-i",
                        inputName,
                        "-vn",
                        "-c:a",
                        "libmp3lame",
                        "-b:a",
                        "192k",
                        outputName,
                    ];

            await ffmpeg.exec(args);

            const data = await ffmpeg.readFile(outputName);

            if (!(data instanceof Uint8Array)) {
                throw new Error("Unable to read converted file.");
            }

            const mimeType =
                format === "mp4" ? "video/mp4" : "audio/mpeg";

            const blob = new Blob(
                [data.buffer as ArrayBuffer],
                { type: mimeType }
            );

            const newUrl = URL.createObjectURL(blob);

            setOutputUrl(newUrl);
            setOutputSize(blob.size);
            setProgress(100);
            setStatus(t("completed"));

        } catch (err) {
            console.error("Video conversion error:", err);
            setError(t("conversionError"));
            setStatus("");
        } finally {
            if (ffmpeg?.loaded) {
                try {
                    await ffmpeg.deleteFile(inputName);
                    await ffmpeg.deleteFile(outputName);
                } catch {
                    // Ignore temporary file cleanup errors.
                }
            }

            setLoading(false);
        }
    }

    function clearAll() {
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        if (outputUrl) URL.revokeObjectURL(outputUrl);

        setFile(null);
        setVideoUrl("");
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
            {/* YouTube URL Preview */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">

                <div>
                    <label className="mb-2 block font-semibold">
                        {t("youtubeUrl")}
                    </label>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                            type="url"
                            value={youtubeUrl}
                            onChange={(event) => {
                                setYoutubeUrl(event.target.value);
                                setYoutubeId("");
                                setError("");
                            }}
                            placeholder={t("urlPlaceholder")}
                            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white p-3 text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />

                        <button
                            type="button"
                            onClick={analyzeYouTubeUrl}
                            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
                        >
                            {t("analyze")}
                        </button>
                    </div>
                </div>

                {youtubeId && (
                    <div className="space-y-3">
                        <h3 className="font-semibold">
                            {t("preview")}
                        </h3>

                        <div className="aspect-video overflow-hidden rounded-xl bg-black">
                            <iframe
                                src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
                                title="YouTube video preview"
                                className="h-full w-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                referrerPolicy="strict-origin-when-cross-origin"
                            />
                        </div>

                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            {t("sourceNotice")}
                        </p>
                    </div>
                )}

            </div>

            {/* Upload */}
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
                    🔄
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

            {/* Selected file */}
            {file && (
                <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">

                    <div>
                        <h3 className="font-semibold">
                            {t("fileName")}
                        </h3>

                        <p className="mt-1 break-all text-sm text-slate-600 dark:text-slate-300">
                            {file.name}
                        </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            {t("fileSize")}
                        </p>

                        <p className="mt-1 font-semibold">
                            {formatFileSize(file.size)}
                        </p>
                    </div>

                    {/* Output format */}
                    <div>
                        <label className="mb-2 block font-medium">
                            {t("outputFormat")}
                        </label>

                        <select
                            value={format}
                            onChange={(event) =>
                                setFormat(event.target.value as OutputFormat)
                            }
                            disabled={loading}
                            className="w-full rounded-lg border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-800"
                        >
                            <option value="mp4">
                                {t("mp4")}
                            </option>

                            <option value="mp3">
                                {t("mp3")}
                            </option>
                        </select>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-wrap gap-3">

                        <button
                            type="button"
                            onClick={convertVideo}
                            disabled={loading}
                            className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading
                                ? t("converting")
                                : t("convert")}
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

                    {/* Progress */}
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

                    {/* Status */}
                    {status && !loading && (
                        <p className="text-sm text-green-600 dark:text-green-400">
                            {status}
                        </p>
                    )}

                    {/* Result */}
                    {outputUrl && (
                        <div className="space-y-3 rounded-lg bg-slate-50 p-4 dark:bg-slate-800">

                            <h3 className="font-semibold">
                                {t("result")}
                            </h3>

                            <p className="text-sm">
                                {t("outputSize")}: {formatFileSize(outputSize)}
                            </p>

                            {format === "mp3" && (
                                <audio
                                    src={outputUrl}
                                    controls
                                    className="w-full"
                                />
                            )}

                            <a
                                href={outputUrl}
                                download={
                                    format === "mp4"
                                        ? "converted-video.mp4"
                                        : "converted-audio.mp3"
                                }
                                className="inline-block rounded-lg bg-green-600 px-5 py-2.5 font-medium text-white transition hover:bg-green-700"
                            >
                                {t("download")}
                            </a>

                        </div>
                    )}

                </div>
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