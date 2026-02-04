/**
 * MCP Task Handlers
 *
 * Handlers for tasks/list, tasks/get, tasks/cancel requests.
 */

import { getTaskStore } from './task-store.js';
import type { Task } from './types.js';

/**
 * Convert internal Task to MCP format
 */
function toMCPTask(task: Task): Record<string, unknown> {
  return {
    id: task.id,
    status: task.status,
    metadata: {
      method: task.method,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      completedAt: task.completedAt,
    },
    progress: task.progress,
    progressMessage: task.progressMessage,
  };
}

/**
 * Handle tasks/list request
 */
export function handleListTasks(params: { cursor?: string }): {
  tasks: Record<string, unknown>[];
  nextCursor?: string;
} {
  const store = getTaskStore();
  const { tasks, nextCursor } = store.listTasks(params.cursor);

  return {
    tasks: tasks.map(toMCPTask),
    nextCursor,
  };
}

/**
 * Handle tasks/get request
 */
export function handleGetTask(params: { taskId: string }): Record<string, unknown> {
  const store = getTaskStore();
  const task = store.getTask(params.taskId);

  if (!task) {
    throw new Error(`Task not found: ${params.taskId}`);
  }

  return toMCPTask(task);
}

/**
 * Handle tasks/result request (get result of completed task)
 */
export function handleGetTaskResult(params: { taskId: string }): unknown {
  const store = getTaskStore();
  const task = store.getTask(params.taskId);

  if (!task) {
    throw new Error(`Task not found: ${params.taskId}`);
  }

  if (task.status !== 'completed') {
    throw new Error(`Task is not completed: ${params.taskId} (status: ${task.status})`);
  }

  return task.result;
}

/**
 * Handle tasks/cancel request
 */
export function handleCancelTask(params: { taskId: string }): { cancelled: boolean } {
  const store = getTaskStore();
  const task = store.cancelTask(params.taskId);

  if (!task) {
    throw new Error(`Task not found: ${params.taskId}`);
  }

  return { cancelled: task.status === 'cancelled' };
}
