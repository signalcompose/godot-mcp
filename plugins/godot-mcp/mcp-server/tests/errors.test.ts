/**
 * Error sanitization tests
 */

import { describe, it, expect } from 'vitest';
import { sanitizeError, GodotMCPError, ErrorCode, isValidErrorCode } from '../src/errors.js';

describe('GodotMCPError', () => {
  it('should create error with code and message', () => {
    const error = new GodotMCPError(ErrorCode.VALIDATION_ERROR, 'Invalid input');
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.message).toBe('Invalid input');
    expect(error.name).toBe('GodotMCPError');
    expect(error.details).toBeUndefined();
  });

  it('should create error with details', () => {
    const error = new GodotMCPError(ErrorCode.NOT_FOUND, 'Resource not found', {
      path: 'res://test.tscn',
      type: 'scene',
    });
    expect(error.code).toBe('NOT_FOUND');
    expect(error.details).toEqual({ path: 'res://test.tscn', type: 'scene' });
  });

  it('should be instance of Error', () => {
    const error = new GodotMCPError(ErrorCode.OPERATION_FAILED, 'Failed');
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(GodotMCPError);
  });

  it('should have proper stack trace', () => {
    const error = new GodotMCPError(ErrorCode.TIMEOUT, 'Timed out');
    expect(error.stack).toBeDefined();
    expect(error.stack).toContain('GodotMCPError');
  });

  it('should handle empty details object', () => {
    const error = new GodotMCPError(ErrorCode.OPERATION_FAILED, 'Failed', {});
    expect(error.details).toEqual({});
    expect(error.details).toBeDefined();
  });

  it('should freeze details to prevent mutation', () => {
    const error = new GodotMCPError(ErrorCode.NOT_FOUND, 'Not found', {
      path: 'original',
    });
    expect(Object.isFrozen(error.details)).toBe(true);
    // Attempting to modify should throw in strict mode or be ignored
    expect(() => {
      (error.details as Record<string, unknown>).path = 'modified';
    }).toThrow();
  });

  it('should accept all valid error codes', () => {
    const codes = Object.values(ErrorCode);
    for (const code of codes) {
      const error = new GodotMCPError(code, 'Test message');
      expect(error.code).toBe(code);
    }
  });
});

describe('isValidErrorCode', () => {
  it('should return true for valid error codes', () => {
    expect(isValidErrorCode('VALIDATION_ERROR')).toBe(true);
    expect(isValidErrorCode('CONNECTION_ERROR')).toBe(true);
    expect(isValidErrorCode('TIMEOUT')).toBe(true);
    expect(isValidErrorCode('GODOT_ERROR')).toBe(true);
    expect(isValidErrorCode('NOT_FOUND')).toBe(true);
    expect(isValidErrorCode('ACCESS_DENIED')).toBe(true);
    expect(isValidErrorCode('ALREADY_EXISTS')).toBe(true);
    expect(isValidErrorCode('INVALID_PATH')).toBe(true);
    expect(isValidErrorCode('OPERATION_FAILED')).toBe(true);
  });

  it('should return false for invalid error codes', () => {
    expect(isValidErrorCode('INVALID_CODE')).toBe(false);
    expect(isValidErrorCode('')).toBe(false);
    expect(isValidErrorCode('validation_error')).toBe(false);
  });
});

