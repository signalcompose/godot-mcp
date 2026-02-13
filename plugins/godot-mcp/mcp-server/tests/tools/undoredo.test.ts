/**
 * Undo/Redo tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { undoredoTools } from '../../src/tools/undoredo.js';

// Mock the godot-client module
const mockSendRequest = vi.fn().mockResolvedValue({ success: true });
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    sendRequest: mockSendRequest,
  })),
}));

describe('undoredoTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('undo_action', () => {
    it('should have correct description', () => {
      expect(undoredoTools.undo_action.description).toContain('Undo');
    });

    it('should accept empty parameters', () => {
      const params = undoredoTools.undo_action.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await undoredoTools.undo_action.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('undoredo.undo', {});
    });
  });

  describe('redo_action', () => {
    it('should have correct description', () => {
      expect(undoredoTools.redo_action.description).toContain('Redo');
    });

    it('should accept empty parameters', () => {
      const params = undoredoTools.redo_action.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await undoredoTools.redo_action.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('undoredo.redo', {});
    });
  });

  describe('get_undo_history', () => {
    it('should have correct description', () => {
      expect(undoredoTools.get_undo_history.description).toContain('history');
    });

    it('should accept empty parameters', () => {
      const params = undoredoTools.get_undo_history.parameters.parse({});
      expect(params).toEqual({});
    });

    it('should call sendRequest with correct method', async () => {
      await undoredoTools.get_undo_history.execute();

      expect(mockSendRequest).toHaveBeenCalledWith('undoredo.get_history', {});
    });
  });

  describe('clear_undo_history', () => {
    it('should require confirm parameter', () => {
      expect(() => undoredoTools.clear_undo_history.parameters.parse({})).toThrow();
    });

    it('should accept confirm parameter', () => {
      const params = undoredoTools.clear_undo_history.parameters.parse({
        confirm: true,
      });
      expect(params.confirm).toBe(true);
    });

    it('should return error if confirm is false', async () => {
      const result = await undoredoTools.clear_undo_history.execute({
        confirm: false,
      });

      expect(result).toHaveProperty('error');
      expect(mockSendRequest).not.toHaveBeenCalled();
    });

    it('should call sendRequest when confirm is true', async () => {
      await undoredoTools.clear_undo_history.execute({
        confirm: true,
      });

      expect(mockSendRequest).toHaveBeenCalledWith('undoredo.clear_history', {
        confirm: true,
      });
    });
  });
});
