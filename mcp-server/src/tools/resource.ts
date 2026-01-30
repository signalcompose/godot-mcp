/**
 * Resource tools for Godot MCP
 * Provides tools for managing resources in the Godot editor
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import { validateResourcePath, validateTypeHint } from '../validation.js';

export const resourceTools = {
  /**
   * Check if a resource exists
   */
  resource_exists: {
    description: 'Check if a resource exists at the specified path',
    parameters: z.object({
      path: z.string().describe('Resource path to check (e.g., "res://icon.svg")'),
      type_hint: z.string().optional().describe('Optional type hint for the resource'),
    }),
    execute: async (params: { path: string; type_hint?: string }) => {
      validateResourcePath(params.path);
      if (params.type_hint) {
        validateTypeHint(params.type_hint);
      }
      const client = getGodotClient();
      return await client.sendRequest('resource.exists', params);
    },
  },

  /**
   * Get resource preview
   * NOTE: This feature is currently unsupported as preview generation requires asynchronous editor UI interaction.
   */
  get_resource_preview: {
    description:
      'Attempt to get a resource preview. NOTE: This feature is currently unsupported - returns an error explaining limitations.',
    parameters: z.object({
      path: z.string().describe('Resource path to get preview for'),
    }),
    execute: async (params: { path: string }) => {
      validateResourcePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('resource.get_preview', params);
    },
  },

  /**
   * Check resource for invalidation
   */
  check_resource_invalidation: {
    description: 'Check if a resource preview needs to be regenerated',
    parameters: z.object({
      path: z.string().describe('Resource path to check'),
    }),
    execute: async (params: { path: string }) => {
      validateResourcePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('resource.check_invalidation', params);
    },
  },
};
