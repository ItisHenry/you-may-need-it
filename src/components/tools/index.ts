
import type { ComponentType } from "react";
import { tools, type Tool } from "@/registry/tools";
import JsonFormatter from "./JsonFormatter";
import WordCounter from "./WordCounter";
import ImageCompressor from "./ImageCompressor";
import PdfMerger from "./PdfMerger";
import QRCodeGenerator from "./QRCodeGenerator";
import PercentageCalculator from "./PercentageCalculator";
import VideoMetadataViewer from "./VideoMetadataViewer";
import VideoCompressor from "./VideoCompressor";
import VideoConverter from "./VideoConverter";
import YouTubePreview from "./YouTubePreview";

type ToolSlug = Tool["slug"];

export const toolComponents: Partial<
    Record<ToolSlug, ComponentType>
> = {
    "word-counter": WordCounter,
    "json-formatter": JsonFormatter,
    "image-compressor": ImageCompressor,
    "pdf-merger": PdfMerger,
    "qr-generator": QRCodeGenerator,
    "percentage-calculator": PercentageCalculator,
    "video-metadata-viewer": VideoMetadataViewer,
    "video-compressor": VideoCompressor,
    "video-converter": VideoConverter,
    "youtube-preview": YouTubePreview,
};

export function getToolComponent(slug: ToolSlug) {
    return toolComponents[slug];
}

export function getUnmappedActiveTools() {
    return tools.filter(
        (tool) =>
            tool.status === "active" &&
            !toolComponents[tool.slug]
    );
}

export function getUnusedToolComponents() {
    return Object.keys(toolComponents).filter(
        (slug) =>
            !tools.some((tool) => tool.slug === slug)
    );
}
export function validateToolComponents(): string[] {
    const errors: string[] = [];

    for (const tool of getUnmappedActiveTools()) {
        errors.push(
            `Active tool "${tool.slug}" has no registered component.`
        );
    }

    for (const slug of getUnusedToolComponents()) {
        errors.push(
            `Component "${slug}" is not registered in the Tool Registry.`
        );
    }

    return errors;
}