"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import YouTubePreview from "@/components/tools/YouTubePreview";
import VideoMetadataViewer from "@/components/tools/VideoMetadataViewer";
import VideoCompressor from "@/components/tools/VideoCompressor";
import VideoConverter from "@/components/tools/VideoConverter";

type TabId = "youtube" | "information" | "compress" | "convert";

const tabs: { id: TabId; icon: string }[] = [
    { id: "youtube", icon: "▶" },
    { id: "information", icon: "ⓘ" },
    { id: "compress", icon: "⇩" },
    { id: "convert", icon: "⇄" },
];

type MediaStudioProps = {
    initialTab?: TabId;
};

export default function MediaStudio({
    initialTab = "youtube",
}: MediaStudioProps) {
    const t = useTranslations("studios.media");
    const [activeTab, setActiveTab] = useState<TabId>(initialTab);

    return (
        <div className="space-y-6">
            <header>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {t("title")}
                </h2>

                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    {t("description")}
                </p>
            </header>

            <div
                role="tablist"
                aria-label={t("title")}
                className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-2 dark:bg-slate-800 sm:grid-cols-4"
            >
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        id={`media-tab-${tab.id}`}
                        aria-selected={activeTab === tab.id}
                        aria-controls={`media-panel-${tab.id}`}
                        onClick={() => setActiveTab(tab.id)}
                        className={`rounded-lg px-3 py-3 text-sm font-medium transition-colors ${activeTab === tab.id
                            ? "bg-white text-blue-700 shadow-sm dark:bg-slate-700 dark:text-blue-300"
                            : "text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-700"
                            }`}
                    >
                        <span className="mr-2" aria-hidden="true">
                            {tab.icon}
                        </span>
                        {t(tab.id)}
                    </button>
                ))}
            </div>

            <div
                id="media-panel-youtube"
                role="tabpanel"
                aria-labelledby="media-tab-youtube"
                hidden={activeTab !== "youtube"}
            >
                <YouTubePreview />
            </div>

            <div
                id="media-panel-information"
                role="tabpanel"
                aria-labelledby="media-tab-information"
                hidden={activeTab !== "information"}
            >
                <VideoMetadataViewer />
            </div>

            <div
                id="media-panel-compress"
                role="tabpanel"
                aria-labelledby="media-tab-compress"
                hidden={activeTab !== "compress"}
            >
                <VideoCompressor />
            </div>

            <div
                id="media-panel-convert"
                role="tabpanel"
                aria-labelledby="media-tab-convert"
                hidden={activeTab !== "convert"}
            >
                <VideoConverter />
            </div>
        </div>
    );
}