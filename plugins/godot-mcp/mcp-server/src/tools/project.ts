/**
 * Project tools for Godot MCP
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import {
  validateResourcePath,
  validateScenePath,
  validateScriptPath,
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
      value: z
        .union([z.string(), z.number(), z.boolean()])
        .describe('Value to set for the setting'),
    }),
    execute: async (params: { setting: string; value: string | number | boolean }) => {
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

  // === EditorInterface tools ===

  /**
   * Switch editor main screen
   */
  set_main_screen_editor: {
    description: 'Switch the main editor screen (2D, 3D, Script, AssetLib)',
    parameters: z.object({
      screen_name: z
        .string()
        .describe('Name of the editor screen: "2D", "3D", "Script", or "AssetLib"'),
    }),
    execute: async (params: { screen_name: string }) => {
      const client = getGodotClient();
      return await client.sendRequest('project.set_main_screen_editor', params);
    },
  },

  /**
   * Get list of open scenes
   */
  get_open_scenes: {
    description: 'Get the list of currently open scenes in the editor',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('project.get_open_scenes', {});
    },
  },

  /**
   * Inspect an object in the editor inspector
   */
  inspect_object: {
    description: 'Open a node in the editor inspector panel',
    parameters: z.object({
      node_path: z.string().describe('Path to the node to inspect'),
      property: z.string().optional().describe('Property to focus on in the inspector'),
    }),
    execute: async (params: { node_path: string; property?: string }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('project.inspect_object', params);
    },
  },

  /**
   * Edit a resource in the editor
   */
  edit_resource: {
    description: 'Open a resource for editing in the Godot editor',
    parameters: z.object({
      path: z.string().describe('Path to the resource file (e.g., "res://materials/metal.tres")'),
    }),
    execute: async (params: { path: string }) => {
      validateResourcePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('project.edit_resource', params);
    },
  },

  /**
   * Edit a script in the editor
   */
  edit_script: {
    description: 'Open a script in the Godot script editor',
    parameters: z.object({
      path: z.string().describe('Path to the script file (e.g., "res://scripts/player.gd")'),
      line: z.number().int().min(0).optional().describe('Line number to navigate to'),
      column: z.number().int().min(0).optional().describe('Column number to navigate to'),
    }),
    execute: async (params: { path: string; line?: number; column?: number }) => {
      validateScriptPath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('project.edit_script', params);
    },
  },

  /**
   * Mark the current scene as unsaved
   */
  mark_scene_as_unsaved: {
    description: 'Mark the currently edited scene as having unsaved changes',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('project.mark_scene_as_unsaved', {});
    },
  },

  // === Project settings tools ===

  /**
   * Get a specific project setting
   */
  get_project_setting: {
    description: 'Get a specific project setting value by path',
    parameters: z.object({
      setting: z
        .string()
        .describe('Setting path (e.g., "application/config/name", "physics/2d/default_gravity")'),
    }),
    execute: async (params: { setting: string }) => {
      validateSettingsCategory(params.setting);
      const client = getGodotClient();
      return await client.sendRequest('project.get_project_setting', params);
    },
  },

  /**
   * Set a specific project setting
   */
  set_project_setting: {
    description: 'Set a project setting value (saves to project.godot)',
    parameters: z.object({
      setting: z.string().describe('Setting path (e.g., "application/config/name")'),
      value: z
        .union([z.string(), z.number(), z.boolean()])
        .describe('Value to set for the setting'),
    }),
    execute: async (params: { setting: string; value: string | number | boolean }) => {
      validateSettingsCategory(params.setting);
      const client = getGodotClient();
      return await client.sendRequest('project.set_project_setting', params);
    },
  },

  /**
   * Remove an input action
   */
  remove_input_action: {
    description: 'Remove an input action from the project',
    parameters: z.object({
      action_name: z.string().describe('Name of the input action to remove'),
    }),
    execute: async (params: { action_name: string }) => {
      validateIdentifier(params.action_name, 'action name');
      const client = getGodotClient();
      return await client.sendRequest('project.remove_input_action', params);
    },
  },

  /**
   * Add an input event to an action
   */
  add_input_event: {
    description: 'Add an input event (key, mouse button, joypad) to an existing input action',
    parameters: z.object({
      action_name: z.string().describe('Name of the input action'),
      event_type: z
        .string()
        .describe('Type of event: "key", "mouse_button", "joypad_button", "joypad_motion"'),
      keycode: z
        .string()
        .optional()
        .describe('Key name for key events (e.g., "Space", "W", "Escape")'),
      button_index: z
        .number()
        .int()
        .min(0)
        .optional()
        .describe('Button index for mouse/joypad button events'),
      axis: z.number().int().min(0).optional().describe('Axis index for joypad motion events'),
      axis_value: z
        .number()
        .optional()
        .describe('Axis value for joypad motion events (-1.0 or 1.0)'),
    }),
    execute: async (params: {
      action_name: string;
      event_type: string;
      keycode?: string;
      button_index?: number;
      axis?: number;
      axis_value?: number;
    }) => {
      validateIdentifier(params.action_name, 'action name');
      const client = getGodotClient();
      return await client.sendRequest('project.add_input_event', params);
    },
  },

  /**
   * Remove an input event from an action
   */
  remove_input_event: {
    description: 'Remove an input event from an action by index',
    parameters: z.object({
      action_name: z.string().describe('Name of the input action'),
      event_index: z.number().int().min(0).describe('Index of the event to remove'),
    }),
    execute: async (params: { action_name: string; event_index: number }) => {
      validateIdentifier(params.action_name, 'action name');
      const client = getGodotClient();
      return await client.sendRequest('project.remove_input_event', params);
    },
  },
};
