/**
 * Project tools for Godot MCP
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import {
  validateResourcePath,
  validateScenePath,
  validateNodePath,
  validateIdentifier,
  validateSettingsCategory,
  validateFilterPattern,
} from '../validation.js';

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
      if (params.type) {
        validateFilterPattern(params.type, 'resource type');
      }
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
      if (params.category) {
        validateSettingsCategory(params.category);
      }
      const client = getGodotClient();
      return await client.sendRequest('project.get_settings', params);
    },
  },

  /**
   * Save all open scenes
   */
  save_all_scenes: {
    description: 'Save all currently open and modified scenes in the editor',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('project.save_all_scenes', {});
    },
  },

  /**
   * Select a node in the editor
   */
  select_node_in_editor: {
    description: 'Select and focus on a node in the Godot editor (opens in inspector)',
    parameters: z.object({
      node_path: z.string().describe('Path to the node to select and edit'),
    }),
    execute: async (params: { node_path: string }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('project.select_node_in_editor', params);
    },
  },

  /**
   * Reload a scene from disk
   */
  reload_scene_from_disk: {
    description: 'Reload a scene from disk, discarding any unsaved changes',
    parameters: z.object({
      path: z.string().describe('Path to the scene file to reload'),
    }),
    execute: async (params: { path: string }) => {
      validateScenePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('project.reload_scene_from_disk', params);
    },
  },

  /**
   * Get an editor setting
   */
  get_editor_setting: {
    description: 'Get a Godot editor setting value',
    parameters: z.object({
      setting: z.string().describe('Setting path (e.g., "interface/editor/editor_language")'),
    }),
    execute: async (params: { setting: string }) => {
      validateSettingsCategory(params.setting);
      const client = getGodotClient();
      return await client.sendRequest('project.get_editor_setting', params);
    },
  },

  /**
   * Set an editor setting
   */
  set_editor_setting: {
    description: 'Set a Godot editor setting value',
    parameters: z.object({
      setting: z.string().describe('Setting path (e.g., "interface/editor/editor_language")'),
      value: z.unknown().describe('Value to set for the setting'),
    }),
    execute: async (params: { setting: string; value: unknown }) => {
      validateSettingsCategory(params.setting);
      const client = getGodotClient();
      return await client.sendRequest('project.set_editor_setting', params);
    },
  },

  /**
   * Get input actions defined in the project
   */
  get_input_actions: {
    description: 'Get all input actions defined in the project',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('project.get_input_actions', {});
    },
  },

  /**
   * Add a new input action to the project
   */
  add_input_action: {
    description: 'Add a new input action to the project',
    parameters: z.object({
      action_name: z.string().describe('Name of the input action (e.g., "jump", "move_left")'),
      deadzone: z
        .number()
        .min(0)
        .max(1)
        .optional()
        .describe('Deadzone for the action (default: 0.5)'),
    }),
    execute: async (params: { action_name: string; deadzone?: number }) => {
      validateIdentifier(params.action_name, 'action name');
      const client = getGodotClient();
      return await client.sendRequest('project.add_input_action', params);
    },
  },
};
