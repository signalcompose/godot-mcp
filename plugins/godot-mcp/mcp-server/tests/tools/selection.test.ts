/**
 * Selection tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { selectionTools } from '../../src/tools/selection.js';

// Mock the godot-client module
const mockSendRequest = vi.fn().mockResolvedValue({ success: true });
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: mockSendRequest,
  })),
}));

describe('selectionTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('get_selected_nodes', () => {
    it('should have correct description', () => {
      expect(selectionTools.get_selected_nodes.description).toContain('selected nodes');
    });

    it('should accept empty parameters', () => {
      const params = selectionTools.get_selected_nodes.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await selectionTools.get_selected_nodes.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('selection.get_selected', {});
    });
  });

  describe('select_node', () => {
    it('should require node_path parameter', () => {
      expect(() => selectionTools.select_node.parameters.parse({})).toThrow();
    });

    it('should accept valid node_path', () => {
      const params = selectionTools.select_node.parameters.parse({
        node_path: 'Player/Sprite2D',
      });
      expect(params.node_path).toBe('Player/Sprite2D');
    });

    it('should validate node path', async () => {
      await expect(
        selectionTools.select_node.execute({
          node_path: 'Node\0Name',
        })
      ).rejects.toThrow('Invalid characters');
    });

    it('should call sendRequest with correct method and params', async () => {
      await selectionTools.select_node.execute({
        node_path: 'Player',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('selection.select', {
        node_path: 'Player',
      });
    });
  });

  describe('deselect_node', () => {
    it('should require node_path parameter', () => {
      expect(() => selectionTools.deselect_node.parameters.parse({})).toThrow();
    });

    it('should accept valid node_path', () => {
      const params = selectionTools.deselect_node.parameters.parse({
        node_path: 'Enemy/CollisionShape2D',
      });
      expect(params.node_path).toBe('Enemy/CollisionShape2D');
    });

    it('should validate node path', async () => {
      await expect(
        selectionTools.deselect_node.execute({
          node_path: 'Path\nWith\nNewlines',
        })
      ).rejects.toThrow('Invalid characters');
    });

    it('should call sendRequest with correct method and params', async () => {
      await selectionTools.deselect_node.execute({
        node_path: 'World/Enemy',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('selection.deselect', {
        node_path: 'World/Enemy',
      });
    });
  });

  describe('clear_selection', () => {
    it('should have correct description', () => {
      expect(selectionTools.clear_selection.description).toContain('Clear');
    });

    it('should accept empty parameters', () => {
      const params = selectionTools.clear_selection.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await selectionTools.clear_selection.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('selection.clear', {});
    });
  });
});
