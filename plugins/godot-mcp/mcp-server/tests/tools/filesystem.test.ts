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

  describe('create_directory', () => {
    it('should require path', () => {
      expect(() => filesystemTools.create_directory.parameters.parse({})).toThrow();
    });

    it('should accept valid path', () => {
      const params = filesystemTools.create_directory.parameters.parse({
        path: 'res://new_folder',
      });
      expect(params.path).toBe('res://new_folder');
    });

    it('should validate resource path', async () => {
      await expect(
        filesystemTools.create_directory.execute({ path: 'res://../../../tmp' })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await filesystemTools.create_directory.execute({ path: 'res://scenes/levels' });

      expect(mockSendRequest).toHaveBeenCalledWith('filesystem.create_directory', {
        path: 'res://scenes/levels',
      });
    });
  });

  describe('delete_file', () => {
    it('should require path', () => {
      expect(() => filesystemTools.delete_file.parameters.parse({})).toThrow();
    });

    it('should accept valid path', () => {
      const params = filesystemTools.delete_file.parameters.parse({
        path: 'res://old_file.gd',
      });
      expect(params.path).toBe('res://old_file.gd');
    });

    it('should accept optional recursive parameter', () => {
      const params = filesystemTools.delete_file.parameters.parse({
        path: 'res://test_dir',
        recursive: true,
      });
      expect(params.path).toBe('res://test_dir');
      expect(params.recursive).toBe(true);
    });

    it('should default recursive to undefined when not provided', () => {
      const params = filesystemTools.delete_file.parameters.parse({
        path: 'res://old_file.gd',
      });
      expect(params.recursive).toBeUndefined();
    });

    it('should validate resource path', async () => {
      await expect(
        filesystemTools.delete_file.execute({ path: 'res://../../../etc/passwd' })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await filesystemTools.delete_file.execute({ path: 'res://temp/test.gd' });

      expect(mockSendRequest).toHaveBeenCalledWith('filesystem.delete_file', {
        path: 'res://temp/test.gd',
      });
    });

    it('should pass recursive param to sendRequest', async () => {
      await filesystemTools.delete_file.execute({ path: 'res://test_dir', recursive: true });

      expect(mockSendRequest).toHaveBeenCalledWith('filesystem.delete_file', {
        path: 'res://test_dir',
        recursive: true,
      });
    });
  });

  describe('rename_file', () => {
    it('should require path and new_name', () => {
      expect(() => filesystemTools.rename_file.parameters.parse({})).toThrow();
      expect(() =>
        filesystemTools.rename_file.parameters.parse({ path: 'res://file.gd' })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = filesystemTools.rename_file.parameters.parse({
        path: 'res://scripts/old.gd',
        new_name: 'new.gd',
      });
      expect(params.path).toBe('res://scripts/old.gd');
      expect(params.new_name).toBe('new.gd');
    });

    it('should call sendRequest with correct method and params', async () => {
      await filesystemTools.rename_file.execute({
        path: 'res://scripts/player.gd',
        new_name: 'hero.gd',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('filesystem.rename_file', {
        path: 'res://scripts/player.gd',
        new_name: 'hero.gd',
      });
    });
  });

  describe('move_file', () => {
    it('should require source and destination', () => {
      expect(() => filesystemTools.move_file.parameters.parse({})).toThrow();
      expect(() =>
        filesystemTools.move_file.parameters.parse({ source: 'res://file.gd' })
      ).toThrow();
    });

    it('should accept valid parameters', () => {
      const params = filesystemTools.move_file.parameters.parse({
        source: 'res://scripts/player.gd',
        destination: 'res://characters/player.gd',
      });
      expect(params.source).toBe('res://scripts/player.gd');
      expect(params.destination).toBe('res://characters/player.gd');
    });

    it('should validate source path', async () => {
      await expect(
        filesystemTools.move_file.execute({
          source: 'res://../../../etc/passwd',
          destination: 'res://output.txt',
        })
      ).rejects.toThrow('traversal');
    });

    it('should validate destination path', async () => {
      await expect(
        filesystemTools.move_file.execute({
          source: 'res://file.gd',
          destination: 'res://../../../etc/passwd',
        })
      ).rejects.toThrow('traversal');
    });

    it('should call sendRequest with correct method and params', async () => {
      await filesystemTools.move_file.execute({
        source: 'res://old/file.gd',
        destination: 'res://new/file.gd',
      });

      expect(mockSendRequest).toHaveBeenCalledWith('filesystem.move_file', {
        source: 'res://old/file.gd',
        destination: 'res://new/file.gd',
      });
    });
  });
});
