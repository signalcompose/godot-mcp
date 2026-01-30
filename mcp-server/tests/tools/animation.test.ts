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
      });
      expect(params.node_path).toBe('World/AnimationPlayer');
      expect(params.paused).toBe(false);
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
});
