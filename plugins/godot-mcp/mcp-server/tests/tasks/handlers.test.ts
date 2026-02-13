/**
 * Task handlers tests
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  handleListTasks,
  handleGetTask,
  handleGetTaskResult,
  handleCancelTask,
} from '../../src/tasks/handlers.js';
import { getTaskStore } from '../../src/tasks/task-store.js';

describe('Task handlers', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Clear the singleton store
    getTaskStore().dispose();
  });

  afterEach(() => {
    getTaskStore().dispose();
    vi.useRealTimers();
  });

  describe('handleListTasks', () => {
    it('should return empty list when no tasks', () => {
      const result = handleListTasks({});

      expect(result.tasks).toEqual([]);
      expect(result.nextCursor).toBeUndefined();
    });

    it('should return tasks in MCP format', () => {
      const store = getTaskStore();
      store.createTask({
        method: 'resource.get_preview',
        params: { path: 'res://icon.svg' },
      });

      const result = handleListTasks({});

      expect(result.tasks).toHaveLength(1);
      expect(result.tasks[0]).toHaveProperty('id');
      expect(result.tasks[0]).toHaveProperty('status', 'pending');
      expect(result.tasks[0]).toHaveProperty('metadata');
      expect((result.tasks[0].metadata as Record<string, unknown>).method).toBe(
        'resource.get_preview'
      );
    });

    it('should support pagination', () => {
      const store = getTaskStore();
      for (let i = 0; i < 60; i++) {
        store.createTask({ method: `test_${i}`, params: {} });
      }

      const page1 = handleListTasks({});
      expect(page1.tasks).toHaveLength(50);
      expect(page1.nextCursor).toBe('50');

      const page2 = handleListTasks({ cursor: page1.nextCursor });
      expect(page2.tasks).toHaveLength(10);
      expect(page2.nextCursor).toBeUndefined();
    });
  });

  describe('handleGetTask', () => {
    it('should return task in MCP format', () => {
      const store = getTaskStore();
      const task = store.createTask({
        method: 'test.method',
        params: { key: 'value' },
      });
      store.startTask(task.id);
      store.updateTask({ taskId: task.id, status: 'running', progress: 0.5 });

      const result = handleGetTask({ taskId: task.id });

      expect(result.id).toBe(task.id);
      expect(result.status).toBe('running');
      expect(result.progress).toBe(0.5);
      expect(result.metadata).toBeDefined();
    });

    it('should throw error for non-existent task', () => {
      expect(() => handleGetTask({ taskId: 'non_existent' })).toThrow('Task not found');
    });
  });

  describe('handleGetTaskResult', () => {
    it('should return result for completed task', () => {
      const store = getTaskStore();
      const task = store.createTask({ method: 'test', params: {} });
      store.completeTask(task.id, { preview: 'base64data' });

      const result = handleGetTaskResult({ taskId: task.id });

      expect(result).toEqual({ preview: 'base64data' });
    });

    it('should throw error for pending task', () => {
      const store = getTaskStore();
      const task = store.createTask({ method: 'test', params: {} });

      expect(() => handleGetTaskResult({ taskId: task.id })).toThrow('Task is not completed');
    });

    it('should throw error for running task', () => {
      const store = getTaskStore();
      const task = store.createTask({ method: 'test', params: {} });
      store.startTask(task.id);

      expect(() => handleGetTaskResult({ taskId: task.id })).toThrow('Task is not completed');
    });

    it('should throw error for failed task', () => {
      const store = getTaskStore();
      const task = store.createTask({ method: 'test', params: {} });
      store.failTask(task.id, 'error');

      expect(() => handleGetTaskResult({ taskId: task.id })).toThrow('Task is not completed');
    });

    it('should throw error for non-existent task', () => {
      expect(() => handleGetTaskResult({ taskId: 'non_existent' })).toThrow('Task not found');
    });
  });

  describe('handleCancelTask', () => {
    it('should cancel pending task and return cancelled: true', () => {
      const store = getTaskStore();
      const task = store.createTask({ method: 'test', params: {} });

      const result = handleCancelTask({ taskId: task.id });

      expect(result.cancelled).toBe(true);
      expect(store.getTask(task.id)?.status).toBe('cancelled');
    });

    it('should cancel running task and return cancelled: true', () => {
      const store = getTaskStore();
      const task = store.createTask({ method: 'test', params: {} });
      store.startTask(task.id);

      const result = handleCancelTask({ taskId: task.id });

      expect(result.cancelled).toBe(true);
    });

    it('should return cancelled: false for completed task', () => {
      const store = getTaskStore();
      const task = store.createTask({ method: 'test', params: {} });
      store.completeTask(task.id, {});

      const result = handleCancelTask({ taskId: task.id });

      expect(result.cancelled).toBe(false);
    });

    it('should return cancelled: true for already cancelled task', () => {
      const store = getTaskStore();
      const task = store.createTask({ method: 'test', params: {} });
      store.cancelTask(task.id);

      const result = handleCancelTask({ taskId: task.id });

      // Already cancelled task returns cancelled: true because status is 'cancelled'
      expect(result.cancelled).toBe(true);
    });

    it('should throw error for non-existent task', () => {
      expect(() => handleCancelTask({ taskId: 'non_existent' })).toThrow('Task not found');
    });
  });
});
