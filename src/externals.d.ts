/**
 * Type declarations for runtime dependencies that ship without type definitions.
 */

declare module '@sailfish/sb3fix' {
    export interface FixOptions {
        platform?: 'scratch';
        logCallback?: (message: string) => void;
    }

    /**
     * Attempt to repair a corrupted project. Returns the (possibly new) project.
     */
    export function fixJSON(input: unknown, options?: FixOptions): unknown;
}
