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
  validateFilterPattern,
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
        .string()
        .optional()
        .describe(
          'JSON-encoded key-value pairs of node properties (e.g., \'{"position": {"x": 0, "y": 100}}\')'
        ),
    }),
    execute: async (params: {
      parent_path: string;
      node_type: string;
      node_name: string;
      properties?: string;
    }) => {
      validateNodePath(params.parent_path);
      validateIdentifier(params.node_type, 'node type');
      validateIdentifier(params.node_name, 'node name');
      // Parse JSON string properties back to object for Godot
      const godotParams: Record<string, unknown> = {
        parent_path: params.parent_path,
        node_type: params.node_type,
        node_name: params.node_name,
      };
      if (params.properties) {
        try {
          godotParams.properties = JSON.parse(params.properties);
        } catch (e) {
          const detail = e instanceof Error ? e.message : String(e);
          throw new Error(`Invalid JSON in properties parameter: ${detail}`);
        }
      }
      const client = getGodotClient();
      return await client.sendRequest('node.add', godotParams);
    },
  },

  /**
   * Modify a node's properties
   */
  modify_node: {
    description: "Modify a node's properties in the current scene",
    parameters: z.object({
      node_path: z.string().describe('Path to the node to modify'),
      properties: z
        .string()
        .describe(
          'JSON-encoded key-value pairs of properties to set (e.g., \'{"position": {"x": 0, "y": 100}}\')'
        ),
    }),
    execute: async (params: { node_path: string; properties: string }) => {
      validateNodePath(params.node_path);
      // Parse JSON string properties back to object for Godot
      let parsedProps: Record<string, unknown>;
      try {
        parsedProps = JSON.parse(params.properties);
      } catch (e) {
        const detail = e instanceof Error ? e.message : String(e);
        throw new Error(`Invalid JSON in properties parameter: ${detail}`);
      }
      const client = getGodotClient();
      return await client.sendRequest('node.modify', {
        node_path: params.node_path,
        properties: parsedProps,
      });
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
      validateIdentifier(params.new_name, 'node name');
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
        validateIdentifier(params.name, 'node name');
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
        validateIdentifier(params.new_name, 'node name');
      }
      const client = getGodotClient();
      return await client.sendRequest('node.duplicate', params);
    },
  },

  /**
   * Get groups a node belongs to
   */
  get_node_groups: {
    description: 'Get the list of groups a node belongs to',
    parameters: z.object({
      node_path: z.string().describe('Path to the node'),
    }),
    execute: async (params: { node_path: string }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('node.get_groups', params);
    },
  },

  /**
   * Add a node to a group
   */
  add_node_to_group: {
    description: 'Add a node to a group',
    parameters: z.object({
      node_path: z.string().describe('Path to the node'),
      group_name: z.string().describe('Name of the group to add the node to'),
      persistent: z
        .boolean()
        .optional()
        .describe('If true, the group will be saved to the scene file'),
    }),
    execute: async (params: { node_path: string; group_name: string; persistent?: boolean }) => {
      validateNodePath(params.node_path);
      validateIdentifier(params.group_name, 'group name');
      const client = getGodotClient();
      return await client.sendRequest('node.add_to_group', params);
    },
  },

  /**
   * Remove a node from a group
   */
  remove_node_from_group: {
    description: 'Remove a node from a group',
    parameters: z.object({
      node_path: z.string().describe('Path to the node'),
      group_name: z.string().describe('Name of the group to remove the node from'),
    }),
    execute: async (params: { node_path: string; group_name: string }) => {
      validateNodePath(params.node_path);
      validateIdentifier(params.group_name, 'group name');
      const client = getGodotClient();
      return await client.sendRequest('node.remove_from_group', params);
    },
  },

  /**
   * Find nodes matching a pattern
   */
  find_nodes: {
    description: 'Find child nodes matching a pattern or type',
    parameters: z.object({
      node_path: z.string().describe('Path to the starting node'),
      pattern: z.string().describe('Pattern to match node names (supports * wildcard)'),
      type: z.string().optional().describe('Optional type filter (e.g., "Sprite2D")'),
      recursive: z.boolean().optional().describe('Search recursively in children (default: true)'),
      owned: z.boolean().optional().describe('Only match nodes with an owner (default: true)'),
    }),
    execute: async (params: {
      node_path: string;
      pattern: string;
      type?: string;
      recursive?: boolean;
      owned?: boolean;
    }) => {
      validateNodePath(params.node_path);
      validateFilterPattern(params.pattern, 'node pattern');
      if (params.type) {
        validateIdentifier(params.type, 'type filter');
      }
      const client = getGodotClient();
      return await client.sendRequest('node.find', params);
    },
  },

  /**
   * Reorder a node among its siblings
   */
  reorder_node: {
    description: 'Change the position of a node among its siblings',
    parameters: z.object({
      node_path: z.string().describe('Path to the node to reorder'),
      new_index: z.number().int().min(0).describe('New index position among siblings'),
    }),
    execute: async (params: { node_path: string; new_index: number }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('node.reorder', params);
    },
  },

  /**
   * Get signal connections of a node
   */
  get_signal_connections: {
    description: 'Get all signal connections from a node',
    parameters: z.object({
      node_path: z.string().describe('Path to the node'),
      signal_name: z.string().optional().describe('Filter by specific signal name'),
    }),
    execute: async (params: { node_path: string; signal_name?: string }) => {
      validateNodePath(params.node_path);
      if (params.signal_name) {
        validateIdentifier(params.signal_name, 'signal name');
      }
      const client = getGodotClient();
      return await client.sendRequest('node.get_signal_connections', params);
    },
  },

  /**
   * Disconnect a signal
   */
  disconnect_signal: {
    description: 'Disconnect a signal connection between two nodes',
    parameters: z.object({
      source_path: z.string().describe('Path to the node emitting the signal'),
      signal_name: z.string().describe('Name of the signal to disconnect'),
      target_path: z.string().describe('Path to the target node'),
      method_name: z.string().describe('Name of the connected method'),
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
      return await client.sendRequest('node.disconnect_signal', params);
    },
  },

  /**
   * Set the owner of a node
   */
  set_node_owner: {
    description: 'Set the owner of a node (determines which scene it belongs to)',
    parameters: z.object({
      node_path: z.string().describe('Path to the node'),
      owner_path: z.string().describe('Path to the new owner node (use "." for scene root)'),
    }),
    execute: async (params: { node_path: string; owner_path: string }) => {
      validateNodePath(params.node_path);
      validateNodePath(params.owner_path);
      const client = getGodotClient();
      return await client.sendRequest('node.set_owner', params);
    },
  },
};
