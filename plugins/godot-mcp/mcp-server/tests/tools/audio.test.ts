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

  describe('add_bus', () => {
    it('should require bus_name', () => {
      expect(() => audioTools.add_bus.parameters.parse({})).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.add_bus.parameters.parse({
        bus_name: 'Music',
        at_position: 1,
      });
      expect(params.bus_name).toBe('Music');
      expect(params.at_position).toBe(1);
    });

    it('should accept bus_name only', () => {
      const params = audioTools.add_bus.parameters.parse({ bus_name: 'SFX' });
      expect(params.bus_name).toBe('SFX');
      expect(params.at_position).toBeUndefined();
    });

    it('should validate bus name', async () => {
      await expect(audioTools.add_bus.execute({ bus_name: 'bad-bus-name' })).rejects.toThrow(
        'Invalid bus name'
      );
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.add_bus.execute({ bus_name: 'Music', at_position: 1 });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.add_bus', {
        bus_name: 'Music',
        at_position: 1,
      });
    });
  });

  describe('remove_bus', () => {
    it('should require bus_index', () => {
      expect(() => audioTools.remove_bus.parameters.parse({})).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.remove_bus.parameters.parse({ bus_index: 2 });
      expect(params.bus_index).toBe(2);
    });

    it('should reject negative bus_index', () => {
      expect(() => audioTools.remove_bus.parameters.parse({ bus_index: -1 })).toThrow();
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.remove_bus.execute({ bus_index: 2 });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.remove_bus', { bus_index: 2 });
    });
  });

  describe('move_bus', () => {
    it('should require bus_index and to_index', () => {
      expect(() => audioTools.move_bus.parameters.parse({})).toThrow();
      expect(() => audioTools.move_bus.parameters.parse({ bus_index: 1 })).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.move_bus.parameters.parse({ bus_index: 1, to_index: 3 });
      expect(params.bus_index).toBe(1);
      expect(params.to_index).toBe(3);
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.move_bus.execute({ bus_index: 1, to_index: 3 });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.move_bus', {
        bus_index: 1,
        to_index: 3,
      });
    });
  });

  describe('set_bus_name', () => {
    it('should require bus_name and new_name', () => {
      expect(() => audioTools.set_bus_name.parameters.parse({})).toThrow();
      expect(() => audioTools.set_bus_name.parameters.parse({ bus_name: 'Music' })).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.set_bus_name.parameters.parse({
        bus_name: 'Music',
        new_name: 'BGM',
      });
      expect(params.bus_name).toBe('Music');
      expect(params.new_name).toBe('BGM');
    });

    it('should validate bus name', async () => {
      await expect(
        audioTools.set_bus_name.execute({ bus_name: 'bad-name', new_name: 'NewName' })
      ).rejects.toThrow('Invalid bus name');
    });

    it('should validate new name', async () => {
      await expect(
        audioTools.set_bus_name.execute({ bus_name: 'Music', new_name: 'bad-name' })
      ).rejects.toThrow('Invalid new name');
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.set_bus_name.execute({ bus_name: 'Music', new_name: 'BGM' });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.set_bus_name', {
        bus_name: 'Music',
        new_name: 'BGM',
      });
    });
  });

  describe('remove_bus_effect', () => {
    it('should require bus_name and effect_index', () => {
      expect(() => audioTools.remove_bus_effect.parameters.parse({})).toThrow();
      expect(() => audioTools.remove_bus_effect.parameters.parse({ bus_name: 'Master' })).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.remove_bus_effect.parameters.parse({
        bus_name: 'Master',
        effect_index: 0,
      });
      expect(params.bus_name).toBe('Master');
      expect(params.effect_index).toBe(0);
    });

    it('should reject negative effect_index', () => {
      expect(() =>
        audioTools.remove_bus_effect.parameters.parse({
          bus_name: 'Master',
          effect_index: -1,
        })
      ).toThrow();
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.remove_bus_effect.execute({
        bus_name: 'Master',
        effect_index: 1,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.remove_effect', {
        bus_name: 'Master',
        effect_index: 1,
      });
    });
  });

  describe('set_bus_effect_enabled', () => {
    it('should require bus_name, effect_index, and enabled', () => {
      expect(() => audioTools.set_bus_effect_enabled.parameters.parse({})).toThrow();
      expect(() =>
        audioTools.set_bus_effect_enabled.parameters.parse({ bus_name: 'Master', effect_index: 0 })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.set_bus_effect_enabled.parameters.parse({
        bus_name: 'Master',
        effect_index: 0,
        enabled: false,
      });
      expect(params.bus_name).toBe('Master');
      expect(params.effect_index).toBe(0);
      expect(params.enabled).toBe(false);
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.set_bus_effect_enabled.execute({
        bus_name: 'Master',
        effect_index: 0,
        enabled: true,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.set_effect_enabled', {
        bus_name: 'Master',
        effect_index: 0,
        enabled: true,
      });
    });
  });

  describe('set_bus_send', () => {
    it('should require bus_name and send_to', () => {
      expect(() => audioTools.set_bus_send.parameters.parse({})).toThrow();
      expect(() => audioTools.set_bus_send.parameters.parse({ bus_name: 'Music' })).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.set_bus_send.parameters.parse({
        bus_name: 'Music',
        send_to: 'Master',
      });
      expect(params.bus_name).toBe('Music');
      expect(params.send_to).toBe('Master');
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.set_bus_send.execute({ bus_name: 'Music', send_to: 'Master' });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.set_send', {
        bus_name: 'Music',
        send_to: 'Master',
      });
    });
  });

  describe('set_bus_solo', () => {
    it('should require bus_name and solo', () => {
      expect(() => audioTools.set_bus_solo.parameters.parse({})).toThrow();
      expect(() => audioTools.set_bus_solo.parameters.parse({ bus_name: 'Music' })).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.set_bus_solo.parameters.parse({
        bus_name: 'Music',
        solo: true,
      });
      expect(params.bus_name).toBe('Music');
      expect(params.solo).toBe(true);
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.set_bus_solo.execute({ bus_name: 'Music', solo: true });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.set_solo', {
        bus_name: 'Music',
        solo: true,
      });
    });
  });

  describe('swap_bus_effects', () => {
    it('should require bus_name, effect_index_a, and effect_index_b', () => {
      expect(() => audioTools.swap_bus_effects.parameters.parse({})).toThrow();
      expect(() =>
        audioTools.swap_bus_effects.parameters.parse({ bus_name: 'Master', effect_index_a: 0 })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = audioTools.swap_bus_effects.parameters.parse({
        bus_name: 'Master',
        effect_index_a: 0,
        effect_index_b: 1,
      });
      expect(params.bus_name).toBe('Master');
      expect(params.effect_index_a).toBe(0);
      expect(params.effect_index_b).toBe(1);
    });

    it('should reject negative indices', () => {
      expect(() =>
        audioTools.swap_bus_effects.parameters.parse({
          bus_name: 'Master',
          effect_index_a: -1,
          effect_index_b: 0,
        })
      ).toThrow();
    });

    it('should call sendRequest with correct method and params', async () => {
      await audioTools.swap_bus_effects.execute({
        bus_name: 'Master',
        effect_index_a: 0,
        effect_index_b: 2,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('audio.swap_effects', {
        bus_name: 'Master',
        effect_index_a: 0,
        effect_index_b: 2,
      });
    });
  });
});
