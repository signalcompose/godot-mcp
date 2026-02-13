/**
 * Audio tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { audioTools } from '../../src/tools/audio.js';

// Mock the godot-client module
const mockSendRequest = vi.fn().mockResolvedValue({ success: true });
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: mockSendRequest,
  })),
}));

describe('audioTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('get_audio_buses', () => {
    it('should have correct description', () => {
      expect(audioTools.get_audio_buses.description).toContain('audio buses');
    });

    it('should accept empty parameters', () => {
      const params = audioTools.get_audio_buses.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await audioTools.get_audio_buses.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('audio.get_buses', {});
    });
  });

  describe('set_bus_volume', () => {
    it('should require bus_name and volume_db', () => {
      expect(() => audioTools.set_bus_volume.parameters.parse({})).toThrow();
      expect(() => audioTools.set_bus_volume.parameters.parse({ bus_name: 'Master' })).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.set_bus_volume.parameters.parse({
        bus_name: 'Master',
        volume_db: -6.0,
      });
      expect(params.bus_name).toBe('Master');
      expect(params.volume_db).toBe(-6.0);
    });

    it('should reject volume below -80', () => {
      expect(() =>
        audioTools.set_bus_volume.parameters.parse({
          bus_name: 'Master',
          volume_db: -100,
        })
      ).toThrow();
    });

    it('should reject volume above 24', () => {
      expect(() =>
        audioTools.set_bus_volume.parameters.parse({
          bus_name: 'Master',
          volume_db: 30,
        })
      ).toThrow();
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.set_bus_volume.execute({
        bus_name: 'Music',
        volume_db: -12.0,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.set_volume', {
        bus_name: 'Music',
        volume_db: -12.0,
      });
    });
  });

  describe('set_bus_mute', () => {
    it('should require bus_name and muted', () => {
      expect(() => audioTools.set_bus_mute.parameters.parse({})).toThrow();
      expect(() => audioTools.set_bus_mute.parameters.parse({ bus_name: 'SFX' })).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.set_bus_mute.parameters.parse({
        bus_name: 'SFX',
        muted: true,
      });
      expect(params.bus_name).toBe('SFX');
      expect(params.muted).toBe(true);
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.set_bus_mute.execute({
        bus_name: 'Music',
        muted: false,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.set_mute', {
        bus_name: 'Music',
        muted: false,
      });
    });
  });

  describe('add_bus_effect', () => {
    it('should require bus_name and effect_type', () => {
      expect(() => audioTools.add_bus_effect.parameters.parse({})).toThrow();
      expect(() => audioTools.add_bus_effect.parameters.parse({ bus_name: 'Master' })).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.add_bus_effect.parameters.parse({
        bus_name: 'Master',
        effect_type: 'AudioEffectReverb',
        at_position: 0,
      });
      expect(params.bus_name).toBe('Master');
      expect(params.effect_type).toBe('AudioEffectReverb');
      expect(params.at_position).toBe(0);
    });

    it('should reject negative at_position', () => {
      expect(() =>
        audioTools.add_bus_effect.parameters.parse({
          bus_name: 'Master',
          effect_type: 'AudioEffectReverb',
          at_position: -1,
        })
      ).toThrow();
    });

    it('should validate effect type', async () => {
      await expect(
        audioTools.add_bus_effect.execute({
          bus_name: 'Master',
          effect_type: 'bad-effect-type',
        })
      ).rejects.toThrow('Invalid effect type');
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.add_bus_effect.execute({
        bus_name: 'Master',
        effect_type: 'AudioEffectCompressor',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.add_effect', {
        bus_name: 'Master',
        effect_type: 'AudioEffectCompressor',
      });
    });
  });
});
