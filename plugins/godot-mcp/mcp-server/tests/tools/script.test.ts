/**
 * Script tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { scriptTools } from '../../src/tools/script.js';

// Mock the godot-client module
const mockSendRequest = vi.fn().mockResolvedValue({ success: true });
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: mockSendRequest,
  })),
}));

describe('scriptTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('get_current_script', () => {
    it('should have correct description', () => {
      expect(scriptTools.get_current_script.description).toContain('currently edited');
    });

    it('should accept empty parameters', () => {
      const params = scriptTools.get_current_script.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await scriptTools.get_current_script.execute();
      expect(mockSendRequest).toHaveBeenCalledWith('script.get_current_script', {});
    });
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
      await expect(scriptTools.list_scripts.execute({ path: '../../../etc' })).rejects.toThrow();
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

    it('should validate extends_class', async () => {
      await expect(
        scriptTools.create_script.execute({
          path: 'res://scripts/test.gd',
          extends_class: 'bad class name',
        })
      ).rejects.toThrow('Invalid extends class');
    });

    it('should validate class_name', async () => {
      await expect(
        scriptTools.create_script.execute({
          path: 'res://scripts/test.gd',
          class_name: 'bad-class-name',
        })
      ).rejects.toThrow('Invalid class name');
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
      expect(() => scriptTools.add_function.parameters.parse({ path: 'res://test.gd' })).toThrow();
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

    it('should validate function name', async () => {
      await expect(
        scriptTools.add_function.execute({
          path: 'res://scripts/test.gd',
          function_name: 'bad-function-name',
        })
      ).rejects.toThrow('Invalid function name');
    });

    it('should validate return type', async () => {
      await expect(
        scriptTools.add_function.execute({
          path: 'res://scripts/test.gd',
          function_name: 'valid_func',
          return_type: 'bad return type',
        })
      ).rejects.toThrow('Invalid return type');
    });
  });

  describe('add_signal', () => {
    it('should require path and signal_name', () => {
      expect(() => scriptTools.add_signal.parameters.parse({})).toThrow();
      expect(() => scriptTools.add_signal.parameters.parse({ path: 'res://test.gd' })).toThrow();
    });

    it('should accept valid signal without parameters', () => {
      const params = scriptTools.add_signal.parameters.parse({
        path: 'res://scripts/player.gd',
        signal_name: 'health_changed',
      });
      expect(params.signal_name).toBe('health_changed');
      expect(params.parameters).toBeUndefined();
    });

    it('should accept signal with parameters', () => {
      const params = scriptTools.add_signal.parameters.parse({
        path: 'res://scripts/player.gd',
        signal_name: 'health_changed',
        parameters: [
          { name: 'old_value', type: 'int' },
          { name: 'new_value', type: 'int' },
        ],
      });
      expect(params.parameters).toHaveLength(2);
      expect(params.parameters?.[0].name).toBe('old_value');
      expect(params.parameters?.[0].type).toBe('int');
    });

    it('should accept parameter without type', () => {
      const params = scriptTools.add_signal.parameters.parse({
        path: 'res://scripts/player.gd',
        signal_name: 'item_collected',
        parameters: [{ name: 'item' }],
      });
      expect(params.parameters?.[0].type).toBeUndefined();
    });

    it('should validate script path', async () => {
      await expect(
        scriptTools.add_signal.execute({
          path: 'res://scenes/main.tscn',
          signal_name: 'test_signal',
        })
      ).rejects.toThrow('not allowed');
    });

    it('should validate signal name', async () => {
      await expect(
        scriptTools.add_signal.execute({
          path: 'res://scripts/test.gd',
          signal_name: 'bad-signal-name',
        })
      ).rejects.toThrow('Invalid signal name');
    });

    it('should validate parameter names', async () => {
      await expect(
        scriptTools.add_signal.execute({
          path: 'res://scripts/test.gd',
          signal_name: 'valid_signal',
          parameters: [{ name: 'bad param' }],
        })
      ).rejects.toThrow('Invalid parameter name');
    });

    it('should validate parameter types', async () => {
      await expect(
        scriptTools.add_signal.execute({
          path: 'res://scripts/test.gd',
          signal_name: 'valid_signal',
          parameters: [{ name: 'value', type: 'bad-type' }],
        })
      ).rejects.toThrow('Invalid parameter type');
    });
  });

  describe('add_export', () => {
    it('should require path, var_name, and type', () => {
      expect(() => scriptTools.add_export.parameters.parse({})).toThrow();
      expect(() => scriptTools.add_export.parameters.parse({ path: 'res://test.gd' })).toThrow();
      expect(() =>
        scriptTools.add_export.parameters.parse({
          path: 'res://test.gd',
          var_name: 'speed',
        })
      ).toThrow();
    });

    it('should accept valid export variable', () => {
      const params = scriptTools.add_export.parameters.parse({
        path: 'res://scripts/player.gd',
        var_name: 'speed',
        type: 'float',
      });
      expect(params.var_name).toBe('speed');
      expect(params.type).toBe('float');
    });

    it('should accept optional default value', () => {
      const params = scriptTools.add_export.parameters.parse({
        path: 'res://scripts/player.gd',
        var_name: 'max_health',
        type: 'int',
        default_value: '100',
      });
      expect(params.default_value).toBe('100');
    });

    it('should accept optional hint', () => {
      const params = scriptTools.add_export.parameters.parse({
        path: 'res://scripts/player.gd',
        var_name: 'speed',
        type: 'float',
        hint: 'range(0.0, 100.0)',
      });
      expect(params.hint).toBe('range(0.0, 100.0)');
    });

    it('should validate script path', async () => {
      await expect(
        scriptTools.add_export.execute({
          path: '/etc/passwd',
          var_name: 'test',
          type: 'int',
        })
      ).rejects.toThrow('res://');
    });

    it('should validate variable name', async () => {
      await expect(
        scriptTools.add_export.execute({
          path: 'res://scripts/test.gd',
          var_name: 'bad var name',
          type: 'int',
        })
      ).rejects.toThrow('Invalid variable name');
    });

    it('should validate type', async () => {
      await expect(
        scriptTools.add_export.execute({
          path: 'res://scripts/test.gd',
          var_name: 'speed',
          type: 'bad type name',
        })
      ).rejects.toThrow('Invalid type');
    });
  });

  describe('add_property', () => {
    it('should require path and var_name', () => {
      expect(() => scriptTools.add_property.parameters.parse({})).toThrow();
      expect(() => scriptTools.add_property.parameters.parse({ path: 'res://test.gd' })).toThrow();
    });

    it('should accept valid property without type', () => {
      const params = scriptTools.add_property.parameters.parse({
        path: 'res://scripts/player.gd',
        var_name: 'velocity',
      });
      expect(params.var_name).toBe('velocity');
      expect(params.type).toBeUndefined();
    });

    it('should accept property with type', () => {
      const params = scriptTools.add_property.parameters.parse({
        path: 'res://scripts/player.gd',
        var_name: 'position',
        type: 'Vector2',
      });
      expect(params.type).toBe('Vector2');
    });

    it('should accept property with default value', () => {
      const params = scriptTools.add_property.parameters.parse({
        path: 'res://scripts/player.gd',
        var_name: 'is_jumping',
        type: 'bool',
        default_value: 'false',
      });
      expect(params.default_value).toBe('false');
    });

    it('should validate script path', async () => {
      await expect(
        scriptTools.add_property.execute({
          path: 'res://../../../secret.gd',
          var_name: 'test',
        })
      ).rejects.toThrow('traversal');
    });

    it('should validate variable name', async () => {
      await expect(
        scriptTools.add_property.execute({
          path: 'res://scripts/test.gd',
          var_name: '123invalid',
        })
      ).rejects.toThrow('Invalid variable name');
    });

    it('should validate type when provided', async () => {
      await expect(
        scriptTools.add_property.execute({
          path: 'res://scripts/test.gd',
          var_name: 'velocity',
          type: 'bad-type',
        })
      ).rejects.toThrow('Invalid type');
    });
  });

  describe('sendRequest verification', () => {
    beforeEach(() => {
      mockSendRequest.mockClear();
    });

    it('add_signal should call sendRequest with correct method and params', async () => {
      await scriptTools.add_signal.execute({
        path: 'res://scripts/test.gd',
        signal_name: 'health_changed',
        parameters: [{ name: 'old_value', type: 'int' }],
      });

      expect(mockSendRequest).toHaveBeenCalledWith('script.add_signal', {
        path: 'res://scripts/test.gd',
        signal_name: 'health_changed',
        parameters: [{ name: 'old_value', type: 'int' }],
      });
    });

    it('add_export should call sendRequest with correct method and params', async () => {
      await scriptTools.add_export.execute({
        path: 'res://scripts/test.gd',
        var_name: 'speed',
        type: 'float',
        default_value: '100.0',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('script.add_export', {
        path: 'res://scripts/test.gd',
        var_name: 'speed',
        type: 'float',
        default_value: '100.0',
      });
    });

    it('add_property should call sendRequest with correct method and params', async () => {
      await scriptTools.add_property.execute({
        path: 'res://scripts/test.gd',
        var_name: 'velocity',
        type: 'Vector2',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('script.add_property', {
        path: 'res://scripts/test.gd',
        var_name: 'velocity',
        type: 'Vector2',
      });
    });

    it('add_function should call sendRequest with correct method and params', async () => {
      await scriptTools.add_function.execute({
        path: 'res://scripts/test.gd',
        function_name: 'move',
        parameters: 'direction: Vector2',
        return_type: 'void',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('script.add_function', {
        path: 'res://scripts/test.gd',
        function_name: 'move',
        parameters: 'direction: Vector2',
        return_type: 'void',
      });
    });
  });

  describe('get_open_scripts', () => {
    it('should have correct description', () => {
      expect(scriptTools.get_open_scripts.description).toContain('open');
    });

    it('should accept empty parameters', () => {
      const params = scriptTools.get_open_scripts.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await scriptTools.get_open_scripts.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('script.get_open_scripts', {});
    });
  });

  describe('goto_script_line', () => {
    it('should require path and line', () => {
      expect(() => scriptTools.goto_script_line.parameters.parse({})).toThrow();
      expect(() =>
        scriptTools.goto_script_line.parameters.parse({ path: 'res://test.gd' })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = scriptTools.goto_script_line.parameters.parse({
        path: 'res://scripts/player.gd',
        line: 42,
        column: 10,
      });
      expect(params.path).toBe('res://scripts/player.gd');
      expect(params.line).toBe(42);
      expect(params.column).toBe(10);
    });

    it('should reject line less than 1', () => {
      expect(() =>
        scriptTools.goto_script_line.parameters.parse({
          path: 'res://test.gd',
          line: 0,
        })
      ).toThrow();
    });

    it('should validate script path', async () => {
      await expect(
        scriptTools.goto_script_line.execute({
          path: 'res://../../../etc/passwd.gd',
          line: 1,
        })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await scriptTools.goto_script_line.execute({
        path: 'res://scripts/player.gd',
        line: 25,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('script.goto_line', {
        path: 'res://scripts/player.gd',
        line: 25,
      });
    });
  });

  describe('get_breakpoints', () => {
    it('should accept empty parameters', () => {
      const params = scriptTools.get_breakpoints.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should accept optional path filter', () => {
      const params = scriptTools.get_breakpoints.parameters.parse({
        path: 'res://scripts/player.gd',
      });
      expect(params.path).toBe('res://scripts/player.gd');
    });

    it('should validate path when provided', async () => {
      await expect(
        scriptTools.get_breakpoints.execute({
          path: 'res://../../../etc/passwd.gd',
        })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method', async () => {
      await scriptTools.get_breakpoints.execute({});

      expect(mockSendRequest).toHaveBeenCalledWith('script.get_breakpoints', {});
    });
  });

  describe('get_script_methods', () => {
    it('should require path', () => {
      expect(() => scriptTools.get_script_methods.parameters.parse({})).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = scriptTools.get_script_methods.parameters.parse({
        path: 'res://scripts/enemy.gd',
        include_inherited: true,
      });
      expect(params.path).toBe('res://scripts/enemy.gd');
      expect(params.include_inherited).toBe(true);
    });

    it('should validate script path', async () => {
      await expect(
        scriptTools.get_script_methods.execute({
          path: 'res://scenes/main.tscn',
        })
      ).rejects.toThrow('not allowed');
    });

    it('should call sendRequest with correct method and params', async () => {
      await scriptTools.get_script_methods.execute({
        path: 'res://scripts/player.gd',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('script.get_methods', {
        path: 'res://scripts/player.gd',
      });
    });
  });

  describe('get_script_signals', () => {
    it('should require path', () => {
      expect(() => scriptTools.get_script_signals.parameters.parse({})).toThrow();
    });

    it('should accept valid path', () => {
      const params = scriptTools.get_script_signals.parameters.parse({
        path: 'res://scripts/game_manager.gd',
      });
      expect(params.path).toBe('res://scripts/game_manager.gd');
    });

    it('should validate script path', async () => {
      await expect(
        scriptTools.get_script_signals.execute({
          path: 'res://../../../etc/passwd.gd',
        })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await scriptTools.get_script_signals.execute({
        path: 'res://scripts/player.gd',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('script.get_signals', {
        path: 'res://scripts/player.gd',
      });
    });
  });
});
