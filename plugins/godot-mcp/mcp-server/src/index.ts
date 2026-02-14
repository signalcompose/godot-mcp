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
 * Unsupported JSON Schema keywords that the Claude API rejects.
 * These are stripped from schemas and their constraint info is moved
 * to the description field, similar to the Anthropic SDK's transform_schema().
 */
const UNSUPPORTED_NUMERIC_CONSTRAINTS = [
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
] as const;

const UNSUPPORTED_STRING_CONSTRAINTS = ['minLength', 'maxLength'] as const;

/**
 * Build a human-readable constraint description from unsupported keywords.
 */
function buildConstraintDescription(schema: Record<string, unknown>): string {
  const parts: string[] = [];

  if ('minimum' in schema) parts.push(`>= ${schema.minimum}`);
  if ('maximum' in schema) parts.push(`<= ${schema.maximum}`);
  if ('exclusiveMinimum' in schema) parts.push(`> ${schema.exclusiveMinimum}`);
  if ('exclusiveMaximum' in schema) parts.push(`< ${schema.exclusiveMaximum}`);
  if ('multipleOf' in schema) parts.push(`multiple of ${schema.multipleOf}`);
  if ('minLength' in schema) parts.push(`min length: ${schema.minLength}`);
  if ('maxLength' in schema) parts.push(`max length: ${schema.maxLength}`);
  if ('minItems' in schema && (schema.minItems as number) > 1)
    parts.push(`min items: ${schema.minItems}`);

  return parts.length > 0 ? ` (${parts.join(', ')})` : '';
}

/**
 * Recursively sanitize a JSON Schema to ensure compatibility with
 * Claude API's JSON Schema draft 2020-12 validation.
 *
 * Fixes issues from zod-to-json-schema output:
 * - z.unknown()/z.any() produces empty schema {} with no type
 * - z.record(z.unknown()) produces additionalProperties: {}
 * - z.number().min()/max()/positive() produce unsupported numeric constraints
 * - Object schemas may lack required additionalProperties: false
 */
function sanitizeSchema(obj: unknown): unknown {
  if (typeof obj !== 'object' || obj === null) return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeSchema);

  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    result[key] = sanitizeSchema(value);
  }

  // Strip unsupported numeric constraints, append info to description
  const constraintDesc = buildConstraintDescription(result);
  for (const key of UNSUPPORTED_NUMERIC_CONSTRAINTS) {
    delete result[key];
  }

  // Strip unsupported string constraints
  for (const key of UNSUPPORTED_STRING_CONSTRAINTS) {
    delete result[key];
  }

  // Strip minItems > 1 (only 0 and 1 are supported)
  if ('minItems' in result && typeof result.minItems === 'number' && result.minItems > 1) {
    delete result.minItems;
  }

  // Append constraint info to description if any were stripped
  if (constraintDesc && typeof result.description === 'string') {
    result.description = result.description + constraintDesc;
  }

  // Fix: array-style type (e.g., type: ["string", "number"]) from z.union()
  // Convert to anyOf format which Claude API supports.
  if (Array.isArray(result.type)) {
    const types = result.type as string[];
    result.anyOf = types.map((t) => ({ type: t }));
    delete result.type;
  }

  // Fix: additionalProperties must be false for all object-type schemas.
  // Also ensure 'properties' exists (Claude API requires it for object types).
  if (result.type === 'object') {
    result.additionalProperties = false;
    if (!('properties' in result)) {
      result.properties = {};
    }
  }

  // Fix: array schemas must have 'items' (Claude API requires it).
  if (result.type === 'array' && !('items' in result)) {
    result.items = { type: 'string' };
  }

  // Fix: property schemas with no type info (from z.unknown()/z.any())
  // These appear as {description: "..."} with no type/$ref/anyOf/oneOf/allOf
  // Guard: only run on actual object schemas (type === 'object'), not on
  // intermediate maps that happen to have a field called "properties".
  if (result.type === 'object' && result.properties && typeof result.properties === 'object') {
    const props = result.properties as Record<string, unknown>;
    for (const [propKey, propValue] of Object.entries(props)) {
      if (typeof propValue === 'object' && propValue !== null) {
        const prop = propValue as Record<string, unknown>;
        const hasTypeInfo =
          'type' in prop ||
          '$ref' in prop ||
          'anyOf' in prop ||
          'oneOf' in prop ||
          'allOf' in prop ||
          'enum' in prop ||
          'const' in prop;
        if (!hasTypeInfo) {
          // Replace with a permissive union of basic JSON types.
          // Object and array types are omitted because Claude API requires
          // properties/items which can't be inferred for z.unknown().
          props[propKey] = {
            ...prop,
            anyOf: [
              { type: 'string' },
              { type: 'number' },
              { type: 'integer' },
              { type: 'boolean' },
              { type: 'null' },
            ],
          };
        }
      }
    }
  }

  // Fix: anyOf/oneOf items that are objects must have additionalProperties: false
  for (const compositionKey of ['anyOf', 'oneOf', 'allOf']) {
    if (Array.isArray(result[compositionKey])) {
      result[compositionKey] = (result[compositionKey] as Record<string, unknown>[]).map(
        (item: Record<string, unknown>) => {
          if (typeof item === 'object' && item !== null && item.type === 'object') {
            return { ...item, additionalProperties: false };
          }
          return item;
        }
      );
    }
  }

  return result;
}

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
