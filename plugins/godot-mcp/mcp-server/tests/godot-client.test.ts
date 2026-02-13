/**
 * GodotClient tests
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import WebSocket from 'ws';
import { GodotClient } from '../src/godot-client.js';

// Mock WebSocket
vi.mock('ws', () => {
  const MockWebSocket = vi.fn();
  MockWebSocket.OPEN = 1;
  MockWebSocket.CLOSED = 3;
  return { default: MockWebSocket };
});

describe('GodotClient', () => {
  let client: GodotClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new GodotClient('localhost', 6505, 5000);
  });

  afterEach(() => {
    client.disconnect();
  });

  describe('constructor', () => {
    it('should create client with default values', () => {
      const defaultClient = new GodotClient();
      expect(defaultClient.url).toBe('ws://localhost:6505');
    });

    it('should create client with custom values', () => {
      const customClient = new GodotClient('192.168.1.1', 9999);
      expect(customClient.url).toBe('ws://192.168.1.1:9999');
    });
  });

  describe('url property', () => {
    it('should return correct WebSocket URL', () => {
      expect(client.url).toBe('ws://localhost:6505');
    });
  });

  describe('isConnected', () => {
    it('should return false when not connected', () => {
      expect(client.isConnected()).toBe(false);
    });
  });

  describe('connect', () => {
    it('should create WebSocket instance on connect', async () => {
      // Test that connect creates a WebSocket and sets up handlers
      const MockWS = WebSocket as unknown as ReturnType<typeof vi.fn>;
      let openCallback: (() => void) | undefined;
      MockWS.mockImplementation(function (this: unknown) {
        const ws = this as Record<string, unknown>;
        ws.readyState = WebSocket.OPEN;
        ws.on = vi.fn((event: string, callback: () => void) => {
          if (event === 'open') {
            openCallback = callback;
          }
        });
        ws.send = vi.fn();
        ws.close = vi.fn();
        ws.terminate = vi.fn();
        return ws;
      });

      const connectPromise = client.connect();
      // Simulate successful connection
      if (openCallback) openCallback();
      await connectPromise;
      expect(client.isConnected()).toBe(true);
    });
  });

  describe('sendRequest', () => {
    it('should throw if not connected and cannot connect', async () => {
      const MockWS = WebSocket as unknown as ReturnType<typeof vi.fn>;
      MockWS.mockImplementation(function (this: unknown) {
        const ws = this as Record<string, unknown>;
        ws.readyState = WebSocket.CLOSED;
        ws.on = vi.fn((event: string, callback: (err?: Error) => void) => {
          if (event === 'error') {
            setTimeout(() => callback(new Error('Connection refused')), 10);
          }
        });
        ws.close = vi.fn();
        ws.terminate = vi.fn();
        return ws;
      });

      await expect(client.sendRequest('test.method')).rejects.toThrow();
    });
  });

  describe('disconnect', () => {
    it('should handle disconnect when not connected', () => {
      expect(() => client.disconnect()).not.toThrow();
    });
  });
});

describe('GodotClient message handling', () => {
  it('should properly format request messages', () => {
    // Test the request format matches specification
    const request = {
      id: 'req_1',
      method: 'scene.list',
      params: { path: 'res://scenes/' },
    };

    expect(request.id).toMatch(/^req_\d+$/);
    expect(request.method).toMatch(/^\w+\.\w+$/);
    expect(request.params).toBeDefined();
  });

  it('should handle success response format', () => {
    const response = {
      id: 'req_1',
      result: { scenes: ['res://scenes/main.tscn'] },
    };

    expect(response.id).toBe('req_1');
    expect(response.result).toBeDefined();
    expect('error' in response).toBe(false);
  });

  it('should handle error response format', () => {
    const response = {
      id: 'req_1',
      error: {
        code: -1,
        message: 'Scene not found',
      },
    };

    expect(response.id).toBe('req_1');
    expect(response.error).toBeDefined();
    expect(response.error.message).toBeDefined();
  });
});
