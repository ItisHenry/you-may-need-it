
export const tools = [
    {
        id: "word-counter",
        name: "Word Counter",
        slug: "word-counter",
        category: "text",
        description: "Count words, characters and lines in your text.",
        processing: "client",
        status: "active",
    },
    {
        id: "json-formatter",
        name: "JSON Formatter",
        slug: "json-formatter",
        category: "developer",
        description: "Format, validate and organize JSON data.",
        processing: "client",
        status: "planned",
    },
    {
        id: "image-compressor",
        name: "Image Compressor",
        slug: "image-compressor",
        category: "image",
        description: "Compress images while maintaining good quality.",
        processing: "client",
        status: "planned",
    },
    {
        id: "pdf-merger",
        name: "PDF Merger",
        slug: "pdf-merger",
        category: "pdf",
        description: "Combine multiple PDF files into one document.",
        processing: "client",
        status: "planned",
    },
    {
        id: "qr-generator",
        name: "QR Code Generator",
        slug: "qr-generator",
        category: "qr",
        description: "Generate QR codes from text or URLs.",
        processing: "client",
        status: "planned",
    },
    {
        id: "percentage-calculator",
        name: "Percentage Calculator",
        slug: "percentage-calculator",
        category: "calculator",
        description: "Calculate percentages quickly and easily.",
        processing: "client",
        status: "planned",
    },
] as const;

export type Tool = (typeof tools)[number];
