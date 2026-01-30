/**
 * Theme tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { themeTools } from '../../src/tools/theme.js';

// Mock the godot-client module
const mockSendRequest = vi.fn().mockResolvedValue({ success: true });
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: mockSendRequest,
  })),
}));

describe('themeTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('get_editor_theme', () => {
    it('should have correct description', () => {
      expect(themeTools.get_editor_theme.description).toContain('theme');
    });

    it('should accept empty parameters', () => {
      const params = themeTools.get_editor_theme.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await themeTools.get_editor_theme.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('theme.get_editor_theme', {});
    });
  });

  describe('get_theme_color', () => {
    it('should require color_name', () => {
      expect(() => themeTools.get_theme_color.parameters.parse({})).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = themeTools.get_theme_color.parameters.parse({
        color_name: 'accent_color',
        node_type: 'Editor',
      });
      expect(params.color_name).toBe('accent_color');
      expect(params.node_type).toBe('Editor');
    });

    it('should validate color name', async () => {
      await expect(
        themeTools.get_theme_color.execute({
          color_name: 'bad-color-name',
        })
      ).rejects.toThrow('Invalid color name');
    });

    it('should validate node type', async () => {
      await expect(
        themeTools.get_theme_color.execute({
          color_name: 'accent_color',
          node_type: 'bad-node-type',
        })
      ).rejects.toThrow('Invalid node type');
    });

    it('should call sendRequest with correct method and params', async () => {
      await themeTools.get_theme_color.execute({
        color_name: 'error_color',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('theme.get_color', {
        color_name: 'error_color',
      });
    });
  });

  describe('get_theme_icon', () => {
    it('should require icon_name', () => {
      expect(() => themeTools.get_theme_icon.parameters.parse({})).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = themeTools.get_theme_icon.parameters.parse({
        icon_name: 'Node',
        node_type: 'EditorIcons',
      });
      expect(params.icon_name).toBe('Node');
      expect(params.node_type).toBe('EditorIcons');
    });

    it('should validate icon name', async () => {
      await expect(
        themeTools.get_theme_icon.execute({
          icon_name: 'bad icon name',
        })
      ).rejects.toThrow('Invalid icon name');
    });

    it('should validate node type', async () => {
      await expect(
        themeTools.get_theme_icon.execute({
          icon_name: 'Node',
          node_type: 'bad node type',
        })
      ).rejects.toThrow('Invalid node type');
    });

    it('should call sendRequest with correct method and params', async () => {
      await themeTools.get_theme_icon.execute({
        icon_name: 'Script',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('theme.get_icon', {
        icon_name: 'Script',
      });
    });
  });
});
