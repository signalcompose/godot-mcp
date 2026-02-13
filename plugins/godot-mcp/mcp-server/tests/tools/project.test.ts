/**
 * Project tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { projectTools } from '../../src/tools/project.js';

// Mock the godot-client module
const mockSendRequest = vi.fn().mockResolvedValue({ success: true });
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: mockSendRequest,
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

  describe('save_all_scenes', () => {
    it('should have correct description', () => {
      expect(projectTools.save_all_scenes.description).toContain('Save');
    });

    it('should accept empty parameters', () => {
      const params = projectTools.save_all_scenes.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await projectTools.save_all_scenes.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('project.save_all_scenes', {});
    });
  });

  describe('select_node_in_editor', () => {
    it('should require node_path', () => {
      expect(() => projectTools.select_node_in_editor.parameters.parse({})).toThrow();
    });

    it('should accept valid node_path', () => {
      const params = projectTools.select_node_in_editor.parameters.parse({
        node_path: 'Player/Sprite2D',
      });
      expect(params.node_path).toBe('Player/Sprite2D');
    });

    it('should validate node path', async () => {
      await expect(
        projectTools.select_node_in_editor.execute({
          node_path: 'Node\0Path',
        })
      ).rejects.toThrow('Invalid characters');
    });

    it('should call sendRequest with correct method and params', async () => {
      await projectTools.select_node_in_editor.execute({
        node_path: 'Player',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('project.select_node_in_editor', {
        node_path: 'Player',
      });
    });
  });

  describe('reload_scene_from_disk', () => {
    it('should require path', () => {
      expect(() => projectTools.reload_scene_from_disk.parameters.parse({})).toThrow();
    });

    it('should accept valid path', () => {
      const params = projectTools.reload_scene_from_disk.parameters.parse({
        path: 'res://scenes/main.tscn',
      });
      expect(params.path).toBe('res://scenes/main.tscn');
    });

    it('should validate resource path', async () => {
      await expect(
        projectTools.reload_scene_from_disk.execute({
          path: 'res://../../../etc/passwd',
        })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await projectTools.reload_scene_from_disk.execute({
        path: 'res://scenes/level1.tscn',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('project.reload_scene_from_disk', {
        path: 'res://scenes/level1.tscn',
      });
    });
  });

  describe('get_editor_setting', () => {
    it('should require setting', () => {
      expect(() => projectTools.get_editor_setting.parameters.parse({})).toThrow();
    });

    it('should accept valid setting', () => {
      const params = projectTools.get_editor_setting.parameters.parse({
        setting: 'interface/editor/editor_language',
      });
      expect(params.setting).toBe('interface/editor/editor_language');
    });

    it('should call sendRequest with correct method and params', async () => {
      await projectTools.get_editor_setting.execute({
        setting: 'interface/editor/code_font_size',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('project.get_editor_setting', {
        setting: 'interface/editor/code_font_size',
      });
    });
  });

  describe('set_editor_setting', () => {
    it('should require setting and value', () => {
      expect(() => projectTools.set_editor_setting.parameters.parse({})).toThrow();
      // Note: z.unknown() allows undefined, so only setting is required
    });

    it('should accept valid parameters', () => {
      const params = projectTools.set_editor_setting.parameters.parse({
        setting: 'interface/editor/code_font_size',
        value: 14,
      });
      expect(params.setting).toBe('interface/editor/code_font_size');
      expect(params.value).toBe(14);
    });

    it('should call sendRequest with correct method and params', async () => {
      await projectTools.set_editor_setting.execute({
        setting: 'interface/editor/code_font_size',
        value: 16,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('project.set_editor_setting', {
        setting: 'interface/editor/code_font_size',
        value: 16,
      });
    });
  });

  describe('get_input_actions', () => {
    it('should have correct description', () => {
      expect(projectTools.get_input_actions.description).toContain('input actions');
    });

    it('should accept empty parameters', () => {
      const params = projectTools.get_input_actions.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await projectTools.get_input_actions.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('project.get_input_actions', {});
    });
  });

  describe('add_input_action', () => {
    it('should require action_name', () => {
      expect(() => projectTools.add_input_action.parameters.parse({})).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = projectTools.add_input_action.parameters.parse({
        action_name: 'jump',
        deadzone: 0.3,
      });
      expect(params.action_name).toBe('jump');
      expect(params.deadzone).toBe(0.3);
    });

    it('should reject invalid deadzone', () => {
      expect(() =>
        projectTools.add_input_action.parameters.parse({
          action_name: 'jump',
          deadzone: 1.5,
        })
      ).toThrow();
    });

    it('should validate action name', async () => {
      await expect(
        projectTools.add_input_action.execute({
          action_name: 'bad-action-name',
        })
      ).rejects.toThrow('Invalid action name');
    });

    it('should call sendRequest with correct method and params', async () => {
      await projectTools.add_input_action.execute({
        action_name: 'move_left',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('project.add_input_action', {
        action_name: 'move_left',
      });
    });
  });
});
