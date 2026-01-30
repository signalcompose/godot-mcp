/**
 * Runtime tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runtimeTools } from '../../src/tools/runtime.js';

// Mock the godot-client module
const mockSendRequest = vi.fn().mockResolvedValue({ success: true });
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: mockSendRequest,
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

  describe('set_breakpoint', () => {
    it('should require path and line', () => {
      expect(() => runtimeTools.set_breakpoint.parameters.parse({})).toThrow();
      expect(() =>
        runtimeTools.set_breakpoint.parameters.parse({ path: 'res://test.gd' })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = runtimeTools.set_breakpoint.parameters.parse({
        path: 'res://scripts/player.gd',
        line: 42,
        enabled: true,
      });
      expect(params.path).toBe('res://scripts/player.gd');
      expect(params.line).toBe(42);
      expect(params.enabled).toBe(true);
    });

    it('should reject line less than 1', () => {
      expect(() =>
        runtimeTools.set_breakpoint.parameters.parse({
          path: 'res://test.gd',
          line: 0,
        })
      ).toThrow();
    });

    it('should validate script path', async () => {
      await expect(
        runtimeTools.set_breakpoint.execute({
          path: 'res://../../../etc/passwd.gd',
          line: 1,
        })
      ).rejects.toThrow('traversal');
    });

    it('should reject non-script files', async () => {
      await expect(
        runtimeTools.set_breakpoint.execute({
          path: 'res://scenes/main.tscn',
          line: 10,
        })
      ).rejects.toThrow('not allowed');
    });

    it('should call sendRequest with correct method and params', async () => {
      await runtimeTools.set_breakpoint.execute({
        path: 'res://scripts/player.gd',
        line: 25,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('runtime.set_breakpoint', {
        path: 'res://scripts/player.gd',
        line: 25,
      });
    });
  });

  describe('is_debugger_active', () => {
    it('should have correct description', () => {
      expect(runtimeTools.is_debugger_active.description).toContain('debugger');
    });

    it('should accept empty parameters', () => {
      const params = runtimeTools.is_debugger_active.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await runtimeTools.is_debugger_active.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('runtime.is_debugger_active', {});
    });
  });

  describe('is_debugger_breaked', () => {
    it('should have correct description', () => {
      expect(runtimeTools.is_debugger_breaked.description).toContain('breakpoint');
    });

    it('should accept empty parameters', () => {
      const params = runtimeTools.is_debugger_breaked.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await runtimeTools.is_debugger_breaked.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('runtime.is_debugger_breaked', {});
    });
  });

  describe('toggle_profiler', () => {
    it('should require enabled parameter', () => {
      expect(() => runtimeTools.toggle_profiler.parameters.parse({})).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = runtimeTools.toggle_profiler.parameters.parse({
        enabled: true,
      });
      expect(params.enabled).toBe(true);
    });

    it('should call sendRequest with correct method and params', async () => {
      await runtimeTools.toggle_profiler.execute({
        enabled: false,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('runtime.toggle_profiler', {
        enabled: false,
      });
    });
  });
});
