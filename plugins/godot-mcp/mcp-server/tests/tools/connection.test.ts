/**
 * Connection tools tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { connectionTools } from '../../src/tools/connection.js';

// Mock the godot-client module
vi.mock('../../src/godot-client.js', () => ({
  getGodotClient: vi.fn(() => ({
    connect: vi.fn().mockResolvedValue(undefined),
    isConnected: vi.fn().mockReturnValue(true),
    sendRequest: vi.fn().mockResolvedValue({ success: true }),
  })),
}));

describe('connectionTools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('godot_connect', () => {
    it('should have correct description', () => {
      expect(connectionTools.godot_connect.description).toContain('Connect');
    });

    it('should accept no parameters', () => {
      const params = connectionTools.godot_connect.parameters.parse({});
      expect(params).toEqual({});
    });
  });

  describe('godot_status', () => {
    it('should have correct description', () => {
      expect(connectionTools.godot_status.description).toContain('status');
    });

    it('should accept no parameters', () => {
      const params = connectionTools.godot_status.parameters.parse({});
      expect(params).toEqual({});
    });
  });

  describe('godot_ping', () => {
    it('should have correct description', () => {
      expect(connectionTools.godot_ping.description.toLowerCase()).toContain('ping');
    });

    it('should accept no parameters', () => {
      const params = connectionTools.godot_ping.parameters.parse({});
      expect(params).toEqual({});
    });
  });
});
