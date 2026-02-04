/**
 * Task tools for Godot MCP
 * Provides tools for managing async jobs running in the Godot editor
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';

export const taskTools = {
  /**
   * List all jobs in Godot
   */
  job_list: {
    description: 'List all async jobs currently tracked by Godot (e.g., preview generation)',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('task.list', {});
    },
  },

  /**
   * Get job status and result
   */
  job_get: {
    description:
      'Get the status and result of an async job. Use this to check if a preview generation or other async operation has completed.',
    parameters: z.object({
      job_id: z.string().describe('The job ID returned from an async operation'),
    }),
    execute: async (params: { job_id: string }) => {
      const client = getGodotClient();
      return await client.sendRequest('task.get', params);
    },
  },

  /**
   * Get job result (only for completed jobs)
   */
  job_get_result: {
    description:
      'Get the result of a completed job. Returns error if job is not yet completed. For preview jobs, returns base64-encoded image data.',
    parameters: z.object({
      job_id: z.string().describe('The job ID to get result for'),
    }),
    execute: async (params: { job_id: string }) => {
      const client = getGodotClient();
      return await client.sendRequest('task.get_result', params);
    },
  },

  /**
   * Cancel a pending or running job
   */
  job_cancel: {
    description: 'Cancel a pending or running job. Has no effect on completed/failed jobs.',
    parameters: z.object({
      job_id: z.string().describe('The job ID to cancel'),
    }),
    execute: async (params: { job_id: string }) => {
      const client = getGodotClient();
      return await client.sendRequest('task.cancel', params);
    },
  },
};
