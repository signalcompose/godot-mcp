/**
 * Project tools for Godot MCP
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import { validateResourcePath } from '../validation.js';

export const projectTools = {
  /**
   * Get project information
   */
  get_project_info: {
    description: 'Get information about the current Godot project including settings and structure',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('project.get_info');
    },
  },

  /**
   * List all resources in the project
   */
  list_resources: {
    description: 'List all resources in the Godot project (scenes, scripts, textures, etc.)',
    parameters: z.object({
      type: z.string().optional().describe('Filter by resource type (e.g., "tscn", "gd", "png")'),
      path: z.string().optional().describe('Filter by directory path (e.g., "res://scenes/")'),
    }),
    execute: async (params: { type?: string; path?: string }) => {
      if (params.path) {
        validateResourcePath(params.path);
      }
      const client = getGodotClient();
      return await client.sendRequest('project.list_resources', params);
    },
  },

  /**
   * Get project settings
   */
  get_project_settings: {
    description: 'Get project settings from project.godot',
    parameters: z.object({
      category: z
        .string()
        .optional()
        .describe('Settings category (e.g., "application", "rendering")'),
    }),
    execute: async (params: { category?: string }) => {
      const client = getGodotClient();
      return await client.sendRequest('project.get_settings', params);
    },
  },
};
