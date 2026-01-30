/**
 * Error handling utilities for Godot MCP Server
 */

/** Error codes used throughout the application */
export const ErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  CONNECTION_ERROR: 'CONNECTION_ERROR',
  TIMEOUT: 'TIMEOUT',
  GODOT_ERROR: 'GODOT_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  ACCESS_DENIED: 'ACCESS_DENIED',
  ALREADY_EXISTS: 'ALREADY_EXISTS',
  INVALID_PATH: 'INVALID_PATH',
  OPERATION_FAILED: 'OPERATION_FAILED',
} as const;

export type ErrorCodeType = (typeof ErrorCode)[keyof typeof ErrorCode];

/**
 * Structured error class for Godot MCP Server
 */
export class GodotMCPError extends Error {
  readonly code: ErrorCodeType;
  readonly details?: Record<string, unknown>;

  constructor(code: ErrorCodeType, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = 'GodotMCPError';
    this.code = code;
    this.details = details;

    // Maintains proper stack trace for where error was thrown (V8 engines)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, GodotMCPError);
    }
  }
}

export interface SanitizedError {
  code: string;
  message: string;
}

/**
 * Sanitize error messages to prevent information leakage
 */
export function sanitizeError(error: unknown): SanitizedError {
  // Handle null/undefined/non-object errors
  if (error === null || error === undefined || typeof error !== 'object') {
    return { code: ErrorCode.OPERATION_FAILED, message: 'The operation failed' };
  }

  // Handle GodotMCPError - use its code and sanitized message
  if (error instanceof GodotMCPError) {
    return { code: error.code, message: error.message };
  }

  const err = error as Error;
  const message = err.message || 'Unknown error';

  // File system errors
  if (message.includes('ENOENT')) {
    return { code: ErrorCode.NOT_FOUND, message: 'The requested resource was not found' };
  }
  if (message.includes('EACCES') || message.includes('EPERM')) {
    return { code: ErrorCode.ACCESS_DENIED, message: 'Access to the resource is denied' };
  }
  if (message.includes('EEXIST')) {
    return { code: ErrorCode.ALREADY_EXISTS, message: 'The resource already exists' };
  }

  // WebSocket/Connection errors
  if (message.includes('Connection') || message.includes('WebSocket')) {
    return { code: ErrorCode.CONNECTION_ERROR, message: 'Failed to communicate with Godot Editor' };
  }
  if (message.includes('timeout') || message.includes('Timeout')) {
    return { code: ErrorCode.TIMEOUT, message: 'The operation timed out' };
  }

  // Validation errors (Zod)
  if (err.name === 'ZodError') {
    return { code: ErrorCode.VALIDATION_ERROR, message: 'Invalid parameters provided' };
  }

  // Path traversal attempt
  if (message.includes('traversal') || message.includes('..')) {
    return { code: ErrorCode.INVALID_PATH, message: 'Invalid path specified' };
  }

  // Generic error - don't expose internal details
  return { code: ErrorCode.OPERATION_FAILED, message: 'The operation failed' };
}
