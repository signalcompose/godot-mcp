/**
 * Animation tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { animationTools } from '../../src/tools/animation.js';

// Mock the godot-client module
const mockSendRequest = vi.fn().mockResolvedValue({ success: true });
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: mockSendRequest,
  })),
}));

describe('animationTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('play_animation', () => {
    it('should require node_path and animation_name', () => {
      expect(() => animationTools.play_animation.parameters.parse({})).toThrow();
      expect(() =>
        animationTools.play_animation.parameters.parse({ node_path: 'Player/AnimationPlayer' })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = animationTools.play_animation.parameters.parse({
        node_path: 'Player/AnimationPlayer',
        animation_name: 'walk',
        backwards: true,
        custom_speed: 2.0,
      });
      expect(params.node_path).toBe('Player/AnimationPlayer');
      expect(params.animation_name).toBe('walk');
      expect(params.backwards).toBe(true);
      expect(params.custom_speed).toBe(2.0);
    });

    it('should validate node path', async () => {
      await expect(
        animationTools.play_animation.execute({
          node_path: 'Node\0Path',
          animation_name: 'idle',
        })
      ).rejects.toThrow('Invalid characters');
    });

    it('should validate animation name', async () => {
      await expect(
        animationTools.play_animation.execute({
          node_path: 'AnimationPlayer',
          animation_name: 'bad-animation-name',
        })
      ).rejects.toThrow('Invalid animation name');
    });

    it('should call sendRequest with correct method and params', async () => {
      await animationTools.play_animation.execute({
        node_path: 'Player/AnimationPlayer',
        animation_name: 'run',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('animation.play', {
        node_path: 'Player/AnimationPlayer',
        animation_name: 'run',
      });
    });
  });

  describe('stop_animation', () => {
    it('should require node_path', () => {
      expect(() => animationTools.stop_animation.parameters.parse({})).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = animationTools.stop_animation.parameters.parse({
        node_path: 'Enemy/AnimationPlayer',
        keep_state: true,
      });
      expect(params.node_path).toBe('Enemy/AnimationPlayer');
      expect(params.keep_state).toBe(true);
    });

    it('should validate node path', async () => {
      await expect(
        animationTools.stop_animation.execute({
          node_path: 'Path\nWith\nNewlines',
        })
      ).rejects.toThrow('Invalid characters');
    });

    it('should call sendRequest with correct method and params', async () => {
      await animationTools.stop_animation.execute({
        node_path: 'Player/AnimationPlayer',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('animation.stop', {
        node_path: 'Player/AnimationPlayer',
      });
    });
  });

  describe('pause_animation', () => {
    it('should require node_path', () => {
      expect(() => animationTools.pause_animation.parameters.parse({})).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = animationTools.pause_animation.parameters.parse({
        node_path: 'World/AnimationPlayer',
        paused: false,
        restore_speed: 1.0,
      });
      expect(params.node_path).toBe('World/AnimationPlayer');
      expect(params.paused).toBe(false);
      expect(params.restore_speed).toBe(1.0);
    });

    it('should call sendRequest with correct method and params', async () => {
      await animationTools.pause_animation.execute({
        node_path: 'AnimationPlayer',
        paused: true,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('animation.pause', {
        node_path: 'AnimationPlayer',
        paused: true,
      });
    });
  });

  describe('get_animations', () => {
    it('should require node_path', () => {
      expect(() => animationTools.get_animations.parameters.parse({})).toThrow();
    });

    it('should accept valid node_path', () => {
      const params = animationTools.get_animations.parameters.parse({
        node_path: 'Character/AnimationPlayer',
      });
      expect(params.node_path).toBe('Character/AnimationPlayer');
    });

    it('should validate node path', async () => {
      await expect(
        animationTools.get_animations.execute({
          node_path: 'A'.repeat(1001),
        })
      ).rejects.toThrow('too long');
    });

    it('should call sendRequest with correct method and params', async () => {
      await animationTools.get_animations.execute({
        node_path: 'Player/AnimationPlayer',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('animation.get_animations', {
        node_path: 'Player/AnimationPlayer',
      });
    });
  });

  describe('seek_animation', () => {
    it('should require node_path and position', () => {
      expect(() => animationTools.seek_animation.parameters.parse({})).toThrow();
      expect(() =>
        animationTools.seek_animation.parameters.parse({ node_path: 'AnimationPlayer' })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = animationTools.seek_animation.parameters.parse({
        node_path: 'Player/AnimationPlayer',
        position: 1.5,
        update: false,
      });
      expect(params.node_path).toBe('Player/AnimationPlayer');
      expect(params.position).toBe(1.5);
      expect(params.update).toBe(false);
    });

    it('should reject negative position', () => {
      expect(() =>
        animationTools.seek_animation.parameters.parse({
          node_path: 'AnimationPlayer',
          position: -0.5,
        })
      ).toThrow();
    });

    it('should call sendRequest with correct method and params', async () => {
      await animationTools.seek_animation.execute({
        node_path: 'Player/AnimationPlayer',
        position: 2.0,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('animation.seek', {
        node_path: 'Player/AnimationPlayer',
        position: 2.0,
      });
    });
  });

  describe('add_animation', () => {
    it('should require node_path and animation_name', () => {
      expect(() => animationTools.add_animation.parameters.parse({})).toThrow();
      expect(() =>
        animationTools.add_animation.parameters.parse({ node_path: 'AnimationPlayer' })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = animationTools.add_animation.parameters.parse({
        node_path: 'Player/AnimationPlayer',
        animation_name: 'walk',
        length: 1.0,
        loop_mode: 1,
        step: 0.05,
      });
      expect(params.node_path).toBe('Player/AnimationPlayer');
      expect(params.animation_name).toBe('walk');
      expect(params.length).toBe(1.0);
      expect(params.loop_mode).toBe(1);
      expect(params.step).toBe(0.05);
    });

    it('should accept minimal parameters', () => {
      const params = animationTools.add_animation.parameters.parse({
        node_path: 'AnimationPlayer',
        animation_name: 'idle',
      });
      expect(params.animation_name).toBe('idle');
    });

    it('should validate animation name', async () => {
      await expect(
        animationTools.add_animation.execute({
          node_path: 'AnimationPlayer',
          animation_name: 'bad-name',
        })
      ).rejects.toThrow('Invalid animation name');
    });

    it('should call sendRequest with correct method and params', async () => {
      await animationTools.add_animation.execute({
        node_path: 'Player/AnimationPlayer',
        animation_name: 'run',
        length: 0.5,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('animation.add_animation', {
        node_path: 'Player/AnimationPlayer',
        animation_name: 'run',
        length: 0.5,
      });
    });
  });

  describe('remove_animation', () => {
    it('should require node_path and animation_name', () => {
      expect(() => animationTools.remove_animation.parameters.parse({})).toThrow();
      expect(() =>
        animationTools.remove_animation.parameters.parse({ node_path: 'AnimationPlayer' })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = animationTools.remove_animation.parameters.parse({
        node_path: 'Player/AnimationPlayer',
        animation_name: 'walk',
      });
      expect(params.animation_name).toBe('walk');
    });

    it('should call sendRequest with correct method and params', async () => {
      await animationTools.remove_animation.execute({
        node_path: 'AnimationPlayer',
        animation_name: 'idle',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('animation.remove_animation', {
        node_path: 'AnimationPlayer',
        animation_name: 'idle',
      });
    });
  });

  describe('rename_animation', () => {
    it('should require node_path, old_name, and new_name', () => {
      expect(() => animationTools.rename_animation.parameters.parse({})).toThrow();
      expect(() =>
        animationTools.rename_animation.parameters.parse({
          node_path: 'AnimationPlayer',
          old_name: 'walk',
        })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = animationTools.rename_animation.parameters.parse({
        node_path: 'AnimationPlayer',
        old_name: 'walk',
        new_name: 'run',
      });
      expect(params.old_name).toBe('walk');
      expect(params.new_name).toBe('run');
    });

    it('should validate old name', async () => {
      await expect(
        animationTools.rename_animation.execute({
          node_path: 'AnimationPlayer',
          old_name: 'bad-name',
          new_name: 'good_name',
        })
      ).rejects.toThrow('Invalid old name');
    });

    it('should call sendRequest with correct method and params', async () => {
      await animationTools.rename_animation.execute({
        node_path: 'AnimationPlayer',
        old_name: 'walk',
        new_name: 'run',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('animation.rename_animation', {
        node_path: 'AnimationPlayer',
        old_name: 'walk',
        new_name: 'run',
      });
    });
  });

  describe('add_animation_track', () => {
    it('should require node_path, animation_name, track_type, and track_path', () => {
      expect(() => animationTools.add_animation_track.parameters.parse({})).toThrow();
      expect(() =>
        animationTools.add_animation_track.parameters.parse({
          node_path: 'AnimationPlayer',
          animation_name: 'walk',
          track_type: 0,
        })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = animationTools.add_animation_track.parameters.parse({
        node_path: 'AnimationPlayer',
        animation_name: 'walk',
        track_type: 0,
        track_path: 'Sprite2D:position',
      });
      expect(params.track_type).toBe(0);
      expect(params.track_path).toBe('Sprite2D:position');
    });

    it('should call sendRequest with correct method and params', async () => {
      await animationTools.add_animation_track.execute({
        node_path: 'AnimationPlayer',
        animation_name: 'idle',
        track_type: 0,
        track_path: 'Sprite2D:modulate',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('animation.add_track', {
        node_path: 'AnimationPlayer',
        animation_name: 'idle',
        track_type: 0,
        track_path: 'Sprite2D:modulate',
      });
    });
  });

  describe('remove_animation_track', () => {
    it('should require node_path, animation_name, and track_index', () => {
      expect(() => animationTools.remove_animation_track.parameters.parse({})).toThrow();
      expect(() =>
        animationTools.remove_animation_track.parameters.parse({
          node_path: 'AnimationPlayer',
          animation_name: 'walk',
        })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = animationTools.remove_animation_track.parameters.parse({
        node_path: 'AnimationPlayer',
        animation_name: 'walk',
        track_index: 2,
      });
      expect(params.track_index).toBe(2);
    });

    it('should reject negative track_index', () => {
      expect(() =>
        animationTools.remove_animation_track.parameters.parse({
          node_path: 'AnimationPlayer',
          animation_name: 'walk',
          track_index: -1,
        })
      ).toThrow();
    });

    it('should call sendRequest with correct method and params', async () => {
      await animationTools.remove_animation_track.execute({
        node_path: 'AnimationPlayer',
        animation_name: 'walk',
        track_index: 0,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('animation.remove_track', {
        node_path: 'AnimationPlayer',
        animation_name: 'walk',
        track_index: 0,
      });
    });
  });
});
