
import type { LucideIcon } from "lucide-react";
import {
    FileText,
    Code2,
    Image,
    Files,
    QrCode,
    Calculator,
    Clapperboard,
    Film,
    RefreshCw,
    Video,
} from "lucide-react";

export type ToolCategory =
    | "pdf"
    | "image"
    | "text"
    | "developer"
    | "qr"
    | "calculator"
    | "video";

export type ToolStatus =
    | "active"
    | "planned"
    | "disabled";

export type ProcessingMode =
    | "client"
    | "server"
    | "hybrid";

type ToolDefinition = {
    id: string;
    name: string;
    slug: string;
    category: ToolCategory;
    description: string;
    keywords: readonly string[];
    relatedTools: readonly string[];
    icon: LucideIcon;
    processing: ProcessingMode;
    status: ToolStatus;
    seo: {
        title: string;
        description: string;
    };
};

export const tools: readonly ToolDefinition[] = [
    {
        id: "word-counter",
        name: "Word Counter",
        slug: "word-counter",
        category: "text",
        description: "Count words, characters and lines in your text.",
        keywords: ["word", "counter", "text", "character", "count"],
        relatedTools: [],
        icon: FileText,
        processing: "client",
        status: "active",
        seo: {
            title: "Word Counter - You May Need It!",
            description: "Count words, characters and lines quickly and easily.",
        },
    },
    {
        id: "json-formatter",
        name: "JSON Formatter",
        slug: "json-formatter",
        category: "developer",
        description: "Format, validate and organize JSON data.",
        keywords: ["json", "formatter", "format", "validate", "developer"],
        relatedTools: [],
        icon: Code2,
        processing: "client",
        status: "active",
        seo: {
            title: "JSON Formatter - You May Need It!",
            description: "Format and validate JSON data online.",
        },
    },
    {
        id: "image-compressor",
        name: "Image Compressor",
        slug: "image-compressor",
        category: "image",
        description: "Compress images while maintaining good quality.",
        keywords: ["image", "compress", "compressor", "photo", "picture"],
        relatedTools: [],
        icon: Image,
        processing: "client",
        status: "active",
        seo: {
            title: "Image Compressor - You May Need It!",
            description: "Compress images while maintaining good quality.",
        },
    },
    {
        id: "pdf-merger",
        name: "PDF Merger",
        slug: "pdf-merger",
        category: "pdf",
        description: "Combine multiple PDF files into one document.",
        keywords: ["pdf", "merge", "merger", "combine", "document"],
        relatedTools: [],
        icon: Files,
        processing: "client",
        status: "active",
        seo: {
            title: "PDF Merger - You May Need It!",
            description: "Combine multiple PDF files into one document.",
        },
    },
    {
        id: "qr-generator",
        name: "QR Code Generator",
        slug: "qr-generator",
        category: "qr",
        description: "Generate QR codes from text or URLs.",
        keywords: ["qr", "code", "generator", "url", "scan"],
        relatedTools: [],
        icon: QrCode,
        processing: "client",
        status: "active",
        seo: {
            title: "QR Code Generator - You May Need It!",
            description: "Generate QR codes from text or URLs.",
        },
    },
    {
        id: "percentage-calculator",
        name: "Percentage Calculator",
        slug: "percentage-calculator",
        category: "calculator",
        description: "Calculate percentages quickly and easily.",
        keywords: ["percentage", "calculator", "math", "percent"],
        relatedTools: [],
        icon: Calculator,
        processing: "client",
        status: "active",
        seo: {
            title: "Percentage Calculator - You May Need It!",
            description: "Calculate percentages quickly and easily.",
        },
    },
    {
        id: "video-metadata-viewer",
        name: "Video Metadata Viewer",
        slug: "video-metadata-viewer",
        category: "video",
        description: "View video file information, duration, and resolution.",
        keywords: [
            "video",
            "metadata",
            "duration",
            "resolution",
            "file information",
        ],
        relatedTools: ["video-compressor"],
        icon: Clapperboard,
        processing: "client",
        status: "active",
        seo: {
            title: "Video Metadata Viewer - You May Need It!",
            description:
                "View video file information, duration, and resolution directly in your browser.",
        },
    },
    {
        id: "video-compressor",
        name: "Video Compressor",
        slug: "video-compressor",
        category: "video",
        description: "Compress video files directly in your browser.",
        keywords: [
            "video",
            "compress",
            "compressor",
            "reduce video size",
            "video size",
            "ffmpeg",
        ],
        relatedTools: ["video-metadata-viewer"],
        icon: Film,
        processing: "client",
        status: "active",
        seo: {
            title: "Video Compressor - You May Need It!",
            description:
                "Compress video files directly in your browser with adjustable quality and resolution.",
        },
    },
    {
        id: "video-converter",
        name: "Video Converter",
        slug: "video-converter",
        category: "video",
        description: "Convert video files to MP4 or extract audio to MP3.",
        keywords: [
            "video",
            "converter",
            "convert video",
            "mp4",
            "mp3",
            "audio converter",
            "video format",
        ],
        relatedTools: [
            "video-compressor",
            "video-metadata-viewer",
        ],
        icon: RefreshCw,
        processing: "client",
        status: "active",
        seo: {
            title: "Video Converter - You May Need It!",
            description:
                "Convert video files to MP4 or extract audio to MP3 directly in your browser.",
        },
    },
    {
        id: "youtube-preview",
        name: "YouTube Video Preview",
        slug: "youtube-preview",
        category: "video",
        description: "Preview YouTube videos and view their information.",
        keywords: [
            "youtube",
            "video",
            "url",
            "preview",
            "video information",
        ],
        relatedTools: [
            "video-converter",
            "video-metadata-viewer",
        ],
        icon: Video,
        processing: "client",
        status: "active",
        seo: {
            title: "YouTube Video Preview - You May Need It!",
            description:
                "Preview YouTube videos and view video information directly in your browser.",
        },
    },
];
export type Tool = (typeof tools)[number];

export function getToolBySlug(slug: string) {
    return tools.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(category: ToolCategory) {
    return tools.filter((tool) => tool.category === category);
}

export function getToolsByStatus(status: ToolStatus) {
    return tools.filter((tool) => tool.status === status);
}

export function getActiveTools() {
    return getToolsByStatus("active");
}
