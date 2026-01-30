/**
 * Script tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { scriptTools } from '../../src/tools/script.js';

// Mock the godot-client module
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: vi.fn().mockResolvedValue({ success: true }),
  })),
}));

describe('scriptTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('list_scripts', () => {
    it('should have correct description', () => {
      expect(scriptTools.list_scripts.description).toContain('GDScript');
    });

    it('should accept optional path parameter', () => {
      const params = scriptTools.list_scripts.parameters.parse({});
      expect(params.path).toBeUndefined();
    });

    it('should accept path parameter', () => {
      const params = scriptTools.list_scripts.parameters.parse({ path: 'res://scripts/' });
      expect(params.path).toBe('res://scripts/');
    });

    it('should validate path if provided', async () => {
      await expect(
        scriptTools.list_scripts.execute({ path: '../../../etc' })
      ).rejects.toThrow();
    });
  });

  describe('read_script', () => {
    it('should require path parameter', () => {
      expect(() => scriptTools.read_script.parameters.parse({})).toThrow();
    });

    it('should accept valid script path', () => {
      const params = scriptTools.read_script.parameters.parse({ path: 'res://scripts/player.gd' });
      expect(params.path).toBe('res://scripts/player.gd');
    });

    it('should reject path traversal', async () => {
      await expect(
        scriptTools.read_script.execute({ path: 'res://../../../etc/passwd.gd' })
      ).rejects.toThrow('traversal');
    });

    it('should reject non-script files', async () => {
      await expect(
        scriptTools.read_script.execute({ path: 'res://scenes/main.tscn' })
      ).rejects.toThrow('not allowed');
    });
  });

  describe('create_script', () => {
    it('should require path parameter', () => {
      expect(() => scriptTools.create_script.parameters.parse({})).toThrow();
    });

    it('should accept all optional parameters', () => {
      const params = scriptTools.create_script.parameters.parse({
        path: 'res://scripts/enemy.gd',
        extends_class: 'CharacterBody2D',
        class_name: 'Enemy',
        content: 'extends CharacterBody2D\n',
      });
      expect(params.extends_class).toBe('CharacterBody2D');
      expect(params.class_name).toBe('Enemy');
    });

    it('should validate content size', async () => {
      const largeContent = 'x'.repeat(2_000_000); // 2MB
      await expect(
        scriptTools.create_script.execute({
          path: 'res://scripts/large.gd',
          content: largeContent,
        })
      ).rejects.toThrow('too large');
    });
  });

  describe('modify_script', () => {
    it('should require path and content', () => {
      expect(() => scriptTools.modify_script.parameters.parse({})).toThrow();
      expect(() => scriptTools.modify_script.parameters.parse({ path: 'res://test.gd' })).toThrow();
    });

    it('should validate path', async () => {
      await expect(
        scriptTools.modify_script.execute({
          path: '/etc/passwd',
          content: 'malicious',
        })
      ).rejects.toThrow('res://');
    });

    it('should validate content size', async () => {
      const largeContent = 'x'.repeat(2_000_000);
      await expect(
        scriptTools.modify_script.execute({
          path: 'res://scripts/test.gd',
          content: largeContent,
        })
      ).rejects.toThrow('too large');
    });
  });

  describe('get_script_metadata', () => {
    it('should require path', () => {
      expect(() => scriptTools.get_script_metadata.parameters.parse({})).toThrow();
    });

    it('should validate script path', async () => {
      await expect(
        scriptTools.get_script_metadata.execute({ path: 'res://images/icon.png' })
      ).rejects.toThrow('not allowed');
    });
  });

  describe('add_function', () => {
    it('should require path and function_name', () => {
      expect(() => scriptTools.add_function.parameters.parse({})).toThrow();
      expect(() =>
        scriptTools.add_function.parameters.parse({ path: 'res://test.gd' })
      ).toThrow();
    });

    it('should accept all function parameters', () => {
      const params = scriptTools.add_function.parameters.parse({
        path: 'res://scripts/player.gd',
        function_name: 'move',
        parameters: 'direction: Vector2, speed: float',
        return_type: 'void',
        body: 'velocity = direction * speed',
      });
      expect(params.function_name).toBe('move');
      expect(params.parameters).toBe('direction: Vector2, speed: float');
    });

    it('should validate body size', async () => {
      const largeBody = 'x'.repeat(200_000); // 200KB > 100KB limit
      await expect(
        scriptTools.add_function.execute({
          path: 'res://scripts/test.gd',
          function_name: 'huge',
          body: largeBody,
        })
      ).rejects.toThrow('too large');
    });
  });
});
