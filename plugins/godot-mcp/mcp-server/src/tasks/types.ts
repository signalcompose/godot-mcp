/**
 * MCP Tasks Type Definitions
 *
 * Types for implementing async task support in Godot MCP server.
 */

export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface Task {
  id: string;
  status: TaskStatus;
  method: string;
  params: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
  result?: unknown;
  error?: string;
  progress?: number;
  progressMessage?: string;
}

export interface TaskCreateParams {
  method: string;
  params: Record<string, unknown>;
}

export interface TaskListResult {
  tasks: Task[];
  nextCursor?: string;
}

export interface TaskStatusUpdate {
  taskId: string;
  status: TaskStatus;
  progress?: number;
  progressMessage?: string;
  result?: unknown;
  error?: string;
}

export interface GodotJobEvent {
  type: 'job_completed' | 'job_failed' | 'job_progress';
  jobId: string;
  result?: unknown;
  error?: string;
  progress?: number;
  message?: string;
}
