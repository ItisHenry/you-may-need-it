
"use client";

import { useTranslations } from "next-intl";
import { useWorkspace } from "./useWorkspace";
import type { ResourceId } from "@/lib/workspace/types";

type WorkspaceFileManagerProps = {
    selectedResourceIds: ResourceId[];
    onSelectionChange: (ids: ResourceId[]) => void;
    selectableMimePrefix?: string;
};

export default function WorkspaceFileManager({
    selectedResourceIds,
    onSelectionChange,
    selectableMimePrefix,
}: WorkspaceFileManagerProps) {
    const t = useTranslations("WorkspaceFileManager");
    const { resources, removeResource } = useWorkspace();

    const fileResources = resources.filter(
        (resource) => resource.type === "file"
    );

    const selectableResources = fileResources.filter((resource) =>
        selectableMimePrefix
            ? resource.mimeType.startsWith(selectableMimePrefix)
            : true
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

    function toggleSelection(id: ResourceId) {
        const resource = selectableResources.find(
            (item) => item.id === id
        );

        if (!resource) return;

        const nextIds = selectedResourceIds.includes(id)
            ? selectedResourceIds.filter((item) => item !== id)
            : [...selectedResourceIds, id];

        onSelectionChange(nextIds);
    }

    function toggleSelectAll() {
        const allSelected =
            selectableResources.length > 0 &&
            selectableResources.every((resource) =>
                selectedResourceIds.includes(resource.id)
            );

        if (allSelected) {
            const fileIds = new Set(
                selectableResources.map((resource) => resource.id)
            );

            onSelectionChange(
                selectedResourceIds.filter((id) => !fileIds.has(id))
            );
        } else {
            const nextIds = new Set(selectedResourceIds);

            selectableResources.forEach((resource) => {
                nextIds.add(resource.id);
            });

            onSelectionChange(Array.from(nextIds));
        }
    }

    function handleRemoveOne(id: ResourceId) {
        const confirmed = window.confirm(t("confirmRemove"));

        if (!confirmed) return;

        removeResource(id);

        onSelectionChange(
            selectedResourceIds.filter((item) => item !== id)
        );
    }

    const allSelected =
        selectableResources.length > 0 &&
        selectableResources.every((resource) =>
            selectedResourceIds.includes(resource.id)
        );

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {t("title")}
                    </h2>

                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        {t("filesAvailable", {
                            count: fileResources.length,
                        })}
                    </p>
                </div>

                {selectedResourceIds.length > 0 && (
                    <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        {t("selected", {
                            count: selectedResourceIds.length,
                        })}
                    </span>
                )}
            </div>

            {fileResources.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center dark:border-slate-700">
                    <div className="mb-2 text-3xl">📁</div>

                    <p className="font-medium text-slate-700 dark:text-slate-200">
                        {t("emptyTitle")}
                    </p>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {t("emptyDescription")}
                    </p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
                        <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={toggleSelectAll}
                            aria-label={t("selectAllAria")}
                        />

                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                            {selectableMimePrefix
                                ? t("selectAllSupported")
                                : t("selectAll")}
                        </span>
                    </div>

                    <div className="divide-y divide-slate-200 dark:divide-slate-700">
                        {fileResources.map((resource) => {
                            const isSelected =
                                selectedResourceIds.includes(resource.id);

                            const isSupported = selectableResources.some(
                                (item) => item.id === resource.id
                            );

                            return (
                                <div
                                    key={resource.id}
                                    className="flex items-center gap-3 px-4 py-3"
                                >
                                    <input
                                        type="checkbox"
                                        checked={isSelected}
                                        disabled={!isSupported}
                                        onChange={() =>
                                            toggleSelection(resource.id)
                                        }
                                        aria-label={t("selectFile", {
                                            name: resource.name,
                                        })}
                                    />

                                    <div className="min-w-0 flex-1">
                                        <p className="break-all text-sm font-medium text-slate-900 dark:text-slate-100">
                                            {resource.name}
                                        </p>

                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {formatFileSize(resource.size)}
                                        </p>

                                        {!isSupported && (
                                            <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                                                {t("unsupported")}
                                            </p>
                                        )}
                                    </div>

                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                        {t(`status.${resource.status}`)}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleRemoveOne(resource.id)
                                        }
                                        className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                                    >
                                        {t("remove")}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </section>
    );
}
