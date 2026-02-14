/**
 * Connection tools for Godot MCP
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import type { ProjectInfo } from '../types.js';

/**
 * Tool definitions for connection management
 */
export const connectionTools = {
  /**
   * Check connection status with Godot
   */
  godot_connect: {
    description: 'Connect to Godot Editor and verify the connection is working',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();

      try {
        await client.connect();
        const status = await client.sendRequest<ProjectInfo>('connection.status');
        return {
          connected: true,
          godot_version: status.godot_version,
          project_name: status.project_name,
          project_path: status.project_path,
          message: `Connected to Godot ${status.godot_version} - Project: ${status.project_name}`,
        };
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message || `${error.name || 'Error'}: ${String(error)}`
            : String(error);
        return {
          connected: false,
          error: errorMessage,
          message: `Failed to connect to Godot: ${errorMessage}`,
          host: client.url,
          troubleshooting: [
            'Ensure Godot Editor is running with a project open',
            'Verify the godot_mcp plugin is enabled in Project Settings > Plugins',
            'Check that the WebSocket server is running on the correct port',
            `Set GODOT_MCP_HOST env to change the host (current: ${client.url})`,
          ],
        };
      }
    },
  },

  /**
   * Get detailed connection status
   */
  godot_status: {
    description: 'Get detailed status of the connection to Godot Editor',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();

      if (!client.isConnected()) {
        return {
          connected: false,
          message: 'Not connected to Godot',
        };
      }

      try {
        const status = await client.sendRequest<ProjectInfo>('connection.status');
        return {
          connected: true,
          ...status,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          connected: false,
          error: errorMessage,
        };
      }
    },
  },

  /**
   * Ping Godot to check if connection is alive
   */
  godot_ping: {
    description: 'Ping Godot Editor to check if the connection is responsive',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();

      try {
        const start = Date.now();
        await client.sendRequest('connection.ping');
        const latency = Date.now() - start;
        return {
          success: true,
          latency_ms: latency,
          message: `Pong! Latency: ${latency}ms`,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          success: false,
          error: errorMessage,
        };
      }
    },
  },
};
