/**
 * Shared types for the Sailfish project parser.
 *
 * @module @sailfish/parser
 */
import type JSZip from '@sailfish/jszip';

/** A single ajv validation error, or a synthetic one produced by the parser. */
export interface ValidationError {
    keyword?: string;
    instancePath?: string;
    schemaPath?: string;
    message?: string;
    params?: Record<string, unknown>;
}

/** Error object returned when a project is neither valid SB2 nor valid SB3. */
export interface ValidationErrors {
    validationError: string;
    sb3Errors: ValidationError[];
    sb2Errors: ValidationError[];
}

/** Errors surfaced through the public callback API. */
export type ParserError = string | ValidationErrors;

/** A parsed project. Shape depends on the schema/version. */
export interface Project {
    projectVersion?: number;
    info?: Record<string, unknown>;
    targets?: Target[];
    variables?: unknown;
    [key: string]: unknown;
}

/** A target (stage or sprite) inside an SB2/SB3 project. */
export interface Target {
    costumes?: unknown[];
    sounds?: unknown[];
    [key: string]: unknown;
}

/** The zip archive backing a project, when the input was a zip file. */
export type ProjectZip = JSZip;

/** Successful parser result: validated project plus its zip archive (if any). */
export type ParseResult = [Project, ProjectZip | null];

/** Public callback API: exactly one of error / result is provided. */
export type ParserCallback = (error: ParserError | null, result?: ParseResult) => void;
