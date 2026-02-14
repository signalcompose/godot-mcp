/**
 * FileSystem tools for Godot MCP
 * Provides tools for managing the Godot editor file system
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import { validateResourcePath } from '../validation.js';

export const filesystemTools = {
  /**
   * Scan the filesystem for changes
   */
  scan_filesystem: {
    description: 'Scan the filesystem for changes and update the file system dock',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('filesystem.scan', {});
    },
  },

  /**
   * Reimport specific files
   */
  reimport_files: {
    description: 'Reimport specific files to update their cached versions',
    parameters: z.object({
      paths: z
        .array(z.string())
        .min(1)
        .describe('Array of resource paths to reimport (e.g., ["res://textures/icon.png"])'),
    }),
    execute: async (params: { paths: string[] }) => {
      for (const path of params.paths) {
        validateResourcePath(path);
      }
      const client = getGodotClient();
      return await client.sendRequest('filesystem.reimport', params);
    },
  },

  /**
   * Get the type of a file
   */
  get_file_type: {
    description: 'Get the type/class of a file based on its import configuration',
    parameters: z.object({
      path: z.string().describe('Resource path to the file (e.g., "res://icon.svg")'),
    }),
    execute: async (params: { path: string }) => {
      validateResourcePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('filesystem.get_file_type', params);
    },
  },

  /**
   * Update a single file in the filesystem
   */
  update_file: {
    description: 'Notify the editor that a file has been modified externally',
    parameters: z.object({
      path: z.string().describe('Resource path to the file that was modified'),
    }),
    execute: async (params: { path: string }) => {
      validateResourcePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('filesystem.update_file', params);
    },
  },

  /**
   * Create a directory
   */
  create_directory: {
    description: 'Create a new directory in the project (recursive)',
    parameters: z.object({
      path: z
        .string()
        .describe('Resource path for the new directory (e.g., "res://scenes/levels")'),
    }),
    execute: async (params: { path: string }) => {
      validateResourcePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('filesystem.create_directory', params);
    },
  },

  /**
   * Delete a file or empty directory
   */
  delete_file: {
    description:
      'Delete a file or directory from the project. For files, associated .uid files are automatically cleaned up. For directories, use recursive to delete non-empty directories.',
    parameters: z.object({
      path: z.string().describe('Resource path to the file or directory to delete'),
      recursive: z
        .boolean()
        .optional()
        .describe(
          'Recursively delete directory contents (default: false). Required for non-empty directories.'
        ),
    }),
    execute: async (params: { path: string; recursive?: boolean }) => {
      validateResourcePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('filesystem.delete_file', params);
    },
  },

  /**
   * Rename a file or directory
   */
  rename_file: {
    description: 'Rename a file or directory',
    parameters: z.object({
      path: z.string().describe('Resource path to the file to rename'),
      new_name: z.string().describe('New file name (just the name, not full path)'),
    }),
    execute: async (params: { path: string; new_name: string }) => {
      validateResourcePath(params.path);
      if (/[/\\]/.test(params.new_name) || params.new_name === '..' || params.new_name === '.') {
        throw new Error(
          'Invalid file name: must not contain path separators or be a relative path reference'
        );
      }
      const client = getGodotClient();
      return await client.sendRequest('filesystem.rename_file', params);
    },
  },

  /**
   * Move a file or directory
   */
  move_file: {
    description: 'Move a file or directory to a new location',
    parameters: z.object({
      source: z.string().describe('Current resource path of the file'),
      destination: z.string().describe('Destination resource path'),
    }),
    execute: async (params: { source: string; destination: string }) => {
      validateResourcePath(params.source);
      validateResourcePath(params.destination);
      const client = getGodotClient();
      return await client.sendRequest('filesystem.move_file', params);
    },
  },
};
