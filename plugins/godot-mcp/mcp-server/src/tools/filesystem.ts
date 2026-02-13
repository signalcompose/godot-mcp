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
};
