/**
 * Script tools for Godot MCP
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';

export const scriptTools = {
  /**
   * List all scripts in the project
   */
  list_scripts: {
    description: 'List all GDScript files (.gd) in the Godot project',
    parameters: z.object({
      path: z.string().optional().describe('Directory path to search (e.g., "res://scripts/")'),
    }),
    execute: async (params: { path?: string }) => {
      const client = getGodotClient();
      return await client.sendRequest('script.list', params);
    },
  },

  /**
   * Read a script file
   */
  read_script: {
    description: 'Read a GDScript file and get its content and metadata',
    parameters: z.object({
      path: z.string().describe('Path to the script file (e.g., "res://scripts/player.gd")'),
    }),
    execute: async (params: { path: string }) => {
      const client = getGodotClient();
      return await client.sendRequest('script.read', params);
    },
  },

  /**
   * Create a new script
   */
  create_script: {
    description: 'Create a new GDScript file',
    parameters: z.object({
      path: z.string().describe('Path for the new script file (e.g., "res://scripts/enemy.gd")'),
      extends_class: z.string().optional().describe('Class to extend (e.g., "CharacterBody2D")'),
      class_name: z.string().optional().describe('Class name for the script'),
      content: z.string().optional().describe('Initial script content (overrides template)'),
    }),
    execute: async (params: {
      path: string;
      extends_class?: string;
      class_name?: string;
      content?: string;
    }) => {
      const client = getGodotClient();
      return await client.sendRequest('script.create', params);
    },
  },

  /**
   * Modify an existing script
   */
  modify_script: {
    description: 'Modify an existing GDScript file',
    parameters: z.object({
      path: z.string().describe('Path to the script file'),
      content: z.string().describe('New content for the script'),
    }),
    execute: async (params: { path: string; content: string }) => {
      const client = getGodotClient();
      return await client.sendRequest('script.modify', params);
    },
  },

  /**
   * Get script metadata
   */
  get_script_metadata: {
    description: 'Get metadata about a script (functions, signals, properties)',
    parameters: z.object({
      path: z.string().describe('Path to the script file'),
    }),
    execute: async (params: { path: string }) => {
      const client = getGodotClient();
      return await client.sendRequest('script.get_metadata', params);
    },
  },

  /**
   * Add a function to a script
   */
  add_function: {
    description: 'Add a new function to a GDScript file',
    parameters: z.object({
      path: z.string().describe('Path to the script file'),
      function_name: z.string().describe('Name of the function'),
      parameters: z.string().optional().describe('Function parameters (e.g., "speed: float, direction: Vector2")'),
      return_type: z.string().optional().describe('Return type (e.g., "void", "int", "Vector2")'),
      body: z.string().optional().describe('Function body (without indentation)'),
    }),
    execute: async (params: {
      path: string;
      function_name: string;
      parameters?: string;
      return_type?: string;
      body?: string;
    }) => {
      const client = getGodotClient();
      return await client.sendRequest('script.add_function', params);
    },
  },
};
