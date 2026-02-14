/**
 * Audio tools for Godot MCP
 * Provides tools for managing audio buses in the Godot editor
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import { validateIdentifier, validateDisplayName } from '../validation.js';

export const audioTools = {
  /**
   * Get list of audio buses
   */
  get_audio_buses: {
    description: 'Get the list of all audio buses in the project',
    parameters: z.object({}),
    execute: async () => {
      const client = getGodotClient();
      return await client.sendRequest('audio.get_buses', {});
    },
  },

  /**
   * Set the volume of an audio bus
   */
  set_bus_volume: {
    description: 'Set the volume of an audio bus in decibels',
    parameters: z.object({
      bus_name: z.string().describe('Name of the audio bus (e.g., "Master", "Music", "SFX")'),
      volume_db: z
        .number()
        .min(-80)
        .max(24)
        .describe('Volume in decibels (-80 to 24, 0 is default)'),
    }),
    execute: async (params: { bus_name: string; volume_db: number }) => {
      validateDisplayName(params.bus_name, 'bus name');
      const client = getGodotClient();
      return await client.sendRequest('audio.set_volume', params);
    },
  },

  /**
   * Set the mute state of an audio bus
   */
  set_bus_mute: {
    description: 'Mute or unmute an audio bus',
    parameters: z.object({
      bus_name: z.string().describe('Name of the audio bus'),
      muted: z.boolean().describe('Whether the bus should be muted'),
    }),
    execute: async (params: { bus_name: string; muted: boolean }) => {
      validateDisplayName(params.bus_name, 'bus name');
      const client = getGodotClient();
      return await client.sendRequest('audio.set_mute', params);
    },
  },

  /**
   * Add an effect to an audio bus
   */
  add_bus_effect: {
    description: 'Add an audio effect to a bus',
    parameters: z.object({
      bus_name: z.string().describe('Name of the audio bus'),
      effect_type: z
        .string()
        .describe(
          'Type of effect to add (e.g., "AudioEffectReverb", "AudioEffectDelay", "AudioEffectCompressor")'
        ),
      at_position: z.number().int().min(0).optional().describe('Position to insert the effect'),
    }),
    execute: async (params: { bus_name: string; effect_type: string; at_position?: number }) => {
      validateDisplayName(params.bus_name, 'bus name');
      validateIdentifier(params.effect_type, 'effect type');
      const client = getGodotClient();
      return await client.sendRequest('audio.add_effect', params);
    },
  },

  /**
   * Add a new audio bus
   */
  add_bus: {
    description: 'Add a new audio bus to the project',
    parameters: z.object({
      bus_name: z.string().describe('Name for the new audio bus'),
      at_position: z
        .number()
        .int()
        .min(0)
        .optional()
        .describe('Position to insert the bus (default: end)'),
    }),
    execute: async (params: { bus_name: string; at_position?: number }) => {
      validateDisplayName(params.bus_name, 'bus name');
      const client = getGodotClient();
      return await client.sendRequest('audio.add_bus', params);
    },
  },

  /**
   * Remove an audio bus
   */
  remove_bus: {
    description: 'Remove an audio bus by index (cannot remove Master bus at index 0)',
    parameters: z.object({
      bus_index: z.number().int().min(0).describe('Index of the bus to remove'),
    }),
    execute: async (params: { bus_index: number }) => {
      const client = getGodotClient();
      return await client.sendRequest('audio.remove_bus', params);
    },
  },

  /**
   * Move an audio bus to a new position
   */
  move_bus: {
    description: 'Move an audio bus to a different position in the bus list',
    parameters: z.object({
      bus_index: z.number().int().min(0).describe('Current index of the bus to move'),
      to_index: z.number().int().min(0).describe('Target index position'),
    }),
    execute: async (params: { bus_index: number; to_index: number }) => {
      const client = getGodotClient();
      return await client.sendRequest('audio.move_bus', params);
    },
  },

  /**
   * Rename an audio bus
   */
  set_bus_name: {
    description: 'Rename an audio bus',
    parameters: z.object({
      bus_name: z.string().describe('Current name of the audio bus'),
      new_name: z.string().describe('New name for the audio bus'),
    }),
    execute: async (params: { bus_name: string; new_name: string }) => {
      validateDisplayName(params.bus_name, 'bus name');
      validateDisplayName(params.new_name, 'new name');
      const client = getGodotClient();
      return await client.sendRequest('audio.set_bus_name', params);
    },
  },

  /**
   * Remove an effect from an audio bus
   */
  remove_bus_effect: {
    description: 'Remove an audio effect from a bus by index',
    parameters: z.object({
      bus_name: z.string().describe('Name of the audio bus'),
      effect_index: z.number().int().min(0).describe('Index of the effect to remove'),
    }),
    execute: async (params: { bus_name: string; effect_index: number }) => {
      validateDisplayName(params.bus_name, 'bus name');
      const client = getGodotClient();
      return await client.sendRequest('audio.remove_effect', params);
    },
  },

  /**
   * Enable or disable an audio bus effect
   */
  set_bus_effect_enabled: {
    description: 'Enable or disable an audio effect on a bus',
    parameters: z.object({
      bus_name: z.string().describe('Name of the audio bus'),
      effect_index: z.number().int().min(0).describe('Index of the effect'),
      enabled: z.boolean().describe('Whether the effect should be enabled'),
    }),
    execute: async (params: { bus_name: string; effect_index: number; enabled: boolean }) => {
      validateDisplayName(params.bus_name, 'bus name');
      const client = getGodotClient();
      return await client.sendRequest('audio.set_effect_enabled', params);
    },
  },

  /**
   * Set the send target of an audio bus
   */
  set_bus_send: {
    description: 'Set which bus an audio bus sends its output to',
    parameters: z.object({
      bus_name: z.string().describe('Name of the audio bus'),
      send_to: z.string().describe('Name of the target bus to send output to'),
    }),
    execute: async (params: { bus_name: string; send_to: string }) => {
      validateDisplayName(params.bus_name, 'bus name');
      validateDisplayName(params.send_to, 'send target');
      const client = getGodotClient();
      return await client.sendRequest('audio.set_send', params);
    },
  },

  /**
   * Set the solo state of an audio bus
   */
  set_bus_solo: {
    description: 'Set the solo state of an audio bus',
    parameters: z.object({
      bus_name: z.string().describe('Name of the audio bus'),
      solo: z.boolean().describe('Whether the bus should be soloed'),
    }),
    execute: async (params: { bus_name: string; solo: boolean }) => {
      validateDisplayName(params.bus_name, 'bus name');
      const client = getGodotClient();
      return await client.sendRequest('audio.set_solo', params);
    },
  },

  /**
   * Swap two effects on an audio bus
   */
  swap_bus_effects: {
    description: 'Swap the positions of two audio effects on a bus',
    parameters: z.object({
      bus_name: z.string().describe('Name of the audio bus'),
      effect_index_a: z.number().int().min(0).describe('Index of the first effect'),
      effect_index_b: z.number().int().min(0).describe('Index of the second effect'),
    }),
    execute: async (params: {
      bus_name: string;
      effect_index_a: number;
      effect_index_b: number;
    }) => {
      validateDisplayName(params.bus_name, 'bus name');
      const client = getGodotClient();
      return await client.sendRequest('audio.swap_effects', params);
    },
  },
};
