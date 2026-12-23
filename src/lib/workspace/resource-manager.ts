
import type {
    ResourceId,
    UrlResource,
    WorkspaceResource,
} from "./types";


function generateResourceId(): ResourceId {
    return crypto.randomUUID();
}

export function createUrlResource(
    url: string,
    name: string
): UrlResource {
    return {
        id: generateResourceId(),
        type: "url",
        url,
        name,
        status: "ready",
        createdAt: Date.now(),
    };
}

export function addResource(
    resources: WorkspaceResource[],
    resource: WorkspaceResource
): WorkspaceResource[] {
    return [...resources, resource];
}

export function addResources(
    resources: WorkspaceResource[],
    newResources: WorkspaceResource[]
): WorkspaceResource[] {
    return [...resources, ...newResources];
}

export function getResource(
    resources: WorkspaceResource[],
    id: ResourceId
): WorkspaceResource | undefined {
    return resources.find((resource) => resource.id === id);
}

export function removeResource(
    resources: WorkspaceResource[],
    id: ResourceId
): WorkspaceResource[] {
    return resources.filter((resource) => resource.id !== id);
}

export function removeResources(
    resources: WorkspaceResource[],
    ids: ResourceId[]
): WorkspaceResource[] {
    const idsToRemove = new Set(ids);

    return resources.filter(
        (resource) => !idsToRemove.has(resource.id)
    );
}
