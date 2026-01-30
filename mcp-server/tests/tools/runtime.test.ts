/**
 * Runtime tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runtimeTools } from '../../src/tools/runtime.js';

// Mock the godot-client module
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: vi.fn().mockResolvedValue({ success: true }),
  })),
}));

describe('runtimeTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('run_project', () => {
    it('should have correct description', () => {
      expect(runtimeTools.run_project.description).toContain('Run');
    });

    it('should accept empty parameters', () => {
      const params = runtimeTools.run_project.parameters.parse({});
      expect(params.debug).toBeUndefined();
    });

    it('should accept debug flag', () => {
      const params = runtimeTools.run_project.parameters.parse({ debug: true });
      expect(params.debug).toBe(true);
    });
  });

  describe('run_scene', () => {
    it('should require path parameter', () => {
      expect(() => runtimeTools.run_scene.parameters.parse({})).toThrow();
    });

    it('should accept valid scene path', () => {
      const params = runtimeTools.run_scene.parameters.parse({
        path: 'res://scenes/main.tscn',
      });
      expect(params.path).toBe('res://scenes/main.tscn');
    });

    it('should accept debug flag', () => {
      const params = runtimeTools.run_scene.parameters.parse({
        path: 'res://scenes/main.tscn',
        debug: true,
      });
      expect(params.debug).toBe(true);
    });

    it('should validate scene path', async () => {
      await expect(
        runtimeTools.run_scene.execute({ path: '../../../etc/passwd.tscn' })
      ).rejects.toThrow('res://');
    });

    it('should reject path traversal', async () => {
      await expect(
        runtimeTools.run_scene.execute({ path: 'res://../../../etc/passwd.tscn' })
      ).rejects.toThrow('traversal');
    });

    it('should reject non-scene files', async () => {
      await expect(
        runtimeTools.run_scene.execute({ path: 'res://scripts/player.gd' })
      ).rejects.toThrow('not allowed');
    });

    it('should accept valid scene path', async () => {
      await expect(
        runtimeTools.run_scene.execute({ path: 'res://scenes/main.tscn' })
      ).resolves.toBeDefined();
    });
  });

  describe('stop_project', () => {
    it('should have correct description', () => {
      expect(runtimeTools.stop_project.description).toContain('Stop');
    });

    it('should accept no parameters', () => {
      const params = runtimeTools.stop_project.parameters.parse({});
      expect(params).toEqual({});
    });
  });

  describe('get_runtime_status', () => {
    it('should have correct description', () => {
      expect(runtimeTools.get_runtime_status.description).toContain('status');
    });

    it('should accept no parameters', () => {
      const params = runtimeTools.get_runtime_status.parameters.parse({});
      expect(params).toEqual({});
    });
  });

  describe('get_debug_output', () => {
    it('should have correct description', () => {
      expect(runtimeTools.get_debug_output.description).toContain('debug');
    });

    it('should accept empty parameters', () => {
      const params = runtimeTools.get_debug_output.parameters.parse({});
      expect(params.lines).toBeUndefined();
    });

    it('should accept lines parameter', () => {
      const params = runtimeTools.get_debug_output.parameters.parse({ lines: 50 });
      expect(params.lines).toBe(50);
    });
  });

  describe('reload_scene', () => {
    it('should have correct description', () => {
      expect(runtimeTools.reload_scene.description).toContain('Reload');
    });

    it('should accept no parameters', () => {
      const params = runtimeTools.reload_scene.parameters.parse({});
      expect(params).toEqual({});
    });
  });
});