describe('sanitizeError', () => {
  describe('file system errors', () => {
    it('should sanitize ENOENT to NOT_FOUND', () => {
      const error = new Error('ENOENT: no such file or directory, open "/etc/passwd"');
      const result = sanitizeError(error);
      expect(result.code).toBe('NOT_FOUND');
      expect(result.message).toBe('The requested resource was not found');
      expect(result.message).not.toContain('/etc/passwd');
    });

    it('should sanitize EACCES to ACCESS_DENIED', () => {
      const error = new Error('EACCES: permission denied, open "/root/secret"');
      const result = sanitizeError(error);
      expect(result.code).toBe('ACCESS_DENIED');
      expect(result.message).toBe('Access to the resource is denied');
      expect(result.message).not.toContain('/root/secret');
    });

    it('should sanitize EPERM to ACCESS_DENIED', () => {
      const error = new Error('EPERM: operation not permitted');
      const result = sanitizeError(error);
      expect(result.code).toBe('ACCESS_DENIED');
    });

    it('should sanitize EEXIST to ALREADY_EXISTS', () => {
      const error = new Error('EEXIST: file already exists, mkdir "/tmp/test"');
      const result = sanitizeError(error);
      expect(result.code).toBe('ALREADY_EXISTS');
      expect(result.message).toBe('The resource already exists');
    });
  });

  describe('connection errors', () => {
    it('should sanitize Connection errors', () => {
      const error = new Error('Connection refused to localhost:6505');
      const result = sanitizeError(error);
      expect(result.code).toBe('CONNECTION_ERROR');
      expect(result.message).toBe('Failed to communicate with Godot Editor');
      expect(result.message).not.toContain('localhost');
    });

    it('should sanitize WebSocket errors', () => {
      const error = new Error('WebSocket error: ECONNRESET');
      const result = sanitizeError(error);
      expect(result.code).toBe('CONNECTION_ERROR');
    });

    it('should sanitize timeout errors', () => {
      const error = new Error('Request timeout after 30000ms');
      const result = sanitizeError(error);
      expect(result.code).toBe('TIMEOUT');
      expect(result.message).toBe('The operation timed out');
    });

    it('should sanitize Timeout (capitalized) errors', () => {
      const error = new Error('Timeout exceeded');
      const result = sanitizeError(error);
      expect(result.code).toBe('TIMEOUT');
    });
  });

  describe('validation errors', () => {
    it('should sanitize ZodError without issues', () => {
      const error = new Error('Invalid input');
      error.name = 'ZodError';
      const result = sanitizeError(error);
      expect(result.code).toBe('VALIDATION_ERROR');
      expect(result.message).toBe('Invalid parameters provided');
    });

    it('should extract field-level details from ZodError', () => {
      const error = new Error('Validation failed') as Error & {
        issues: Array<{ path: string[]; message: string }>;
      };
      error.name = 'ZodError';
      error.issues = [
        { path: ['path'], message: 'Required' },
        { path: ['name'], message: 'String expected' },
      ];
      const result = sanitizeError(error);
      expect(result.code).toBe('VALIDATION_ERROR');
      expect(result.message).toContain('path: Required');
      expect(result.message).toContain('name: String expected');
    });

    it('should limit ZodError field details to 3 fields', () => {
      const error = new Error('Validation failed') as Error & {
        issues: Array<{ path: string[]; message: string }>;
      };
      error.name = 'ZodError';
      error.issues = [
        { path: ['field1'], message: 'Error 1' },
        { path: ['field2'], message: 'Error 2' },
        { path: ['field3'], message: 'Error 3' },
        { path: ['field4'], message: 'Error 4' },
      ];
      const result = sanitizeError(error);
      expect(result.message).toContain('field1');
      expect(result.message).toContain('field2');
      expect(result.message).toContain('field3');
      expect(result.message).not.toContain('field4');
    });

    it('should handle ZodError with empty issues array', () => {
      const error = new Error('Validation failed') as Error & {
        issues: Array<{ path: string[]; message: string }>;
      };
      error.name = 'ZodError';
      error.issues = [];
      const result = sanitizeError(error);
      expect(result.code).toBe('VALIDATION_ERROR');
      expect(result.message).toBe('Invalid parameters provided');
    });

    it('should handle ZodError with numeric path elements', () => {
      const error = new Error('Validation failed') as Error & {
        issues: Array<{ path: (string | number)[]; message: string }>;
      };
      error.name = 'ZodError';
      error.issues = [{ path: ['items', 0, 'name'], message: 'Required' }];
      const result = sanitizeError(error);
      expect(result.code).toBe('VALIDATION_ERROR');
      expect(result.message).toContain('items.0.name: Required');
    });

    it('should handle ZodError with malformed issues', () => {
      const error = new Error('Validation failed') as Error & {
        issues: Array<{ path?: unknown; message?: unknown }>;
      };
      error.name = 'ZodError';
      error.issues = [
        { path: undefined, message: 'Error' },
        { path: ['field'], message: undefined },
      ];
      const result = sanitizeError(error);
      expect(result.code).toBe('VALIDATION_ERROR');
      expect(result.message).toContain('unknown: Error');
      expect(result.message).toContain('field: invalid value');
    });
  });

  describe('path traversal errors', () => {
    it('should sanitize traversal errors', () => {
      const error = new Error('Path traversal is not allowed');
      const result = sanitizeError(error);
      expect(result.code).toBe('INVALID_PATH');
      expect(result.message).toBe('Invalid path specified');
    });

    it('should sanitize errors containing ".."', () => {
      const error = new Error('Cannot access ../../../etc/passwd');
      const result = sanitizeError(error);
      expect(result.code).toBe('INVALID_PATH');
    });

    it('should sanitize errors with /..', () => {
      const error = new Error('Path /foo/../bar is invalid');
      const result = sanitizeError(error);
      expect(result.code).toBe('INVALID_PATH');
    });

    it('should sanitize Windows-style path traversal with ..\\', () => {
      const error = new Error('Path C:\\foo\\..\\bar is invalid');
      const result = sanitizeError(error);
      expect(result.code).toBe('INVALID_PATH');
    });

    it('should NOT match false positives like "Loading..."', () => {
      const error = new Error('Loading... please wait');
      const result = sanitizeError(error);
      expect(result.code).toBe('OPERATION_FAILED');
      expect(result.code).not.toBe('INVALID_PATH');
    });

    it('should NOT match false positives like ellipsis in text', () => {
      const error = new Error('Processing items 1..10');
      const result = sanitizeError(error);
      expect(result.code).toBe('OPERATION_FAILED');
    });
  });

  describe('GodotMCPError handling', () => {
    it('should preserve GodotMCPError code and message', () => {
      const error = new GodotMCPError(ErrorCode.GODOT_ERROR, 'Scene not found');
      const result = sanitizeError(error);
      expect(result.code).toBe('GODOT_ERROR');
      expect(result.message).toBe('Scene not found');
    });

    it('should not expose GodotMCPError details', () => {
      const error = new GodotMCPError(ErrorCode.NOT_FOUND, 'Resource not found', {
        internalPath: '/secret/path',
      });
      const result = sanitizeError(error);
      expect(JSON.stringify(result)).not.toContain('internalPath');
      expect(JSON.stringify(result)).not.toContain('/secret/path');
    });
  });

  describe('generic errors', () => {
    it('should sanitize unknown errors to OPERATION_FAILED', () => {
      const error = new Error('Something unexpected happened at /internal/path.ts:42');
      const result = sanitizeError(error);
      expect(result.code).toBe('OPERATION_FAILED');
      expect(result.message).toBe('The operation failed');
      expect(result.message).not.toContain('/internal/path');
    });

    it('should handle errors without message', () => {
      const error = new Error();
      const result = sanitizeError(error);
      expect(result.code).toBe('OPERATION_FAILED');
    });

    it('should handle non-Error objects', () => {
      const result = sanitizeError('string error');
      expect(result.code).toBe('OPERATION_FAILED');
    });

    it('should handle null', () => {
      const result = sanitizeError(null);
      expect(result.code).toBe('OPERATION_FAILED');
      expect(result.message).toBe('The operation failed');
    });

    it('should handle undefined', () => {
      const result = sanitizeError(undefined);
      expect(result.code).toBe('OPERATION_FAILED');
      expect(result.message).toBe('The operation failed');
    });

    it('should handle numeric values', () => {
      const result = sanitizeError(42);
      expect(result.code).toBe('OPERATION_FAILED');
    });

    it('should handle boolean values', () => {
      const result = sanitizeError(false);
      expect(result.code).toBe('OPERATION_FAILED');
    });
  });

  describe('information leakage prevention', () => {
    it('should not expose file paths', () => {
      const error = new Error('Error reading /Users/yamato/secret/data.txt: ENOENT');
      const result = sanitizeError(error);
      expect(result.message).not.toContain('/Users');
      expect(result.message).not.toContain('yamato');
      expect(result.message).not.toContain('secret');
    });

    it('should not expose stack traces', () => {
      const error = new Error('Failure');
      error.stack = `Error: Failure
        at Function.execute (/app/src/tools/script.ts:42:15)
        at GodotMCPServer.handleRequest (/app/src/index.ts:135:20)`;
      const result = sanitizeError(error);
      expect(JSON.stringify(result)).not.toContain('stack');
      expect(JSON.stringify(result)).not.toContain('/app/src');
    });

    it('should not expose internal error codes', () => {
      const error = new Error('SQLITE_CONSTRAINT: UNIQUE constraint failed');
      const result = sanitizeError(error);
      expect(result.message).not.toContain('SQLITE');
      expect(result.message).not.toContain('UNIQUE');
    });

    it('should not expose messages with .ts:line patterns', () => {
      const error = new Error('TypeError at handler.ts:42');
      const result = sanitizeError(error);
      expect(result.code).toBe('OPERATION_FAILED');
      expect(result.message).toBe('The operation failed');
    });

    it('should not expose messages with node_modules paths', () => {
      const error = new Error('Cannot find module at /home/app/node_modules/ws/lib/sender.js');
      const result = sanitizeError(error);
      expect(result.code).toBe('OPERATION_FAILED');
      expect(result.message).toBe('The operation failed');
    });

    it('should truncate messages longer than 500 characters', () => {
      const longMessage = 'A'.repeat(501);
      const error = new Error(longMessage);
      const result = sanitizeError(error);
      expect(result.code).toBe('OPERATION_FAILED');
      expect(result.message).toBe('The operation failed');
    });

    it('should pass through safe messages', () => {
      const error = new Error('Node not found in scene tree');
      const result = sanitizeError(error);
      expect(result.code).toBe('OPERATION_FAILED');
      expect(result.message).toBe('Node not found in scene tree');
    });

    it('should pass through safe messages with special characters', () => {
      const error = new Error('Invalid property "position" on Sprite2D');
      const result = sanitizeError(error);
      expect(result.message).toBe('Invalid property "position" on Sprite2D');
    });
  });
});
