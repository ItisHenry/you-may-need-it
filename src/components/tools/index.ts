
import type { ComponentType } from "react";
import { tools, type Tool } from "@/registry/tools";

import WordCounter from "./WordCounter";

type ToolSlug = Tool["slug"];

export const toolComponents: Partial<
    Record<ToolSlug, ComponentType>
> = {
    "word-counter": WordCounter,
};
