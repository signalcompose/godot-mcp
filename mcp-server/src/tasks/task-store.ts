/**
 * MCP Task Store
 *
 * In-memory store for managing async task state.
 */

import { EventEmitter } from 'events';
import type { Task, TaskCreateParams, TaskStatusUpdate } from './types.js';

const TASK_TTL_MS = 5 * 60 * 1000; // 5 minutes
const CLEANUP_INTERVAL_MS = 60 * 1000; // 1 minute

export class TaskStore extends EventEmitter {
  private tasks: Map<string, Task> = new Map();
  private nextTaskId = 0;
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    super();
    this.startCleanup();
  }

  /**
   * Create a new task
   */
  createTask(params: TaskCreateParams): Task {
    this.nextTaskId += 1;
    const taskId = `task_${Date.now()}_${this.nextTaskId}`;
    const now = Date.now();

    const task: Task = {
      id: taskId,
      status: 'pending',
      method: params.method,
      params: params.params,
      createdAt: now,
      updatedAt: now,
    };

    this.tasks.set(taskId, task);
    this.emit('taskCreated', task);
    return task;
  }

  /**
   * Get a task by ID
   */
  getTask(taskId: string): Task | undefined {
    return this.tasks.get(taskId);
  }

  /**
   * List all tasks
   */
  listTasks(cursor?: string): { tasks: Task[]; nextCursor?: string } {
    const allTasks = Array.from(this.tasks.values());

    // Sort by creation time (newest first)
    allTasks.sort((a, b) => b.createdAt - a.createdAt);

    // Simple pagination: cursor is the start index
    let startIndex = 0;
    if (cursor) {
      const parsed = parseInt(cursor, 10);
      if (isNaN(parsed) || parsed < 0) {
        console.error(`[TaskStore] Invalid cursor value: "${cursor}", defaulting to 0`);
        startIndex = 0;
      } else {
        startIndex = parsed;
      }
    }
    const pageSize = 50;
    const paginatedTasks = allTasks.slice(startIndex, startIndex + pageSize);

    const nextCursor =
      startIndex + pageSize < allTasks.length ? String(startIndex + pageSize) : undefined;

    return { tasks: paginatedTasks, nextCursor };
  }

  /**
   * Update task status
   */
  updateTask(update: TaskStatusUpdate): Task | undefined {
    const task = this.tasks.get(update.taskId);
    if (!task) {
      console.error(`[TaskStore] updateTask: task not found: ${update.taskId}`);
      return undefined;
    }

    task.status = update.status;
    task.updatedAt = Date.now();

    if (update.progress !== undefined) {
      task.progress = update.progress;
    }
    if (update.progressMessage !== undefined) {
      task.progressMessage = update.progressMessage;
    }
    if (update.result !== undefined) {
      task.result = update.result;
    }
    if (update.error !== undefined) {
      task.error = update.error;
    }
    if (
      update.status === 'completed' ||
      update.status === 'failed' ||
      update.status === 'cancelled'
    ) {
      task.completedAt = Date.now();
    }

    this.emit('taskUpdated', task);
    return task;
  }

  /**
   * Mark task as running
   */
  startTask(taskId: string): Task | undefined {
    return this.updateTask({ taskId, status: 'running' });
  }

  /**
   * Mark task as completed with result
   */
  completeTask(taskId: string, result: unknown): Task | undefined {
    return this.updateTask({ taskId, status: 'completed', result });
  }

  /**
   * Mark task as failed with error
   */
  failTask(taskId: string, error: string): Task | undefined {
    return this.updateTask({ taskId, status: 'failed', error });
  }

  /**
   * Cancel a task
   */
  cancelTask(taskId: string): Task | undefined {
    const task = this.tasks.get(taskId);
    if (!task) {
      return undefined;
    }

    // Only pending or running tasks can be cancelled
    if (task.status !== 'pending' && task.status !== 'running') {
      return task;
    }

    return this.updateTask({ taskId, status: 'cancelled' });
  }

  /**
   * Delete a task
   */
  deleteTask(taskId: string): boolean {
    return this.tasks.delete(taskId);
  }

  /**
   * Start automatic cleanup of old completed tasks
   */
  private startCleanup(): void {
    this.cleanupInterval = setInterval(() => {
      this.cleanupOldTasks();
    }, CLEANUP_INTERVAL_MS);
  }

  /**
   * Clean up completed tasks older than TTL
   */
  private cleanupOldTasks(): void {
    const now = Date.now();
    const toDelete: string[] = [];

    for (const [taskId, task] of this.tasks) {
      if (task.completedAt && now - task.completedAt > TASK_TTL_MS) {
        toDelete.push(taskId);
      }
    }

    for (const taskId of toDelete) {
      this.tasks.delete(taskId);
    }

    if (toDelete.length > 0) {
      console.error(`[TaskStore] Cleaned up ${toDelete.length} old tasks`);
    }
  }

  /**
   * Stop cleanup and clear all tasks
   */
  dispose(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.tasks.clear();
    this.removeAllListeners();
  }
}

// Singleton instance
let taskStoreInstance: TaskStore | null = null;

export function getTaskStore(): TaskStore {
  if (!taskStoreInstance) {
    taskStoreInstance = new TaskStore();
  }
  return taskStoreInstance;
}

/**
 * Reset the singleton instance (for testing)
 */
export function resetTaskStore(): void {
  if (taskStoreInstance) {
    taskStoreInstance.dispose();
    taskStoreInstance = null;
  }
}
