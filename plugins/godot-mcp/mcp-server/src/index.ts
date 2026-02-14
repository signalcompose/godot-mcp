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
  ListTasksRequestSchema,
  GetTaskRequestSchema,
  CancelTaskRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { zodToJsonSchema } from 'zod-to-json-schema';

import { getTaskStore, handleListTasks, handleGetTask, handleCancelTask } from './tasks/index.js';

import { getGodotClient } from './godot-client.js';
import { sanitizeError } from './errors.js';
import { sanitizeSchema } from './schema-sanitizer.js';
import { connectionTools } from './tools/connection.js';
import { projectTools } from './tools/project.js';
import { sceneTools } from './tools/scene.js';
import { scriptTools } from './tools/script.js';
import { nodeTools } from './tools/node.js';
import { runtimeTools } from './tools/runtime.js';
import { selectionTools } from './tools/selection.js';
import { classdbTools } from './tools/classdb.js';
import { undoredoTools } from './tools/undoredo.js';
import { filesystemTools } from './tools/filesystem.js';
import { resourceTools } from './tools/resource.js';
import { animationTools } from './tools/animation.js';
import { audioTools } from './tools/audio.js';
import { themeTools } from './tools/theme.js';
import { taskTools } from './tools/task.js';

// All tools combined
const allTools = {
  ...connectionTools,
  ...projectTools,
  ...sceneTools,
  ...scriptTools,
  ...nodeTools,
  ...runtimeTools,
  ...selectionTools,
  ...classdbTools,
  ...undoredoTools,
  ...filesystemTools,
  ...resourceTools,
  ...animationTools,
  ...audioTools,
  ...themeTools,
  ...taskTools,
};

type ToolName = keyof typeof allTools;

/**
 * Convert tool definitions to MCP tool format using zod-to-json-schema
 */
function convertToMCPTools(): Tool[] {
  return Object.entries(allTools).map(([name, tool]) => {
    const jsonSchema = zodToJsonSchema(tool.parameters, {
      $refStrategy: 'none',
    });

    // Strip $schema property - Claude API validates against draft 2020-12
    // and the declared draft-07 $schema would conflict
    const schemaWithoutDraft = Object.fromEntries(
      Object.entries(jsonSchema).filter(([key]) => key !== '$schema')
    );

    // Sanitize schema for Claude API compatibility
    const sanitized = sanitizeSchema(schemaWithoutDraft) as Tool['inputSchema'];

    return {
      name,
      description: tool.description,
      inputSchema: sanitized,
    };
  });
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
          tasks: {
            list: {},
            cancel: {},
          },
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

    // Task handlers
    this.server.setRequestHandler(ListTasksRequestSchema, async (request) => {
      try {
        return handleListTasks({ cursor: request.params?.cursor });
      } catch (error) {
        console.error('[Godot MCP] ListTasks error:', error);
        throw error;
      }
    });

    this.server.setRequestHandler(GetTaskRequestSchema, async (request) => {
      try {
        return handleGetTask({ taskId: request.params.taskId });
      } catch (error) {
        console.error('[Godot MCP] GetTask error:', error);
        throw error;
      }
    });

    this.server.setRequestHandler(CancelTaskRequestSchema, async (request) => {
      try {
        return handleCancelTask({ taskId: request.params.taskId });
      } catch (error) {
        console.error('[Godot MCP] CancelTask error:', error);
        throw error;
      }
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
      console.error('[Godot MCP] Could not connect to Godot:', error);
      console.error('[Godot MCP] Will retry on first command');
    }
  }

  async stop(): Promise<void> {
    console.error('[Godot MCP] Stopping server...');
    const client = getGodotClient();
    client.disconnect();
    getTaskStore().dispose();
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
