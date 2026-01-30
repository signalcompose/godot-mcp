/**
 * Node tools for Godot MCP
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import {
  validateNodePath,
  validateScriptPath,
  validateScenePath,
  validateIdentifier,
} from '../validation.js';

export const nodeTools = {
  /**
   * Add a node to a scene
   */
  add_node: {
    description: 'Add a new node to the current scene',
    parameters: z.object({
      parent_path: z
        .string()
        .describe('Node path of the parent (e.g., ".", "Player", "Player/Sprite2D")'),
      node_type: z.string().describe('Type of node to add (e.g., "Sprite2D", "CollisionShape2D")'),
      node_name: z.string().describe('Name for the new node'),
      properties: z
        .record(z.unknown())
        .optional()
        .describe('Initial properties to set on the node'),
    }),
    execute: async (params: {
      parent_path: string;
      node_type: string;
      node_name: string;
      properties?: Record<string, unknown>;
    }) => {
      validateNodePath(params.parent_path);
      validateIdentifier(params.node_type, 'node type');
      validateNodePath(params.node_name);
      const client = getGodotClient();
      return await client.sendRequest('node.add', params);
    },
  },

  /**
   * Modify a node's properties
   */
  modify_node: {
    description: "Modify a node's properties in the current scene",
    parameters: z.object({
      node_path: z.string().describe('Path to the node to modify'),
      properties: z.record(z.unknown()).describe('Properties to set on the node'),
    }),
    execute: async (params: { node_path: string; properties: Record<string, unknown> }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('node.modify', params);
    },
  },

  /**
   * Delete a node from a scene
   */
  delete_node: {
    description: 'Delete a node from the current scene',
    parameters: z.object({
      node_path: z.string().describe('Path to the node to delete'),
    }),
    execute: async (params: { node_path: string }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('node.delete', params);
    },
  },

  /**
   * Get node information
   */
  get_node_info: {
    description: 'Get detailed information about a node',
    parameters: z.object({
      node_path: z.string().describe('Path to the node'),
      include_children: z.boolean().optional().describe('Include information about child nodes'),
    }),
    execute: async (params: { node_path: string; include_children?: boolean }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('node.get_info', params);
    },
  },

  /**
   * Rename a node
   */
  rename_node: {
    description: 'Rename a node in the current scene',
    parameters: z.object({
      node_path: z.string().describe('Path to the node to rename'),
      new_name: z.string().describe('New name for the node'),
    }),
    execute: async (params: { node_path: string; new_name: string }) => {
      validateNodePath(params.node_path);
      validateNodePath(params.new_name);
      const client = getGodotClient();
      return await client.sendRequest('node.rename', params);
    },
  },

  /**
   * Move a node to a new parent
   */
  reparent_node: {
    description: 'Move a node to a new parent in the scene tree',
    parameters: z.object({
      node_path: z.string().describe('Path to the node to move'),
      new_parent_path: z.string().describe('Path to the new parent node'),
    }),
    execute: async (params: { node_path: string; new_parent_path: string }) => {
      validateNodePath(params.node_path);
      validateNodePath(params.new_parent_path);
      const client = getGodotClient();
      return await client.sendRequest('node.reparent', params);
    },
  },

  /**
   * Connect a signal
   */
  connect_signal: {
    description: 'Connect a signal from one node to a method on another node',
    parameters: z.object({
      source_path: z.string().describe('Path to the node emitting the signal'),
      signal_name: z.string().describe('Name of the signal to connect'),
      target_path: z.string().describe('Path to the target node'),
      method_name: z.string().describe('Name of the method to call'),
    }),
    execute: async (params: {
      source_path: string;
      signal_name: string;
      target_path: string;
      method_name: string;
    }) => {
      validateNodePath(params.source_path);
      validateIdentifier(params.signal_name, 'signal name');
      validateNodePath(params.target_path);
      validateIdentifier(params.method_name, 'method name');
      const client = getGodotClient();
      return await client.sendRequest('node.connect_signal', params);
    },
  },

  /**
   * Attach a script to a node
   */
  attach_script: {
    description: 'Attach a script to a node',
    parameters: z.object({
      node_path: z.string().describe('Path to the node'),
      script_path: z.string().describe('Path to the script file'),
    }),
    execute: async (params: { node_path: string; script_path: string }) => {
      validateNodePath(params.node_path);
      validateScriptPath(params.script_path);
      const client = getGodotClient();
      return await client.sendRequest('node.attach_script', params);
    },
  },

  /**
   * Instance a scene as a child node
   */
  instance_scene: {
    description: 'Instance a scene (.tscn) as a child of a node in the current scene',
    parameters: z.object({
      scene_path: z
        .string()
        .describe('Path to the scene file to instance (e.g., "res://scenes/enemy.tscn")'),
      parent_path: z.string().describe('Path to the parent node (e.g., ".", "World/Enemies")'),
      name: z.string().optional().describe('Custom name for the instanced node'),
    }),
    execute: async (params: { scene_path: string; parent_path: string; name?: string }) => {
      validateScenePath(params.scene_path);
      validateNodePath(params.parent_path);
      if (params.name) {
        validateNodePath(params.name);
      }
      const client = getGodotClient();
      return await client.sendRequest('node.instance', params);
    },
  },

  /**
   * Duplicate a node
   */
  duplicate_node: {
    description: 'Duplicate a node in the current scene',
    parameters: z.object({
      node_path: z.string().describe('Path to the node to duplicate'),
      new_name: z.string().optional().describe('Custom name for the duplicated node'),
    }),
    execute: async (params: { node_path: string; new_name?: string }) => {
      validateNodePath(params.node_path);
      if (params.new_name) {
        validateNodePath(params.new_name);
      }
      const client = getGodotClient();
      return await client.sendRequest('node.duplicate', params);
    },
  },
};
