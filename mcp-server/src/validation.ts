/**
 * Input validation utilities for Godot MCP Server
 */

/**
 * Validate a Godot resource path (res://)
 * @throws Error if path is invalid or potentially dangerous
 */
export function validateResourcePath(
  path: string,
  options: {
    allowedExtensions?: string[];
    allowedPrefixes?: string[];
  } = {}
): void {
  const { allowedExtensions, allowedPrefixes } = options;

  // Must use res:// protocol
  if (!path.startsWith('res://')) {
    throw new Error('Path must use Godot resource protocol (res://)');
  }

  // Check for path traversal attempts
  if (path.includes('..')) {
    throw new Error('Path traversal is not allowed');
  }

  // Check for null bytes (injection attempt)
  if (path.includes('\0')) {
    throw new Error('Invalid characters in path');
  }

  // Validate extension if specified
  if (allowedExtensions && allowedExtensions.length > 0) {
    const hasValidExtension = allowedExtensions.some((ext) =>
      path.toLowerCase().endsWith(ext.toLowerCase())
    );
    if (!hasValidExtension) {
      throw new Error(`File type not allowed. Allowed: ${allowedExtensions.join(', ')}`);
    }
  }

  // Validate prefix if specified
  if (allowedPrefixes && allowedPrefixes.length > 0) {
    const hasValidPrefix = allowedPrefixes.some((prefix) => path.startsWith(prefix));
    if (!hasValidPrefix) {
      throw new Error(`Path not in allowed directories: ${allowedPrefixes.join(', ')}`);
    }
  }
}

/**
 * Validate script path
 */
export function validateScriptPath(path: string): void {
  validateResourcePath(path, {
    allowedExtensions: ['.gd', '.gdshader', '.gdshaderinc'],
  });
}

/**
 * Validate scene path
 */
export function validateScenePath(path: string): void {
  validateResourcePath(path, {
    allowedExtensions: ['.tscn', '.scn'],
  });
}

/**
 * Validate content size to prevent DoS
 */
export function validateContentSize(content: string, maxSize: number = 1_000_000): void {
  if (content.length > maxSize) {
    throw new Error(`Content too large. Maximum size: ${maxSize} bytes`);
  }
}

/**
 * Validate node path (scene tree path)
 */
export function validateNodePath(path: string): void {
  // Node paths should not contain dangerous characters
  if (path.includes('\0') || path.includes('\n') || path.includes('\r')) {
    throw new Error('Invalid characters in node path');
  }

  // Reasonable length limit
  if (path.length > 1000) {
    throw new Error('Node path too long');
  }
}

/**
 * Validate GDScript identifier (signal names, method names, type names)
 */
export function validateIdentifier(name: string, type: string = 'identifier'): void {
  // Must not be empty
  if (!name || name.length === 0) {
    throw new Error(`${type} cannot be empty`);
  }

  // Must not contain dangerous characters
  if (name.includes('\0') || name.includes('\n') || name.includes('\r')) {
    throw new Error(`Invalid characters in ${type}`);
  }

  // Reasonable length limit
  if (name.length > 256) {
    throw new Error(`${type} too long`);
  }

  // GDScript identifiers: start with letter/underscore, contain letters/numbers/underscores
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    throw new Error(`Invalid ${type} format. Must be a valid GDScript identifier`);
  }
}
