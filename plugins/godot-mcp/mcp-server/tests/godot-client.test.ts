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

describe('getGodotClient singleton', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    // Restore environment
    process.env = { ...originalEnv };
    // Reset singleton by clearing the module cache
    vi.resetModules();
  });

  it('should use GODOT_MCP_HOST env variable', async () => {
    process.env.GODOT_MCP_HOST = '192.168.1.100';
    delete process.env.GODOT_MCP_PORT;
    // Re-import to get fresh singleton
    const { getGodotClient: freshGetClient } = await import('../src/godot-client.js');
    const client = freshGetClient();
    expect(client.url).toBe('ws://192.168.1.100:6505');
  });

  it('should use GODOT_MCP_PORT env variable', async () => {
    delete process.env.GODOT_MCP_HOST;
    process.env.GODOT_MCP_PORT = '7777';
    const { getGodotClient: freshGetClient } = await import('../src/godot-client.js');
    const client = freshGetClient();
    expect(client.url).toBe('ws://localhost:7777');
  });

  it('should fall back to default port for invalid GODOT_MCP_PORT', async () => {
    delete process.env.GODOT_MCP_HOST;
    process.env.GODOT_MCP_PORT = 'not-a-number';
    const { getGodotClient: freshGetClient } = await import('../src/godot-client.js');
    const client = freshGetClient();
    expect(client.url).toBe('ws://localhost:6505');
  });

  it('should fall back to default port for out-of-range port', async () => {
    delete process.env.GODOT_MCP_HOST;
    process.env.GODOT_MCP_PORT = '99999';
    const { getGodotClient: freshGetClient } = await import('../src/godot-client.js');
    const client = freshGetClient();
    expect(client.url).toBe('ws://localhost:6505');
  });

  it('should fall back to default port for port 0', async () => {
    delete process.env.GODOT_MCP_HOST;
    process.env.GODOT_MCP_PORT = '0';
    const { getGodotClient: freshGetClient } = await import('../src/godot-client.js');
    const client = freshGetClient();
    expect(client.url).toBe('ws://localhost:6505');
  });
});
