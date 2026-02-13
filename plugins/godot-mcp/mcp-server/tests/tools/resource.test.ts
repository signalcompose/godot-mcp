/**
 * Resource tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { resourceTools } from '../../src/tools/resource.js';

// Mock the godot-client module
const mockSendRequest = vi.fn().mockResolvedValue({ success: true });
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: mockSendRequest,
  })),
}));

describe('resourceTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('resource_exists', () => {
    it('should have correct description', () => {
      expect(resourceTools.resource_exists.description).toContain('exists');
    });

    it('should require path parameter', () => {
      expect(() => resourceTools.resource_exists.parameters.parse({})).toThrow();
    });

    it('should accept valid path', () => {
      const params = resourceTools.resource_exists.parameters.parse({
        path: 'res://icon.svg',
      });
      expect(params.path).toBe('res://icon.svg');
    });

    it('should accept optional type_hint', () => {
      const params = resourceTools.resource_exists.parameters.parse({
        path: 'res://icon.svg',
        type_hint: 'Texture2D',
      });
      expect(params.type_hint).toBe('Texture2D');
    });

    it('should validate resource path', async () => {
      await expect(
        resourceTools.resource_exists.execute({
          path: 'res://../../../etc/passwd',
        })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await resourceTools.resource_exists.execute({
        path: 'res://icon.svg',
        type_hint: 'Texture2D',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('resource.exists', {
        path: 'res://icon.svg',
        type_hint: 'Texture2D',
      });
    });
  });

  describe('get_resource_preview', () => {
    it('should have correct description', () => {
      expect(resourceTools.get_resource_preview.description).toContain('preview');
    });

    it('should require path parameter', () => {
      expect(() => resourceTools.get_resource_preview.parameters.parse({})).toThrow();
    });

    it('should accept valid path', () => {
      const params = resourceTools.get_resource_preview.parameters.parse({
        path: 'res://textures/player.png',
      });
      expect(params.path).toBe('res://textures/player.png');
    });

    it('should validate resource path', async () => {
      await expect(
        resourceTools.get_resource_preview.execute({
          path: 'res://../../../etc/passwd',
        })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await resourceTools.get_resource_preview.execute({
        path: 'res://icon.svg',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('resource.get_preview', {
        path: 'res://icon.svg',
      });
    });
  });

  describe('check_resource_invalidation', () => {
    it('should have correct description', () => {
      expect(resourceTools.check_resource_invalidation.description).toContain('preview');
    });

    it('should require path parameter', () => {
      expect(() => resourceTools.check_resource_invalidation.parameters.parse({})).toThrow();
    });

    it('should accept valid path', () => {
      const params = resourceTools.check_resource_invalidation.parameters.parse({
        path: 'res://scenes/main.tscn',
      });
      expect(params.path).toBe('res://scenes/main.tscn');
    });

    it('should validate resource path', async () => {
      await expect(
        resourceTools.check_resource_invalidation.execute({
          path: 'res://../../../etc/passwd',
        })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await resourceTools.check_resource_invalidation.execute({
        path: 'res://textures/icon.png',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('resource.check_invalidation', {
        path: 'res://textures/icon.png',
      });
    });
  });
});
