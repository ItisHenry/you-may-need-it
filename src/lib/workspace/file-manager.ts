
import type {
    FileResource,
    ResourceId,
} from "./types";

/**
 * Generate a unique ID for a workspace file.
 */
function generateResourceId(): ResourceId {
    return crypto.randomUUID();
}

/**
 * Create a new file resource.
 *
 * The original File object is preserved.
 * A Blob URL is created so tools can preview or read the file.
 */
export function createFileResource(file: File): FileResource {
    return {
        id: generateResourceId(),
        type: "file",

        name: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,

        file,
        url: URL.createObjectURL(file),

        status: "ready",

        createdAt: Date.now(),
    };
}

/**
 * Release the Blob URL when the resource
 * is no longer needed by the workspace.
 */
export function disposeFileResource(
    resource: FileResource
): void {
    URL.revokeObjectURL(resource.url);
}
