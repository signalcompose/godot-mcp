/**
 * Type definitions for Godot MCP Server
 */

/**
 * Request sent to Godot
 */
export interface GodotRequest {
  id: string;
  method: string;
  params: Record<string, unknown>;
}

/**
 * Response from Godot (success)
 */
export interface GodotSuccessResponse {
  id: string;
  result: unknown;
}

/**
 * Response from Godot (error)
 */
export interface GodotErrorResponse {
  id: string;
  error: {
    code: number;
    message: string;
  };
}

/**
 * Response from Godot
 */
export type GodotResponse = GodotSuccessResponse | GodotErrorResponse;

/**
 * Project information
 */
export interface ProjectInfo {
  status: string;
  godot_version: string;
  project_name: string;
  project_path: string;
  connected_clients: number;
}

/**
 * Scene node structure
 */
export interface SceneNode {
  name: string;
  type: string;
  path: string;
  children?: SceneNode[];
  properties?: Record<string, unknown>;
}

/**
 * Scene information
 */
export interface SceneInfo {
  path: string;
  root_node: SceneNode;
}

/**
 * Script information
 */
export interface ScriptInfo {
  path: string;
  class_name: string;
  extends_class: string;
  content: string;
  functions: string[];
  signals: string[];
  properties: string[];
}

/**
 * Node operation result
 */
export interface NodeOperationResult {
  success: boolean;
  node_path?: string;
  message?: string;
}

/**
 * Runtime status
 */
export interface RuntimeStatus {
  running: boolean;
  scene_path?: string;
  debug_output?: string[];
}

/**
 * Check if response is an error
 */
export function isErrorResponse(response: GodotResponse): response is GodotErrorResponse {
  return 'error' in response;
}
