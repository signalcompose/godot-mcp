/**
 * Animation tools for Godot MCP
 * Provides tools for controlling animations in the Godot editor
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import { validateNodePath, validateIdentifier } from '../validation.js';

export const animationTools = {
  /**
   * Play an animation
   */
  play_animation: {
    description: 'Play an animation on an AnimationPlayer node',
    parameters: z.object({
      node_path: z.string().describe('Path to the AnimationPlayer node'),
      animation_name: z.string().describe('Name of the animation to play'),
      backwards: z.boolean().optional().describe('Play the animation backwards (default: false)'),
      custom_speed: z.number().optional().describe('Custom playback speed (default: 1.0)'),
    }),
    execute: async (params: {
      node_path: string;
      animation_name: string;
      backwards?: boolean;
      custom_speed?: number;
    }) => {
      validateNodePath(params.node_path);
      validateIdentifier(params.animation_name, 'animation name');
      const client = getGodotClient();
      return await client.sendRequest('animation.play', params);
    },
  },

  /**
   * Stop an animation
   */
  stop_animation: {
    description: 'Stop the currently playing animation on an AnimationPlayer node',
    parameters: z.object({
      node_path: z.string().describe('Path to the AnimationPlayer node'),
      keep_state: z
        .boolean()
        .optional()
        .describe('Keep the current animation state (default: false)'),
    }),
    execute: async (params: { node_path: string; keep_state?: boolean }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('animation.stop', params);
    },
  },

  /**
   * Pause an animation
   */
  pause_animation: {
    description: 'Pause or unpause the currently playing animation',
    parameters: z.object({
      node_path: z.string().describe('Path to the AnimationPlayer node'),
      paused: z.boolean().optional().describe('Whether to pause (true) or unpause (false)'),
      restore_speed: z
        .number()
        .positive()
        .optional()
        .describe('Speed to restore when unpausing (use original_speed_scale from pause response)'),
    }),
    execute: async (params: { node_path: string; paused?: boolean; restore_speed?: number }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('animation.pause', params);
    },
  },

  /**
   * Get list of animations
   */
  get_animations: {
    description: 'Get the list of animations available on an AnimationPlayer node',
    parameters: z.object({
      node_path: z.string().describe('Path to the AnimationPlayer node'),
    }),
    execute: async (params: { node_path: string }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('animation.get_animations', params);
    },
  },

  /**
   * Seek to a specific position in the animation
   */
  seek_animation: {
    description: 'Seek to a specific position in the current animation',
    parameters: z.object({
      node_path: z.string().describe('Path to the AnimationPlayer node'),
      position: z.number().min(0).describe('Position in seconds to seek to'),
      update: z
        .boolean()
        .optional()
        .describe('Update the animation state immediately (default: true)'),
    }),
    execute: async (params: { node_path: string; position: number; update?: boolean }) => {
      validateNodePath(params.node_path);
      const client = getGodotClient();
      return await client.sendRequest('animation.seek', params);
    },
  },
};
