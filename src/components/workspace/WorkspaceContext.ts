
import { createContext } from "react";

import type {
    WorkspaceResource,
    ProcessingTask,
    ResourceId,
} from "@/lib/workspace/types";

export type WorkspaceContextValue = {
    resources: WorkspaceResource[];
    tasks: ProcessingTask[];

    addResource: (resource: WorkspaceResource) => void;
    addResources: (resources: WorkspaceResource[]) => void;

    removeResource: (id: ResourceId) => void;
    removeResources: (ids: ResourceId[]) => void;

    getResource: (id: ResourceId) => WorkspaceResource | undefined;
};

export const WorkspaceContext =
    createContext<WorkspaceContextValue | null>(null);
