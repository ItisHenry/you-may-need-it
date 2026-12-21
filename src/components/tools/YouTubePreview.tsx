"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export default function YouTubePreview() {
    const t = useTranslations("tools.youtubePreview");

    const [url, setUrl] = useState("");
    const [videoId, setVideoId] = useState("");
    const [error, setError] = useState("");

    function analyzeUrl() {
        setError("");
        setVideoId("");

        try {
            const parsedUrl = new URL(url.trim());
            let id = "";

            if (parsedUrl.hostname === "youtu.be") {
                id = parsedUrl.pathname.slice(1).split("/")[0];
            } else if (
                [
                    "youtube.com",
                    "www.youtube.com",
                    "m.youtube.com",
                ].includes(parsedUrl.hostname)
            ) {
                if (parsedUrl.pathname === "/watch") {
                    id = parsedUrl.searchParams.get("v") || "";
                } else if (
                    parsedUrl.pathname.startsWith("/embed/") ||
                    parsedUrl.pathname.startsWith("/shorts/")
                ) {
                    id = parsedUrl.pathname.split("/")[2] || "";
                }
            }

            if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) {
                setError(t("invalidUrl"));
                return;
            }

            setVideoId(id);
        } catch {
            setError(t("invalidUrl"));
        }
    }

    return (
        <section className="space-y-5 text-slate-900 dark:text-slate-100">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <label className="mb-2 block font-semibold">
                    {t("youtubeUrl")}
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                        type="url"
                        value={url}
                        onChange={(event) => {
                            setUrl(event.target.value);
                            setVideoId("");
                            setError("");
                        }}
                        placeholder={t("urlPlaceholder")}
                        className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white p-3 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />

                    <button
                        type="button"
                        onClick={analyzeUrl}
                        className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
                    >
                        {t("analyze")}
                    </button>
                </div>

                {error && (
                    <p className="mt-3 text-sm text-red-600">
                        {error}
                    </p>
                )}
            </div>

            {videoId && (
                <div className="space-y-3">
                    <h2 className="font-semibold">
                        {t("preview")}
                    </h2>

                    <div className="aspect-video overflow-hidden rounded-xl bg-black">
                        <iframe
                            src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                            title="YouTube video preview"
                            className="h-full w-full"
                            allowFullScreen
                            referrerPolicy="strict-origin-when-cross-origin"
                        />
                    </div>
                </div>
            )}
        </section>
    );
}