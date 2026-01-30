/**
 * Scene tools for Godot MCP
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import { validateScenePath, validateResourcePath } from '../validation.js';

export const sceneTools = {
  /**
   * List all scenes in the project
   */
  list_scenes: {
    description: 'List all scene files (.tscn) in the Godot project',
    parameters: z.object({
      path: z.string().optional().describe('Directory path to search (e.g., "res://scenes/")'),
    }),
    execute: async (params: { path?: string }) => {
      if (params.path) {
        validateResourcePath(params.path);
      }
      const client = getGodotClient();
      return await client.sendRequest('scene.list', params);
    },
  },

  /**
   * Read a scene and get its structure
   */
  read_scene: {
    description: 'Read a scene file and get its node structure',
    parameters: z.object({
      path: z.string().describe('Path to the scene file (e.g., "res://scenes/player.tscn")'),
      include_properties: z.boolean().optional().describe('Include node properties in the output'),
    }),
    execute: async (params: { path: string; include_properties?: boolean }) => {
      validateScenePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('scene.read', params);
    },
  },

  /**
   * Create a new scene
   */
  create_scene: {
    description: 'Create a new scene with a root node',
    parameters: z.object({
      path: z.string().describe('Path for the new scene file (e.g., "res://scenes/enemy.tscn")'),
      root_type: z.string().describe('Type of the root node (e.g., "Node2D", "CharacterBody2D")'),
      root_name: z.string().optional().describe('Name of the root node'),
    }),
    execute: async (params: { path: string; root_type: string; root_name?: string }) => {
      validateScenePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('scene.create', params);
    },
  },

  /**
   * Save the current scene
   */
  save_scene: {
    description: 'Save the currently open scene in Godot Editor',
    parameters: z.object({
      path: z
        .string()
        .optional()
        .describe('Path to save the scene (uses current path if not specified)'),
    }),
    execute: async (params: { path?: string }) => {
      if (params.path) {
        validateScenePath(params.path);
      }
      const client = getGodotClient();
      return await client.sendRequest('scene.save', params);
    },
  },

  /**
   * Open a scene in the editor
   */
  open_scene: {
    description: 'Open a scene in the Godot Editor',
    parameters: z.object({
      path: z.string().describe('Path to the scene file to open'),
    }),
    execute: async (params: { path: string }) => {
      validateScenePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('scene.open', params);
    },
  },

  /**
   * Get the currently open scene
   */
  get_current_scene: {
    description: 'Get information about the currently open scene in the editor',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('scene.get_current');
    },
  },
};
