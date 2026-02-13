/**
 * ClassDB tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { classdbTools } from '../../src/tools/classdb.js';

// Mock the godot-client module
const mockSendRequest = vi.fn().mockResolvedValue({ success: true });
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: mockSendRequest,
  })),
}));

describe('classdbTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('get_class_list', () => {
    it('should have correct description', () => {
      expect(classdbTools.get_class_list.description).toContain('registered classes');
    });

    it('should accept empty parameters', () => {
      const params = classdbTools.get_class_list.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should accept optional filter', () => {
      const params = classdbTools.get_class_list.parameters.parse({
        filter: 'Node',
      });
      expect(params.filter).toBe('Node');
    });

    it('should call sendRequest with correct method', async () => {
      await classdbTools.get_class_list.execute({ filter: 'Node2D' });

      expect(mockSendRequest).toHaveBeenCalledWith('classdb.get_class_list', {
        filter: 'Node2D',
      });
    });
  });

  describe('get_class_hierarchy', () => {
    it('should require class_name parameter', () => {
      expect(() => classdbTools.get_class_hierarchy.parameters.parse({})).toThrow();
    });

    it('should accept valid class_name', () => {
      const params = classdbTools.get_class_hierarchy.parameters.parse({
        class_name: 'Sprite2D',
      });
      expect(params.class_name).toBe('Sprite2D');
    });

    it('should validate class name', async () => {
      await expect(
        classdbTools.get_class_hierarchy.execute({
          class_name: 'Bad-Class-Name',
        })
      ).rejects.toThrow('Invalid class name');
    });

    it('should call sendRequest with correct method and params', async () => {
      await classdbTools.get_class_hierarchy.execute({
        class_name: 'Node2D',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('classdb.get_class_hierarchy', {
        class_name: 'Node2D',
      });
    });
  });

  describe('get_class_info', () => {
    it('should require class_name parameter', () => {
      expect(() => classdbTools.get_class_info.parameters.parse({})).toThrow();
    });

    it('should accept valid class_name with options', () => {
      const params = classdbTools.get_class_info.parameters.parse({
        class_name: 'CharacterBody2D',
        include_methods: true,
        include_properties: true,
        include_signals: false,
      });
      expect(params.class_name).toBe('CharacterBody2D');
      expect(params.include_methods).toBe(true);
      expect(params.include_signals).toBe(false);
    });

    it('should validate class name', async () => {
      await expect(
        classdbTools.get_class_info.execute({
          class_name: 'Invalid Class Name',
        })
      ).rejects.toThrow('Invalid class name');
    });

    it('should call sendRequest with correct method and params', async () => {
      await classdbTools.get_class_info.execute({
        class_name: 'Node',
        include_methods: true,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('classdb.get_class_info', {
        class_name: 'Node',
        include_methods: true,
      });
    });
  });

  describe('get_inherited_classes', () => {
    it('should require class_name parameter', () => {
      expect(() => classdbTools.get_inherited_classes.parameters.parse({})).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = classdbTools.get_inherited_classes.parameters.parse({
        class_name: 'Control',
        direct_only: true,
      });
      expect(params.class_name).toBe('Control');
      expect(params.direct_only).toBe(true);
    });

    it('should validate class name', async () => {
      await expect(
        classdbTools.get_inherited_classes.execute({
          class_name: 'Not A Valid Class',
        })
      ).rejects.toThrow('Invalid class name');
    });

    it('should call sendRequest with correct method and params', async () => {
      await classdbTools.get_inherited_classes.execute({
        class_name: 'Node2D',
        direct_only: false,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('classdb.get_inherited_classes', {
        class_name: 'Node2D',
        direct_only: false,
      });
    });
  });
});
