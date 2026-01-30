/**
 * Script tools for Godot MCP
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import {
  validateScriptPath,
  validateResourcePath,
  validateContentSize,
  validateIdentifier,
} from '../validation.js';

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
      // Validate path if provided
      if (params.path) {
        validateResourcePath(params.path);
      }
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
      validateScriptPath(params.path);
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
      validateScriptPath(params.path);
      if (params.extends_class) {
        validateIdentifier(params.extends_class, 'extends class');
      }
      if (params.class_name) {
        validateIdentifier(params.class_name, 'class name');
      }
      if (params.content) {
        validateContentSize(params.content);
      }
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
      validateScriptPath(params.path);
      validateContentSize(params.content);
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
      validateScriptPath(params.path);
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
      parameters: z
        .string()
        .optional()
        .describe('Function parameters (e.g., "speed: float, direction: Vector2")'),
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
      validateScriptPath(params.path);
      validateIdentifier(params.function_name, 'function name');
      if (params.return_type) {
        validateIdentifier(params.return_type, 'return type');
      }
      if (params.body) {
        validateContentSize(params.body, 100_000); // Smaller limit for function body
      }
      const client = getGodotClient();
      return await client.sendRequest('script.add_function', params);
    },
  },

  /**
   * Add a signal to a script
   */
  add_signal: {
    description: 'Add a signal definition to a GDScript file',
    parameters: z.object({
      path: z.string().describe('Path to the script file'),
      signal_name: z.string().describe('Name of the signal'),
      parameters: z
        .array(
          z.object({
            name: z.string().describe('Parameter name'),
            type: z.string().optional().describe('Parameter type'),
          })
        )
        .optional()
        .describe('Signal parameters'),
    }),
    execute: async (params: {
      path: string;
      signal_name: string;
      parameters?: Array<{ name: string; type?: string }>;
    }) => {
      validateScriptPath(params.path);
      validateIdentifier(params.signal_name, 'signal name');
      if (params.parameters) {
        for (const param of params.parameters) {
          validateIdentifier(param.name, 'parameter name');
          if (param.type) {
            validateIdentifier(param.type, 'parameter type');
          }
        }
      }
      const client = getGodotClient();
      return await client.sendRequest('script.add_signal', params);
    },
  },

  /**
   * Add an export variable to a script
   */
  add_export: {
    description: 'Add an @export variable to a GDScript file',
    parameters: z.object({
      path: z.string().describe('Path to the script file'),
      var_name: z.string().describe('Variable name'),
      type: z.string().describe('Variable type (e.g., "int", "float", "String", "Vector2")'),
      default_value: z.string().optional().describe('Default value for the variable'),
      hint: z.string().optional().describe('Export hint (e.g., "range(0, 100)", "enum", "flags")'),
    }),
    execute: async (params: {
      path: string;
      var_name: string;
      type: string;
      default_value?: string;
      hint?: string;
    }) => {
      validateScriptPath(params.path);
      validateIdentifier(params.var_name, 'variable name');
      validateIdentifier(params.type, 'type');
      const client = getGodotClient();
      return await client.sendRequest('script.add_export', params);
    },
  },

  /**
   * Add a property/variable to a script
   */
  add_property: {
    description: 'Add a variable to a GDScript file',
    parameters: z.object({
      path: z.string().describe('Path to the script file'),
      var_name: z.string().describe('Variable name'),
      type: z.string().optional().describe('Variable type (e.g., "int", "float", "String")'),
      default_value: z.string().optional().describe('Default value for the variable'),
    }),
    execute: async (params: {
      path: string;
      var_name: string;
      type?: string;
      default_value?: string;
    }) => {
      validateScriptPath(params.path);
      validateIdentifier(params.var_name, 'variable name');
      if (params.type) {
        validateIdentifier(params.type, 'type');
      }
      const client = getGodotClient();
      return await client.sendRequest('script.add_property', params);
    },
  },
};
