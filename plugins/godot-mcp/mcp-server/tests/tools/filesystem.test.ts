/**
 * FileSystem tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { filesystemTools } from '../../src/tools/filesystem.js';

// Mock the godot-client module
const mockSendRequest = vi.fn().mockResolvedValue({ success: true });
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: mockSendRequest,
  })),
}));

describe('filesystemTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('scan_filesystem', () => {
    it('should have correct description', () => {
      expect(filesystemTools.scan_filesystem.description).toContain('Scan');
    });

    it('should accept empty parameters', () => {
      const params = filesystemTools.scan_filesystem.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await filesystemTools.scan_filesystem.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('filesystem.scan', {});
    });
  });

  describe('reimport_files', () => {
    it('should require paths array', () => {
      expect(() => filesystemTools.reimport_files.parameters.parse({})).toThrow();
    });

    it('should require at least one path', () => {
      expect(() => filesystemTools.reimport_files.parameters.parse({ paths: [] })).toThrow();
    });

    it('should accept valid paths array', () => {
      const params = filesystemTools.reimport_files.parameters.parse({
        paths: ['res://textures/icon.png', 'res://audio/music.ogg'],
      });
      expect(params.paths).toHaveLength(2);
    });

    it('should validate resource paths', async () => {
      await expect(
        filesystemTools.reimport_files.execute({
          paths: ['res://../../../etc/passwd'],
        })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await filesystemTools.reimport_files.execute({
        paths: ['res://icon.svg'],
      });

      expect(mockSendRequest).toHaveBeenCalledWith('filesystem.reimport', {
        paths: ['res://icon.svg'],
      });
    });
  });

  describe('get_file_type', () => {
    it('should require path parameter', () => {
      expect(() => filesystemTools.get_file_type.parameters.parse({})).toThrow();
    });

    it('should accept valid path', () => {
      const params = filesystemTools.get_file_type.parameters.parse({
        path: 'res://scenes/main.tscn',
      });
      expect(params.path).toBe('res://scenes/main.tscn');
    });

    it('should validate resource path', async () => {
      await expect(
        filesystemTools.get_file_type.execute({
          path: 'res://../../../etc/passwd',
        })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await filesystemTools.get_file_type.execute({
        path: 'res://icon.svg',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('filesystem.get_file_type', {
        path: 'res://icon.svg',
      });
    });
  });

  describe('update_file', () => {
    it('should require path parameter', () => {
      expect(() => filesystemTools.update_file.parameters.parse({})).toThrow();
    });

    it('should accept valid path', () => {
      const params = filesystemTools.update_file.parameters.parse({
        path: 'res://scripts/player.gd',
      });
      expect(params.path).toBe('res://scripts/player.gd');
    });

    it('should validate resource path', async () => {
      await expect(
        filesystemTools.update_file.execute({
          path: 'res://../../../etc/passwd',
        })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await filesystemTools.update_file.execute({
        path: 'res://scripts/enemy.gd',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('filesystem.update_file', {
        path: 'res://scripts/enemy.gd',
      });
    });
  });
});
