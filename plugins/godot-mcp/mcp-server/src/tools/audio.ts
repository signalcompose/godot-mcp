/**
 * Audio tools for Godot MCP
 * Provides tools for managing audio buses in the Godot editor
 */

import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';
import { validateIdentifier } from '../validation.js';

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
      validateIdentifier(params.bus_name, 'bus name');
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
      validateIdentifier(params.bus_name, 'bus name');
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
      validateIdentifier(params.bus_name, 'bus name');
      validateIdentifier(params.effect_type, 'effect type');
      const client = getGodotClient();
      return await client.sendRequest('audio.add_effect', params);
    },
  },
};
