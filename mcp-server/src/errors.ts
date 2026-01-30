/**
 * Error handling utilities for Godot MCP Server
 */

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
    return { code: 'OPERATION_FAILED', message: 'The operation failed' };
  }

  const err = error as Error;
  const message = err.message || 'Unknown error';

  // File system errors
  if (message.includes('ENOENT')) {
    return { code: 'NOT_FOUND', message: 'The requested resource was not found' };
  }
  if (message.includes('EACCES') || message.includes('EPERM')) {
    return { code: 'ACCESS_DENIED', message: 'Access to the resource is denied' };
  }
  if (message.includes('EEXIST')) {
    return { code: 'ALREADY_EXISTS', message: 'The resource already exists' };
  }

  // WebSocket/Connection errors
  if (message.includes('Connection') || message.includes('WebSocket')) {
    return { code: 'CONNECTION_ERROR', message: 'Failed to communicate with Godot Editor' };
  }
  if (message.includes('timeout') || message.includes('Timeout')) {
    return { code: 'TIMEOUT', message: 'The operation timed out' };
  }

  // Validation errors (Zod)
  if (err.name === 'ZodError') {
    return { code: 'VALIDATION_ERROR', message: 'Invalid parameters provided' };
  }

  // Path traversal attempt
  if (message.includes('traversal') || message.includes('..')) {
    return { code: 'INVALID_PATH', message: 'Invalid path specified' };
  }

  // Generic error - don't expose internal details
  return { code: 'OPERATION_FAILED', message: 'The operation failed' };
}
