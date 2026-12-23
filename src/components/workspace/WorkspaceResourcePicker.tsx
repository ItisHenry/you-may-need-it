
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { useWorkspace } from "./useWorkspace";
import type { FileResource, ResourceId } from "@/lib/workspace/types";

type WorkspaceResourcePickerProps = {
    selectedResourceId?: ResourceId | null;
    onSelect: (resource: FileResource) => void;
    selectionMode?: "single" | "multiple";
    onSelectMany?: (resources: FileResource[]) => void;
};

export default function WorkspaceResourcePicker({
    selectedResourceId,
    onSelect,
    selectionMode = "single",
    onSelectMany,
}: WorkspaceResourcePickerProps) {
    const t = useTranslations("WorkspaceResourcePicker");
    const { resources } = useWorkspace();

    const [pendingIds, setPendingIds] = useState<ResourceId[]>([]);

    const fileResources = resources.filter(
        (resource): resource is FileResource =>
            resource.type === "file"
    );

    function formatFileSize(bytes: number) {
        if (bytes < 1024) {
            return `${bytes} B`;
        }

        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    function togglePendingSelection(id: ResourceId) {
        setPendingIds((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id]
        );
    }

    function toggleSelectAll() {
        if (pendingIds.length === fileResources.length) {
            setPendingIds([]);
        } else {
            setPendingIds(fileResources.map((resource) => resource.id));
        }
    }

    function confirmSelection() {
        if (!onSelectMany) return;

        const selectedResources = fileResources.filter((resource) =>
            pendingIds.includes(resource.id)
        );

        onSelectMany(selectedResources);
    }

    const allSelected =
        fileResources.length > 0 &&
        pendingIds.length === fileResources.length;

    return (
        <section className="space-y-3">
            <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    {t("title")}
                </h3>

                <p className="text-sm text-slate-500 dark:text-slate-400">
                    {selectionMode === "multiple"
                        ? t("multipleDescription")
                        : t("singleDescription")}
                </p>
            </div>

            {fileResources.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 p-5 text-center dark:border-slate-700">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        {t("empty")}
                    </p>
                </div>
            ) : (
                <>
                    {selectionMode === "multiple" && (
                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                <input
                                    type="checkbox"
                                    checked={allSelected}
                                    onChange={toggleSelectAll}
                                />
                                {t("selectAll")}
                            </label>

                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                {t("selected", {
                                    count: pendingIds.length,
                                })}
                            </span>
                        </div>
                    )}

                    <div className="space-y-2">
                        {fileResources.map((resource) => {
                            const isSelected =
                                selectionMode === "single"
                                    ? resource.id === selectedResourceId
                                    : pendingIds.includes(resource.id);

                            return (
                                <button
                                    key={resource.id}
                                    type="button"
                                    onClick={() => {
                                        if (selectionMode === "single") {
                                            onSelect(resource);
                                        } else {
                                            togglePendingSelection(resource.id);
                                        }
                                    }}
                                    aria-pressed={isSelected}
                                    className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition ${isSelected
                                        ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                                        : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                                        }`}
                                >
                                    {selectionMode === "multiple" && (
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            readOnly
                                            tabIndex={-1}
                                        />
                                    )}

                                    <span className="text-2xl" aria-hidden="true">
                                        🎬
                                    </span>

                                    <span className="min-w-0 flex-1">
                                        <span className="block break-all text-sm font-medium text-slate-900 dark:text-slate-100">
                                            {resource.name}
                                        </span>

                                        <span className="block text-xs text-slate-500 dark:text-slate-400">
                                            {formatFileSize(resource.size)}
                                        </span>
                                    </span>

                                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                                        {isSelected
                                            ? t("selectedLabel")
                                            : selectionMode === "single"
                                                ? t("choose")
                                                : t("select")}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {selectionMode === "multiple" && (
                        <button
                            type="button"
                            onClick={confirmSelection}
                            disabled={
                                pendingIds.length === 0 || !onSelectMany
                            }
                            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {t("useSelected", {
                                count: pendingIds.length,
                            })}
                        </button>
                    )}
                </>
            )}
        </section>
    );
}
