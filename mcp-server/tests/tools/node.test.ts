/**
 * Node tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { nodeTools } from '../../src/tools/node.js';

// Mock the godot-client module
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: vi.fn().mockResolvedValue({ success: true }),
  })),
}));

describe('nodeTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('add_node', () => {
    it('should require all mandatory parameters', () => {
      expect(() => nodeTools.add_node.parameters.parse({})).toThrow();
      expect(() => nodeTools.add_node.parameters.parse({ parent_path: '.' })).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = nodeTools.add_node.parameters.parse({
        parent_path: 'Player',
        node_type: 'Sprite2D',
        node_name: 'Sprite',
      });
      expect(params.parent_path).toBe('Player');
      expect(params.node_type).toBe('Sprite2D');
      expect(params.node_name).toBe('Sprite');
    });

    it('should accept optional properties', () => {
      const params = nodeTools.add_node.parameters.parse({
        parent_path: '.',
        node_type: 'Node2D',
        node_name: 'Child',
        properties: { position: { x: 100, y: 200 } },
      });
      expect(params.properties).toEqual({ position: { x: 100, y: 200 } });
    });

    it('should validate parent path', async () => {
      await expect(
        nodeTools.add_node.execute({
          parent_path: 'Node\0Name',
          node_type: 'Node2D',
          node_name: 'Test',
        })
      ).rejects.toThrow('Invalid characters');
    });

    it('should validate node name', async () => {
      await expect(
        nodeTools.add_node.execute({
          parent_path: 'Parent',
          node_type: 'Node2D',
          node_name: 'Bad\nName',
        })
      ).rejects.toThrow('Invalid characters');
    });

    it('should validate node type', async () => {
      await expect(
        nodeTools.add_node.execute({
          parent_path: 'Parent',
          node_type: 'Bad-Type',
          node_name: 'Test',
        })
      ).rejects.toThrow('Invalid node type');
    });
  });

  describe('modify_node', () => {
    it('should require node_path and properties', () => {
      expect(() => nodeTools.modify_node.parameters.parse({})).toThrow();
      expect(() => nodeTools.modify_node.parameters.parse({ node_path: 'Player' })).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = nodeTools.modify_node.parameters.parse({
        node_path: 'Player/Sprite2D',
        properties: { visible: false, modulate: { r: 1, g: 0, b: 0, a: 1 } },
      });
      expect(params.node_path).toBe('Player/Sprite2D');
      expect(params.properties).toHaveProperty('visible');
    });

    it('should validate node path', async () => {
      await expect(
        nodeTools.modify_node.execute({
          node_path: 'Path\0With\0Nulls',
          properties: {},
        })
      ).rejects.toThrow('Invalid characters');
    });
  });

  describe('delete_node', () => {
    it('should require node_path', () => {
      expect(() => nodeTools.delete_node.parameters.parse({})).toThrow();
    });

    it('should validate node path', async () => {
      await expect(nodeTools.delete_node.execute({ node_path: 'A'.repeat(1001) })).rejects.toThrow(
        'too long'
      );
    });
  });

  describe('get_node_info', () => {
    it('should require node_path', () => {
      expect(() => nodeTools.get_node_info.parameters.parse({})).toThrow();
    });

    it('should accept include_children option', () => {
      const params = nodeTools.get_node_info.parameters.parse({
        node_path: 'Player',
        include_children: true,
      });
      expect(params.include_children).toBe(true);
    });
  });

  describe('rename_node', () => {
    it('should require node_path and new_name', () => {
      expect(() => nodeTools.rename_node.parameters.parse({})).toThrow();
      expect(() => nodeTools.rename_node.parameters.parse({ node_path: 'Player' })).toThrow();
    });

    it('should validate new name', async () => {
      await expect(
        nodeTools.rename_node.execute({
          node_path: 'OldName',
          new_name: 'New\rName',
        })
      ).rejects.toThrow('Invalid characters');
    });
  });

  describe('reparent_node', () => {
    it('should require node_path and new_parent_path', () => {
      expect(() => nodeTools.reparent_node.parameters.parse({})).toThrow();
    });

    it('should validate both paths', async () => {
      await expect(
        nodeTools.reparent_node.execute({
          node_path: 'Valid',
          new_parent_path: 'Parent\nPath',
        })
      ).rejects.toThrow('Invalid characters');
    });
  });

  describe('connect_signal', () => {
    it('should require all parameters', () => {
      expect(() => nodeTools.connect_signal.parameters.parse({})).toThrow();
    });

    it('should accept valid signal connection', () => {
      const params = nodeTools.connect_signal.parameters.parse({
        source_path: 'Button',
        signal_name: 'pressed',
        target_path: '.',
        method_name: '_on_button_pressed',
      });
      expect(params.signal_name).toBe('pressed');
      expect(params.method_name).toBe('_on_button_pressed');
    });

    it('should validate source and target paths', async () => {
      await expect(
        nodeTools.connect_signal.execute({
          source_path: 'Source\0Path',
          signal_name: 'signal',
          target_path: 'Target',
          method_name: 'method',
        })
      ).rejects.toThrow('Invalid characters');
    });

    it('should validate signal name', async () => {
      await expect(
        nodeTools.connect_signal.execute({
          source_path: 'Button',
          signal_name: 'bad-signal',
          target_path: '.',
          method_name: '_on_button',
        })
      ).rejects.toThrow('Invalid signal name');
    });

    it('should validate method name', async () => {
      await expect(
        nodeTools.connect_signal.execute({
          source_path: 'Button',
          signal_name: 'pressed',
          target_path: '.',
          method_name: 'bad method',
        })
      ).rejects.toThrow('Invalid method name');
    });
  });

  describe('attach_script', () => {
    it('should require node_path and script_path', () => {
      expect(() => nodeTools.attach_script.parameters.parse({})).toThrow();
    });

    it('should validate node path', async () => {
      await expect(
        nodeTools.attach_script.execute({
          node_path: 'Node\nName',
          script_path: 'res://scripts/player.gd',
        })
      ).rejects.toThrow('Invalid characters');
    });

    it('should validate script path', async () => {
      await expect(
        nodeTools.attach_script.execute({
          node_path: 'Player',
          script_path: 'res://scenes/main.tscn',
        })
      ).rejects.toThrow('not allowed');
    });

    it('should reject path traversal in script path', async () => {
      await expect(
        nodeTools.attach_script.execute({
          node_path: 'Player',
          script_path: 'res://../../../etc/passwd.gd',
        })
      ).rejects.toThrow('traversal');
    });
  });
});
