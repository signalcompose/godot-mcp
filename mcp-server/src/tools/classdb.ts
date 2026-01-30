/**
 * ClassDB tools for Godot MCP
 * Provides tools for querying Godot's class database
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import { validateIdentifier, validateFilterPattern } from '../validation.js';

export const classdbTools = {
  /**
   * Get list of all registered classes
   */
  get_class_list: {
    description: 'Get the list of all registered classes in Godot',
    parameters: z.object({
      filter: z.string().optional().describe('Optional filter pattern to match class names'),
    }),
    execute: async (params: { filter?: string }) => {
      if (params.filter) {
        validateFilterPattern(params.filter, 'filter');
      }
      const client = getGodotClient();
      return await client.sendRequest('classdb.get_class_list', params);
    },
  },

  /**
   * Get class hierarchy (parent classes)
   */
  get_class_hierarchy: {
    description: 'Get the inheritance hierarchy of a class (all parent classes)',
    parameters: z.object({
      class_name: z.string().describe('Name of the class to get hierarchy for'),
    }),
    execute: async (params: { class_name: string }) => {
      validateIdentifier(params.class_name, 'class name');
      const client = getGodotClient();
      return await client.sendRequest('classdb.get_class_hierarchy', params);
    },
  },

  /**
   * Get detailed class information
   */
  get_class_info: {
    description:
      'Get detailed information about a class including methods, properties, and signals',
    parameters: z.object({
      class_name: z.string().describe('Name of the class to get information for'),
      include_methods: z.boolean().optional().describe('Include method list (default: false)'),
      include_properties: z.boolean().optional().describe('Include property list (default: true)'),
      include_signals: z.boolean().optional().describe('Include signal list (default: true)'),
    }),
    execute: async (params: {
      class_name: string;
      include_methods?: boolean;
      include_properties?: boolean;
      include_signals?: boolean;
    }) => {
      validateIdentifier(params.class_name, 'class name');
      const client = getGodotClient();
      return await client.sendRequest('classdb.get_class_info', params);
    },
  },

  /**
   * Get classes that inherit from a specific class
   */
  get_inherited_classes: {
    description: 'Get all classes that inherit from a specific class',
    parameters: z.object({
      class_name: z.string().describe('Name of the base class'),
      direct_only: z.boolean().optional().describe('Only return direct children (default: false)'),
    }),
    execute: async (params: { class_name: string; direct_only?: boolean }) => {
      validateIdentifier(params.class_name, 'class name');
      const client = getGodotClient();
      return await client.sendRequest('classdb.get_inherited_classes', params);
    },
  },
};
