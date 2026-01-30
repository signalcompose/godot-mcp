#!/usr/bin/env node

/**
 * Godot MCP Server
 *
 * Connects Claude Code to Godot 4.x game engine via Model Context Protocol.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { zodToJsonSchema } from 'zod-to-json-schema';

import { getGodotClient } from './godot-client.js';
import { connectionTools } from './tools/connection.js';
import { projectTools } from './tools/project.js';
import { sceneTools } from './tools/scene.js';
import { scriptTools } from './tools/script.js';
import { nodeTools } from './tools/node.js';
import { runtimeTools } from './tools/runtime.js';

// All tools combined
const allTools = {
  ...connectionTools,
  ...projectTools,
  ...sceneTools,
  ...scriptTools,
  ...nodeTools,
  ...runtimeTools,
};

type ToolName = keyof typeof allTools;

/**
 * Convert tool definitions to MCP tool format using zod-to-json-schema
 */
function convertToMCPTools(): Tool[] {
  return Object.entries(allTools).map(([name, tool]) => {
    const jsonSchema = zodToJsonSchema(tool.parameters, {
      $refStrategy: 'none',
      target: 'openApi3',
    });

    return {
      name,
      description: tool.description,
      inputSchema: jsonSchema as Tool['inputSchema'],
    };
  });
}

/**
 * Sanitize error messages to prevent information leakage
 */
function sanitizeError(error: unknown): { code: string; message: string } {
  const err = error as Error;
  const message = err.message || 'Unknown error';

  // File system errors
  if (message.includes('ENOENT')) {
    return { code: 'NOT_FOUND', message: 'The requested resource was not found' };
  }
  if (message.includes('EACCES') || message.includes('EPERM')) {
    return { code: 'ACCESS_DENIED', message: 'Access to the resource is denied' };
  }
  if (message.includes('EEXIST')) {
    return { code: 'ALREADY_EXISTS', message: 'The resource already exists' };
  }

  // WebSocket/Connection errors
  if (message.includes('Connection') || message.includes('WebSocket')) {
    return { code: 'CONNECTION_ERROR', message: 'Failed to communicate with Godot Editor' };
  }
  if (message.includes('timeout') || message.includes('Timeout')) {
    return { code: 'TIMEOUT', message: 'The operation timed out' };
  }

  // Validation errors (Zod)
  if (err.name === 'ZodError') {
    return { code: 'VALIDATION_ERROR', message: 'Invalid parameters provided' };
  }

  // Path traversal attempt
  if (message.includes('traversal') || message.includes('..')) {
    return { code: 'INVALID_PATH', message: 'Invalid path specified' };
  }

  // Generic error - don't expose internal details
  return { code: 'OPERATION_FAILED', message: 'The operation failed' };
}

/**
 * Main server class
 */
class GodotMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: 'godot-mcp',
        version: '0.1.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers(): void {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: convertToMCPTools(),
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      if (!(name in allTools)) {
        return {
          content: [
            {
              type: 'text',
              text: `Unknown tool: ${name}`,
            },
          ],
          isError: true,
        };
      }

      try {
        const tool = allTools[name as ToolName];
        const validatedArgs = tool.parameters.parse(args || {});
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await (tool.execute as (args: unknown) => Promise<unknown>)(validatedArgs);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        // Log full error for debugging (to stderr, not exposed to client)
        console.error('[Godot MCP] Tool execution error:', error);

        // Return sanitized error to client
        const sanitized = sanitizeError(error);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(sanitized),
            },
          ],
          isError: true,
        };
      }
    });
  }

  async start(): Promise<void> {
    console.error('[Godot MCP] Starting server...');

    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    console.error('[Godot MCP] Server started');

    // Try initial connection to Godot
    try {
      const client = getGodotClient();
      await client.connect();
      console.error('[Godot MCP] Connected to Godot Editor');
    } catch (error) {
      console.error('[Godot MCP] Could not connect to Godot (will retry on first command)');
    }
  }

  async stop(): Promise<void> {
    console.error('[Godot MCP] Stopping server...');
    const client = getGodotClient();
    client.disconnect();
    await this.server.close();
    console.error('[Godot MCP] Server stopped');
  }
}

// Main entry point
const server = new GodotMCPServer();

server.start().catch((error) => {
  console.error('[Godot MCP] Failed to start:', error);
  process.exit(1);
});

// Handle cleanup
process.on('SIGINT', async () => {
  await server.stop();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await server.stop();
  process.exit(0);
});
