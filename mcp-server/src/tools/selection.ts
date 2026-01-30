/**
 * Selection tools for Godot MCP
 * Provides tools for managing node selection in the Godot editor
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import { validateNodePath } from '../validation.js';

export const selectionTools = {
  /**
   * Get currently selected nodes in the editor
   */
  get_selected_nodes: {
    description: 'Get the list of currently selected nodes in the Godot editor',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('selection.get_selected', {});
    },
  },

  /**
   * Add a node to the selection
   */
  select_node: {
    description: 'Add a node to the current selection in the Godot editor',
    parameters: z.object({
      node_path: z.string().describe('Path to the node to select'),
    }),
    execute: async (params: { node_path: string }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('selection.select', params);
    },
  },

  /**
   * Remove a node from the selection
   */
  deselect_node: {
    description: 'Remove a node from the current selection in the Godot editor',
    parameters: z.object({
      node_path: z.string().describe('Path to the node to deselect'),
    }),
    execute: async (params: { node_path: string }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('selection.deselect', params);
    },
  },

  /**
   * Clear all node selections
   */
  clear_selection: {
    description: 'Clear all selected nodes in the Godot editor',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('selection.clear', {});
    },
  },
};
