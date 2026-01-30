/**
 * Project tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { projectTools } from '../../src/tools/project.js';

// Mock the godot-client module
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: vi.fn().mockResolvedValue({ success: true }),
  })),
}));

describe('projectTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('get_project_info', () => {
    it('should have correct description', () => {
      expect(projectTools.get_project_info.description).toContain('project');
    });

    it('should accept no parameters', () => {
      const params = projectTools.get_project_info.parameters.parse({});
      expect(params).toEqual({});
    });
  });

  describe('list_resources', () => {
    it('should have correct description', () => {
      expect(projectTools.list_resources.description).toContain('resources');
    });

    it('should accept empty parameters', () => {
      const params = projectTools.list_resources.parameters.parse({});
      expect(params.type).toBeUndefined();
      expect(params.path).toBeUndefined();
    });

    it('should accept type filter', () => {
      const params = projectTools.list_resources.parameters.parse({ type: 'tscn' });
      expect(params.type).toBe('tscn');
    });

    it('should accept path filter', () => {
      const params = projectTools.list_resources.parameters.parse({ path: 'res://scenes/' });
      expect(params.path).toBe('res://scenes/');
    });

    it('should validate path if provided', async () => {
      await expect(projectTools.list_resources.execute({ path: '../../../etc' })).rejects.toThrow(
        'res://'
      );
    });

    it('should reject path traversal', async () => {
      await expect(
        projectTools.list_resources.execute({ path: 'res://../../../etc' })
      ).rejects.toThrow('traversal');
    });

    it('should accept valid res:// path', async () => {
      await expect(
        projectTools.list_resources.execute({ path: 'res://scenes/' })
      ).resolves.toBeDefined();
    });
  });

  describe('get_project_settings', () => {
    it('should have correct description', () => {
      expect(projectTools.get_project_settings.description).toContain('settings');
    });

    it('should accept empty parameters', () => {
      const params = projectTools.get_project_settings.parameters.parse({});
      expect(params.category).toBeUndefined();
    });

    it('should accept category filter', () => {
      const params = projectTools.get_project_settings.parameters.parse({
        category: 'application',
      });
      expect(params.category).toBe('application');
    });
  });
});
