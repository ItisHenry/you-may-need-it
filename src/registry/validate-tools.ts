
import { tools, type Tool } from "./tools";
import {
    getUnmappedActiveTools,
    getUnusedToolComponents,
} from "@/components/tools";
export function validateTools(
    toolList: readonly Tool[] = tools
): string[] {
    const errors: string[] = [];

    const seenIds = new Set<string>();
    const seenSlugs = new Set<string>();

    for (const tool of toolList) {
        // Kiểm tra ID trùng lặp
        if (seenIds.has(tool.id)) {
            errors.push(`Duplicate tool ID: ${tool.id}`);
        } else {
            seenIds.add(tool.id);
        }

        // Kiểm tra slug trùng lặp
        if (seenSlugs.has(tool.slug)) {
            errors.push(`Duplicate tool slug: ${tool.slug}`);
        } else {
            seenSlugs.add(tool.slug);
        }

        // Kiểm tra thông tin cơ bản
        if (!tool.name.trim()) {
            errors.push(`Tool ${tool.id} is missing a name.`);
        }

        if (!tool.description.trim()) {
            errors.push(`Tool ${tool.id} is missing a description.`);
        }

        // Kiểm tra thông tin SEO
        if (!tool.seo.title.trim()) {
            errors.push(`Tool ${tool.id} is missing an SEO title.`);
        }

        if (!tool.seo.description.trim()) {
            errors.push(`Tool ${tool.id} is missing an SEO description.`);
        }

        // Kiểm tra từ khóa trùng lặp
        const keywords = new Set<string>();

        for (const keyword of tool.keywords) {
            const normalizedKeyword = keyword.trim().toLowerCase();

            if (keywords.has(normalizedKeyword)) {
                errors.push(
                    `Tool ${tool.id} has duplicate keyword: ${keyword}`
                );
            } else {
                keywords.add(normalizedKeyword);
            }
        }
    }
    // Kiểm tra công cụ active chưa có Component
    for (const tool of getUnmappedActiveTools()) {
        errors.push(
            `Active tool "${tool.slug}" has no registered component.`
        );
    }

    // Kiểm tra Component không có công cụ tương ứng
    for (const slug of getUnusedToolComponents()) {
        errors.push(
            `Component "${slug}" is not registered in the Tool Registry.`
        );
    }
    return errors;
}

export function assertValidTools(): void {
    const errors = validateTools();

    if (errors.length > 0) {
        throw new Error(
            `Tool Registry validation failed:\n${errors.join("\n")}`
        );
    }
}
