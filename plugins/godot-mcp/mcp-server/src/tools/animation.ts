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

  /**
   * Add a new animation to an AnimationPlayer
   */
  add_animation: {
    description: 'Add a new animation to an AnimationPlayer node',
    parameters: z.object({
      node_path: z.string().describe('Path to the AnimationPlayer node'),
      animation_name: z.string().describe('Name for the new animation'),
      length: z.number().min(0).optional().describe('Animation length in seconds (default: 1.0)'),
      loop_mode: z
        .number()
        .int()
        .min(0)
        .max(2)
        .optional()
        .describe('Loop mode: 0=none, 1=linear, 2=ping-pong (default: 0)'),
      step: z
        .number()
        .min(0)
        .optional()
        .describe('Step size for the animation timeline (default: 0.0333)'),
    }),
    execute: async (params: {
      node_path: string;
      animation_name: string;
      length?: number;
      loop_mode?: number;
      step?: number;
    }) => {
      validateNodePath(params.node_path);
      validateIdentifier(params.animation_name, 'animation name');
      const client = getGodotClient();
      return await client.sendRequest('animation.add_animation', params);
    },
  },

  /**
   * Remove an animation from an AnimationPlayer
   */
  remove_animation: {
    description: 'Remove an animation from an AnimationPlayer node',
    parameters: z.object({
      node_path: z.string().describe('Path to the AnimationPlayer node'),
      animation_name: z.string().describe('Name of the animation to remove'),
    }),
    execute: async (params: { node_path: string; animation_name: string }) => {
      validateNodePath(params.node_path);
      validateIdentifier(params.animation_name, 'animation name');
      const client = getGodotClient();
      return await client.sendRequest('animation.remove_animation', params);
    },
  },

  /**
   * Rename an animation on an AnimationPlayer
   */
  rename_animation: {
    description: 'Rename an animation on an AnimationPlayer node',
    parameters: z.object({
      node_path: z.string().describe('Path to the AnimationPlayer node'),
      old_name: z.string().describe('Current name of the animation'),
      new_name: z.string().describe('New name for the animation'),
    }),
    execute: async (params: { node_path: string; old_name: string; new_name: string }) => {
      validateNodePath(params.node_path);
      validateIdentifier(params.old_name, 'old name');
      validateIdentifier(params.new_name, 'new name');
      const client = getGodotClient();
      return await client.sendRequest('animation.rename_animation', params);
    },
  },

  /**
   * Add a track to an animation
   */
  add_animation_track: {
    description:
      'Add a new track to an animation (0=value, 1=position_3d, 2=rotation_3d, 3=scale_3d, 4=blend_shape, 5=method, 6=bezier, 7=audio, 8=animation)',
    parameters: z.object({
      node_path: z.string().describe('Path to the AnimationPlayer node'),
      animation_name: z.string().describe('Name of the animation'),
      track_type: z
        .number()
        .int()
        .min(0)
        .max(8)
        .describe(
          'Track type: 0=value, 1=position_3d, 2=rotation_3d, 3=scale_3d, 4=blend_shape, 5=method, 6=bezier, 7=audio, 8=animation'
        ),
      track_path: z
        .string()
        .describe('Node path and property for the track (e.g., "Sprite2D:position")'),
    }),
    execute: async (params: {
      node_path: string;
      animation_name: string;
      track_type: number;
      track_path: string;
    }) => {
      validateNodePath(params.node_path);
      validateIdentifier(params.animation_name, 'animation name');
      const client = getGodotClient();
      return await client.sendRequest('animation.add_track', params);
    },
  },

  /**
   * Remove a track from an animation
   */
  remove_animation_track: {
    description: 'Remove a track from an animation by index',
    parameters: z.object({
      node_path: z.string().describe('Path to the AnimationPlayer node'),
      animation_name: z.string().describe('Name of the animation'),
      track_index: z.number().int().min(0).describe('Index of the track to remove'),
    }),
    execute: async (params: { node_path: string; animation_name: string; track_index: number }) => {
      validateNodePath(params.node_path);
      validateIdentifier(params.animation_name, 'animation name');
      const client = getGodotClient();
      return await client.sendRequest('animation.remove_track', params);
    },
  },
};
