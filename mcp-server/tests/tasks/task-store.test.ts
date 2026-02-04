/**
 * TaskStore tests
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TaskStore } from '../../src/tasks/task-store.js';

describe('TaskStore', () => {
  let store: TaskStore;

  beforeEach(() => {
    vi.useFakeTimers();
    store = new TaskStore();
  });

  afterEach(() => {
    store.dispose();
    vi.useRealTimers();
  });

  describe('createTask', () => {
    it('should create a task with pending status', () => {
      const task = store.createTask({
        method: 'resource.get_preview',
        params: { path: 'res://icon.svg' },
      });

      expect(task.id).toMatch(/^task_\d+_\d+$/);
      expect(task.status).toBe('pending');
      expect(task.method).toBe('resource.get_preview');
      expect(task.params).toEqual({ path: 'res://icon.svg' });
      expect(task.createdAt).toBeGreaterThan(0);
      expect(task.updatedAt).toBe(task.createdAt);
    });

    it('should emit taskCreated event', () => {
      const listener = vi.fn();
      store.on('taskCreated', listener);

      const task = store.createTask({
        method: 'test.method',
        params: {},
      });

      expect(listener).toHaveBeenCalledWith(task);
    });

    it('should generate unique task IDs', () => {
      const task1 = store.createTask({ method: 'test', params: {} });
      const task2 = store.createTask({ method: 'test', params: {} });

      expect(task1.id).not.toBe(task2.id);
    });
  });

  describe('getTask', () => {
    it('should return task by ID', () => {
      const created = store.createTask({
        method: 'test.method',
        params: { key: 'value' },
      });

      const retrieved = store.getTask(created.id);

      expect(retrieved).toEqual(created);
    });

    it('should return undefined for non-existent task', () => {
      const result = store.getTask('non_existent_task');

      expect(result).toBeUndefined();
    });
  });

  describe('listTasks', () => {
    it('should return empty list when no tasks', () => {
      const { tasks, nextCursor } = store.listTasks();

      expect(tasks).toEqual([]);
      expect(nextCursor).toBeUndefined();
    });

    it('should return all tasks sorted by creation time (newest first)', () => {
      const task1 = store.createTask({ method: 'first', params: {} });
      vi.advanceTimersByTime(100);
      const task2 = store.createTask({ method: 'second', params: {} });
      vi.advanceTimersByTime(100);
      const task3 = store.createTask({ method: 'third', params: {} });

      const { tasks } = store.listTasks();

      expect(tasks).toHaveLength(3);
      expect(tasks[0].id).toBe(task3.id);
      expect(tasks[1].id).toBe(task2.id);
      expect(tasks[2].id).toBe(task1.id);
    });

    it('should support pagination with cursor', () => {
      // Create 60 tasks (more than page size of 50)
      for (let i = 0; i < 60; i++) {
        store.createTask({ method: `test_${i}`, params: {} });
      }

      const page1 = store.listTasks();
      expect(page1.tasks).toHaveLength(50);
      expect(page1.nextCursor).toBe('50');

      const page2 = store.listTasks(page1.nextCursor);
      expect(page2.tasks).toHaveLength(10);
      expect(page2.nextCursor).toBeUndefined();
    });
  });

  describe('updateTask', () => {
    it('should update task status', () => {
      const task = store.createTask({ method: 'test', params: {} });

      const updated = store.updateTask({ taskId: task.id, status: 'running' });

      expect(updated?.status).toBe('running');
    });

    it('should update progress', () => {
      const task = store.createTask({ method: 'test', params: {} });

      const updated = store.updateTask({
        taskId: task.id,
        status: 'running',
        progress: 0.5,
        progressMessage: 'Halfway done',
      });

      expect(updated?.progress).toBe(0.5);
      expect(updated?.progressMessage).toBe('Halfway done');
    });

    it('should set completedAt for terminal statuses', () => {
      const task = store.createTask({ method: 'test', params: {} });

      const updated = store.updateTask({
        taskId: task.id,
        status: 'completed',
        result: { data: 'test' },
      });

      expect(updated?.completedAt).toBeDefined();
      expect(updated?.result).toEqual({ data: 'test' });
    });

    it('should return undefined for non-existent task', () => {
      const result = store.updateTask({ taskId: 'non_existent', status: 'running' });

      expect(result).toBeUndefined();
    });

    it('should emit taskUpdated event', () => {
      const listener = vi.fn();
      store.on('taskUpdated', listener);
      const task = store.createTask({ method: 'test', params: {} });

      store.updateTask({ taskId: task.id, status: 'running' });

      expect(listener).toHaveBeenCalled();
    });
  });

  describe('startTask', () => {
    it('should set status to running', () => {
      const task = store.createTask({ method: 'test', params: {} });

      const updated = store.startTask(task.id);

      expect(updated?.status).toBe('running');
    });
  });

  describe('completeTask', () => {
    it('should set status to completed with result', () => {
      const task = store.createTask({ method: 'test', params: {} });

      const updated = store.completeTask(task.id, { preview: 'base64data' });

      expect(updated?.status).toBe('completed');
      expect(updated?.result).toEqual({ preview: 'base64data' });
      expect(updated?.completedAt).toBeDefined();
    });
  });

  describe('failTask', () => {
    it('should set status to failed with error', () => {
      const task = store.createTask({ method: 'test', params: {} });

      const updated = store.failTask(task.id, 'Something went wrong');

      expect(updated?.status).toBe('failed');
      expect(updated?.error).toBe('Something went wrong');
      expect(updated?.completedAt).toBeDefined();
    });
  });

  describe('cancelTask', () => {
    it('should cancel pending task', () => {
      const task = store.createTask({ method: 'test', params: {} });

      const updated = store.cancelTask(task.id);

      expect(updated?.status).toBe('cancelled');
    });

    it('should cancel running task', () => {
      const task = store.createTask({ method: 'test', params: {} });
      store.startTask(task.id);

      const updated = store.cancelTask(task.id);

      expect(updated?.status).toBe('cancelled');
    });

    it('should not cancel completed task', () => {
      const task = store.createTask({ method: 'test', params: {} });
      store.completeTask(task.id, {});

      const updated = store.cancelTask(task.id);

      expect(updated?.status).toBe('completed');
    });

    it('should not cancel failed task', () => {
      const task = store.createTask({ method: 'test', params: {} });
      store.failTask(task.id, 'error');

      const updated = store.cancelTask(task.id);

      expect(updated?.status).toBe('failed');
    });

    it('should return undefined for non-existent task', () => {
      const result = store.cancelTask('non_existent');

      expect(result).toBeUndefined();
    });
  });

  describe('deleteTask', () => {
    it('should delete task by ID', () => {
      const task = store.createTask({ method: 'test', params: {} });

      const deleted = store.deleteTask(task.id);

      expect(deleted).toBe(true);
      expect(store.getTask(task.id)).toBeUndefined();
    });

    it('should return false for non-existent task', () => {
      const deleted = store.deleteTask('non_existent');

      expect(deleted).toBe(false);
    });
  });

  describe('auto cleanup', () => {
    it('should clean up completed tasks after TTL', () => {
      const task = store.createTask({ method: 'test', params: {} });
      store.completeTask(task.id, {});

      // Advance time by 5 minutes (TTL)
      vi.advanceTimersByTime(5 * 60 * 1000);
      // Advance by another minute to trigger cleanup interval
      vi.advanceTimersByTime(60 * 1000);

      expect(store.getTask(task.id)).toBeUndefined();
    });

    it('should not clean up pending tasks', () => {
      const task = store.createTask({ method: 'test', params: {} });

      // Advance time by 10 minutes
      vi.advanceTimersByTime(10 * 60 * 1000);

      expect(store.getTask(task.id)).toBeDefined();
    });

    it('should not clean up running tasks', () => {
      const task = store.createTask({ method: 'test', params: {} });
      store.startTask(task.id);

      // Advance time by 10 minutes
      vi.advanceTimersByTime(10 * 60 * 1000);

      expect(store.getTask(task.id)).toBeDefined();
    });
  });

  describe('dispose', () => {
    it('should clear all tasks and stop cleanup', () => {
      store.createTask({ method: 'test1', params: {} });
      store.createTask({ method: 'test2', params: {} });

      store.dispose();

      const { tasks } = store.listTasks();
      expect(tasks).toHaveLength(0);
    });

    it('should remove all event listeners', () => {
      const listener = vi.fn();
      store.on('taskCreated', listener);

      store.dispose();

      // Creating a new store and task should not trigger the old listener
      const newStore = new TaskStore();
      newStore.createTask({ method: 'test', params: {} });

      expect(listener).not.toHaveBeenCalled();
      newStore.dispose();
    });
  });
});
