/**
 * Scene tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sceneTools } from '../../src/tools/scene.js';

// Mock the godot-client module
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: vi.fn().mockResolvedValue({ success: true }),
  })),
}));

describe('sceneTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('list_scenes', () => {
    it('should have correct description', () => {
      expect(sceneTools.list_scenes.description).toContain('scene');
    });

    it('should accept optional path parameter', () => {
      const params = sceneTools.list_scenes.parameters.parse({});
      expect(params.path).toBeUndefined();
    });

    it('should validate path if provided', async () => {
      await expect(sceneTools.list_scenes.execute({ path: '../../../etc' })).rejects.toThrow();
    });
  });

  describe('read_scene', () => {
    it('should require path parameter', () => {
      expect(() => sceneTools.read_scene.parameters.parse({})).toThrow();
    });

    it('should accept valid scene path', () => {
      const params = sceneTools.read_scene.parameters.parse({ path: 'res://scenes/main.tscn' });
      expect(params.path).toBe('res://scenes/main.tscn');
    });

    it('should accept include_properties option', () => {
      const params = sceneTools.read_scene.parameters.parse({
        path: 'res://scenes/main.tscn',
        include_properties: true,
      });
      expect(params.include_properties).toBe(true);
    });

    it('should reject path traversal', async () => {
      await expect(
        sceneTools.read_scene.execute({ path: 'res://../../../etc/passwd.tscn' })
      ).rejects.toThrow('traversal');
    });

    it('should reject non-scene files', async () => {
      await expect(
        sceneTools.read_scene.execute({ path: 'res://scripts/player.gd' })
      ).rejects.toThrow('not allowed');
    });
  });

  describe('create_scene', () => {
    it('should require path and root_type', () => {
      expect(() => sceneTools.create_scene.parameters.parse({})).toThrow();
      expect(() => sceneTools.create_scene.parameters.parse({ path: 'res://test.tscn' })).toThrow();
    });

    it('should accept all parameters', () => {
      const params = sceneTools.create_scene.parameters.parse({
        path: 'res://scenes/enemy.tscn',
        root_type: 'CharacterBody2D',
        root_name: 'Enemy',
      });
      expect(params.root_type).toBe('CharacterBody2D');
      expect(params.root_name).toBe('Enemy');
    });

    it('should validate scene path', async () => {
      await expect(
        sceneTools.create_scene.execute({
          path: 'res://scripts/wrong.gd',
          root_type: 'Node2D',
        })
      ).rejects.toThrow('not allowed');
    });
  });

  describe('save_scene', () => {
    it('should accept empty parameters', () => {
      const params = sceneTools.save_scene.parameters.parse({});
      expect(params.path).toBeUndefined();
    });

    it('should validate path if provided', async () => {
      await expect(
        sceneTools.save_scene.execute({ path: 'res://wrong.gd' })
      ).rejects.toThrow('not allowed');
    });
  });

  describe('open_scene', () => {
    it('should require path', () => {
      expect(() => sceneTools.open_scene.parameters.parse({})).toThrow();
    });

    it('should validate scene path', async () => {
      await expect(
        sceneTools.open_scene.execute({ path: '../../../etc/passwd.tscn' })
      ).rejects.toThrow();
    });
  });

  describe('get_current_scene', () => {
    it('should accept no parameters', () => {
      const params = sceneTools.get_current_scene.parameters.parse({});
      expect(params).toEqual({});
    });
  });
});
