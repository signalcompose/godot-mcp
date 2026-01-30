/**
 * Undo/Redo tools for Godot MCP
 * Provides tools for managing undo/redo history in the Godot editor
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';

export const undoredoTools = {
  /**
   * Undo the last action
   */
  undo_action: {
    description: 'Undo the last action in the Godot editor',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('undoredo.undo', {});
    },
  },

  /**
   * Redo the previously undone action
   */
  redo_action: {
    description: 'Redo the previously undone action in the Godot editor',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('undoredo.redo', {});
    },
  },

  /**
   * Get the undo/redo history
   */
  get_undo_history: {
    description: 'Get the undo/redo history information',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('undoredo.get_history', {});
    },
  },

  /**
   * Clear undo/redo history
   */
  clear_undo_history: {
    description: 'Clear the undo/redo history for the current scene',
    parameters: z.object({
      confirm: z
        .boolean()
        .describe('Must be true to confirm clearing history (this action cannot be undone)'),
    }),
    execute: async (params: { confirm: boolean }) => {
      if (!params.confirm) {
        return {
          error: 'Must set confirm to true to clear history. This action cannot be undone.',
        };
      }
      const client = getGodotClient();
      return await client.sendRequest('undoredo.clear_history', params);
    },
  },
};
