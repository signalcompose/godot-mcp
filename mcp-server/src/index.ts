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
 * Convert tool definitions to MCP tool format
 */
function convertToMCPTools(): Tool[] {
  return Object.entries(allTools).map(([name, tool]) => ({
    name,
    description: tool.description,
    inputSchema: {
      type: 'object' as const,
      properties: tool.parameters._def?.shape
        ? Object.fromEntries(
            Object.entries(tool.parameters._def.shape).map(([key, value]) => [
              key,
              {
                type: getZodType(value),
                description: (value as { description?: string }).description || '',
              },
            ])
          )
        : {},
      required: tool.parameters._def?.shape
        ? Object.entries(tool.parameters._def.shape)
            .filter(([_, value]) => !(value as { isOptional?: () => boolean }).isOptional?.())
            .map(([key]) => key)
        : [],
    },
  }));
}

function getZodType(zodType: unknown): string {
  const typeName = (zodType as { _def?: { typeName?: string } })?._def?.typeName;
  switch (typeName) {
    case 'ZodString':
      return 'string';
    case 'ZodNumber':
      return 'number';
    case 'ZodBoolean':
      return 'boolean';
    case 'ZodArray':
      return 'array';
    case 'ZodObject':
      return 'object';
    default:
      return 'string';
  }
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
        const err = error as Error;
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${err.message}`,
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
