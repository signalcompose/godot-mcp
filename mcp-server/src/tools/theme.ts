/**
 * Theme tools for Godot MCP
 * Provides tools for accessing Godot editor theme information
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import { validateIdentifier } from '../validation.js';

export const themeTools = {
  /**
   * Get the editor theme
   */
  get_editor_theme: {
    description: 'Get information about the current Godot editor theme',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('theme.get_editor_theme', {});
    },
  },

  /**
   * Get a theme color
   */
  get_theme_color: {
    description: 'Get a specific color from the editor theme',
    parameters: z.object({
      color_name: z
        .string()
        .describe('Name of the color to get (e.g., "accent_color", "font_color", "error_color")'),
      node_type: z
        .string()
        .optional()
        .describe('Node type context for the color (default: "Editor")'),
    }),
    execute: async (params: { color_name: string; node_type?: string }) => {
      validateIdentifier(params.color_name, 'color name');
      if (params.node_type) {
        validateIdentifier(params.node_type, 'node type');
      }
      const client = getGodotClient();
      return await client.sendRequest('theme.get_color', params);
    },
  },

  /**
   * Get a theme icon
   */
  get_theme_icon: {
    description: 'Get information about a theme icon',
    parameters: z.object({
      icon_name: z
        .string()
        .describe('Name of the icon to get (e.g., "Node", "Script", "PackedScene")'),
      node_type: z
        .string()
        .optional()
        .describe('Node type context for the icon (default: "EditorIcons")'),
    }),
    execute: async (params: { icon_name: string; node_type?: string }) => {
      validateIdentifier(params.icon_name, 'icon name');
      if (params.node_type) {
        validateIdentifier(params.node_type, 'node type');
      }
      const client = getGodotClient();
      return await client.sendRequest('theme.get_icon', params);
    },
  },
};
