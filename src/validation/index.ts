import { assertValidTools } from "@/registry/validate-tools";
import { validateToolComponents } from "@/components/tools";

export function validateApplication(): void {
    assertValidTools();

    const componentErrors = validateToolComponents();

    if (componentErrors.length > 0) {
        throw new Error(
            `Component validation failed:\n${componentErrors.join("\n")}`
        );
    }
}