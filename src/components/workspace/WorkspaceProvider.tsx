
"use client";

import {
    useCallback,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import { WorkspaceContext } from "./WorkspaceContext";

import type {
    WorkspaceResource,
    ResourceId,
    ProcessingTask,
} from "@/lib/workspace/types";

import {
    addResource as addWorkspaceResource,
    addResources as addWorkspaceResources,
    removeResource as removeWorkspaceResource,
    removeResources as removeWorkspaceResources,
    getResource as findWorkspaceResource,
} from "@/lib/workspace/resource-manager";

type WorkspaceProviderProps = {
    children: ReactNode;
};

export default function WorkspaceProvider({
    children,
}: WorkspaceProviderProps) {
    const [resources, setResources] = useState<WorkspaceResource[]>([]);
    const [tasks] = useState<ProcessingTask[]>([]);

    // Add one resource
    const addResource = useCallback((resource: WorkspaceResource) => {
        setResources((currentResources) =>
            addWorkspaceResource(currentResources, resource)
        );
    }, []);

    // Add multiple resources
    const addResources = useCallback((newResources: WorkspaceResource[]) => {
        setResources((currentResources) =>
            addWorkspaceResources(currentResources, newResources)
        );
    }, []);

    // Remove one resource
    const removeResource = useCallback((id: ResourceId) => {
        setResources((currentResources) =>
            removeWorkspaceResource(currentResources, id)
        );
    }, []);

    // Remove multiple resources
    const removeResources = useCallback((ids: ResourceId[]) => {
        setResources((currentResources) =>
            removeWorkspaceResources(currentResources, ids)
        );
    }, []);

    // Find one resource
    const getResource = useCallback((id: ResourceId) => {
        return findWorkspaceResource(resources, id);
    }, [resources]);

    const value = useMemo(
        () => ({
            resources,
            tasks,
            addResource,
            addResources,
            removeResource,
            removeResources,
            getResource,
        }),
        [
            resources,
            tasks,
            addResource,
            addResources,
            removeResource,
            removeResources,
            getResource,
        ]
    );

    return (
        <WorkspaceContext.Provider value={value}>
            {children}
        </WorkspaceContext.Provider>
    );
}
