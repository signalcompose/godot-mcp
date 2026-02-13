/**
 * Runtime tools for Godot MCP
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import { validateScenePath, validateScriptPath } from '../validation.js';

export const runtimeTools = {
  /**
   * Run the project
   */
  run_project: {
    description: 'Run the Godot project',
    parameters: z.object({
      debug: z.boolean().optional().describe('Run in debug mode'),
    }),
    execute: async (params: { debug?: boolean }) => {
      const client = getGodotClient();
      return await client.sendRequest('runtime.run_project', params);
    },
  },

  /**
   * Run a specific scene
   */
  run_scene: {
    description: 'Run a specific scene in the Godot project',
    parameters: z.object({
      path: z.string().describe('Path to the scene to run (e.g., "res://scenes/test.tscn")'),
      debug: z.boolean().optional().describe('Run in debug mode'),
    }),
    execute: async (params: { path: string; debug?: boolean }) => {
      validateScenePath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('runtime.run_scene', params);
    },
  },

  /**
   * Stop the running project
   */
  stop_project: {
    description: 'Stop the currently running Godot project',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('runtime.stop');
    },
  },

  /**
   * Get runtime status
   */
  get_runtime_status: {
    description: 'Get the current runtime status (running/stopped, debug info)',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('runtime.status');
    },
  },

  /**
   * Get debug output
   */
  get_debug_output: {
    description: 'Get recent debug output from the running project',
    parameters: z.object({
      lines: z.number().optional().describe('Number of lines to retrieve (default: 100)'),
    }),
    execute: async (params: { lines?: number }) => {
      const client = getGodotClient();
      return await client.sendRequest('runtime.get_debug_output', params);
    },
  },

  /**
   * Reload the current scene
   */
  reload_scene: {
    description: 'Reload the current scene in the running project',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('runtime.reload_scene');
    },
  },

  /**
   * Set a breakpoint in a script
   */
  set_breakpoint: {
    description: 'Set or remove a breakpoint in a script',
    parameters: z.object({
      path: z.string().describe('Path to the script file'),
      line: z.number().int().min(1).describe('Line number for the breakpoint (1-based)'),
      enabled: z.boolean().optional().describe('Whether the breakpoint is enabled (default: true)'),
    }),
    execute: async (params: { path: string; line: number; enabled?: boolean }) => {
      validateScriptPath(params.path);
      const client = getGodotClient();
      return await client.sendRequest('runtime.set_breakpoint', params);
    },
  },

  /**
   * Check if the debugger is active
   */
  is_debugger_active: {
    description: 'Check if the debugger is currently active (connected to a running instance)',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('runtime.is_debugger_active', {});
    },
  },

  /**
   * Check if the debugger is paused at a breakpoint
   */
  is_debugger_breaked: {
    description: 'Check if the debugger is currently paused at a breakpoint',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('runtime.is_debugger_breaked', {});
    },
  },

  /**
   * Toggle the profiler
   */
  toggle_profiler: {
    description: 'Enable or disable the performance profiler',
    parameters: z.object({
      enabled: z.boolean().describe('Whether to enable or disable the profiler'),
    }),
    execute: async (params: { enabled: boolean }) => {
      const client = getGodotClient();
      return await client.sendRequest('runtime.toggle_profiler', params);
    },
  },
};
