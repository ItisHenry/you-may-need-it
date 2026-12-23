
/**
 * Workspace Engine
 * Shared data types for files and resources.
 */

// Unique ID for each resource in the workspace.
export type ResourceId = string;

// Supported resource types.
export type ResourceType =
    | "file"
    | "url";

// Resource processing status.
export type ResourceStatus =
    | "ready"
    | "processing"
    | "completed"
    | "error";

// File information.
export type FileResource = {
    id: ResourceId;
    type: "file";

    name: string;
    mimeType: string;
    size: number;

    file: File;
    url: string;

    status: ResourceStatus;

    createdAt: number;
};

// URL information.
export type UrlResource = {
    id: ResourceId;
    type: "url";

    url: string;
    name: string;

    status: ResourceStatus;

    createdAt: number;
};

// All resource types supported by Workspace.
export type WorkspaceResource =
    | FileResource
    | UrlResource;

// Information about a processing task.
export type ProcessingTask = {
    id: string;

    toolId: string;

    inputResourceIds: ResourceId[];
    outputResourceIds: ResourceId[];

    status: ResourceStatus;

    progress: number;

    error?: string;

    createdAt: number;
};

// Workspace state.
export type WorkspaceState = {
    resources: WorkspaceResource[];
    tasks: ProcessingTask[];
};
