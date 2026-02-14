/**
 * WebSocket client for communicating with Godot Editor
 */

import WebSocket from 'ws';
import { HttpProxyAgent } from 'http-proxy-agent';
import { GodotRequest, GodotResponse, isErrorResponse } from './types.js';

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
  timeout: NodeJS.Timeout;
}

export class GodotClient {
  private ws: WebSocket | null = null;
  private connected = false;
  private pendingRequests: Map<string, PendingRequest> = new Map();
  private requestId = 0;
  private reconnecting = false;

  constructor(
    private host: string = 'localhost',
    private port: number = 6505,
    private timeout: number = 30000
  ) {}

  /**
   * Get the WebSocket URL
   */
  get url(): string {
    return `ws://${this.host}:${this.port}`;
  }

  /**
   * Check if connected to Godot
   */
  isConnected(): boolean {
    return this.connected && this.ws?.readyState === WebSocket.OPEN;
  }

  /**
   * Connect to Godot WebSocket server
   */
  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    if (this.reconnecting) {
      // Wait for reconnection to complete with timeout
      await new Promise<void>((resolve, reject) => {
        const deadline = Date.now() + this.timeout;
        const check = () => {
          if (!this.reconnecting) {
            resolve();
          } else if (Date.now() > deadline) {
            reject(new Error('Timed out waiting for reconnection'));
          } else {
            setTimeout(check, 100);
          }
        };
        check();
      });
      return;
    }

    this.reconnecting = true;

    try {
      await this.attemptConnect();
    } finally {
      this.reconnecting = false;
    }
  }

  private attemptConnect(): Promise<void> {
    return new Promise((resolve, reject) => {
      console.error(`[GodotClient] Connecting to ${this.url}...`);

      const proxyUrl = process.env.HTTP_PROXY || process.env.http_proxy;
      const wsOptions: WebSocket.ClientOptions = {
        handshakeTimeout: 10000,
        perMessageDeflate: false,
      };
      if (proxyUrl) {
        const sanitizedUrl = proxyUrl.replace(/\/\/([^:]+):[^@]+@/, '//$1:***@');
        console.error(`[GodotClient] Using proxy: ${sanitizedUrl}`);
        wsOptions.agent = new HttpProxyAgent(proxyUrl);
      }

      this.ws = new WebSocket(this.url, wsOptions);

      const connectionTimeout = setTimeout(() => {
        if (this.ws && this.ws.readyState !== WebSocket.OPEN) {
          this.ws.terminate();
          this.ws = null;
          reject(new Error('Connection timeout'));
        }
      }, this.timeout);

      this.ws.on('open', () => {
        clearTimeout(connectionTimeout);
        this.connected = true;
        console.error('[GodotClient] Connected to Godot');
        resolve();
      });

      this.ws.on('message', (data: Buffer) => {
        this.handleMessage(data);
      });

      this.ws.on('error', (error: Error & { code?: string }) => {
        const errorDetail = error.code || error.message || String(error);
        console.error('[GodotClient] WebSocket error:', errorDetail);
        if (!this.connected) {
          // Connection failed during initial connect
          clearTimeout(connectionTimeout);
          // Ensure error has a meaningful message
          if (!error.message) {
            error.message = `WebSocket connection failed: ${errorDetail}`;
          }
          reject(error);
        } else {
          // Error occurred after connection was established
          // Mark as disconnected and reject pending requests
          this.connected = false;
          this.rejectAllPending(`WebSocket error: ${errorDetail}`);
        }
      });

      this.ws.on('close', () => {
        console.error('[GodotClient] Disconnected from Godot');
        this.connected = false;
        this.rejectAllPending('Connection closed');
      });
    });
  }

  private handleMessage(data: Buffer): void {
    let response: GodotResponse;

    // Parse JSON separately to provide better error messages
    try {
      response = JSON.parse(data.toString());
    } catch (parseError) {
      const raw = data.toString();
      console.error('[GodotClient] Failed to parse message from Godot:', parseError);
      console.error('[GodotClient] Raw message (first 200 chars):', raw.slice(0, 200));
      // Try to extract request ID and reject the pending request
      const idMatch = raw.match(/"id"\s*:\s*"([^"]+)"/);
      if (idMatch) {
        const pending = this.pendingRequests.get(idMatch[1]);
        if (pending) {
          clearTimeout(pending.timeout);
          this.pendingRequests.delete(idMatch[1]);
          pending.reject(new Error('Failed to parse response from Godot'));
        }
      }
      return;
    }

    try {
      // Handle welcome message
      if ('type' in response && (response as Record<string, unknown>).type === 'welcome') {
        console.error('[GodotClient] Received welcome message');
        return;
      }

      // Handle response to pending request
      if ('id' in response) {
        const pending = this.pendingRequests.get(response.id);
        if (pending) {
          clearTimeout(pending.timeout);
          this.pendingRequests.delete(response.id);

          if (isErrorResponse(response)) {
            pending.reject(new Error(response.error.message));
          } else {
            pending.resolve(response.result);
          }
        } else {
          console.error('[GodotClient] Received response for unknown request ID:', response.id);
        }
      } else {
        console.error('[GodotClient] Received message without ID:', JSON.stringify(response));
      }
    } catch (error) {
      console.error('[GodotClient] Error processing message:', error);
      console.error('[GodotClient] Response was:', JSON.stringify(response));
      // Reject pending request if the response had an ID
      if ('id' in response) {
        const pending = this.pendingRequests.get(response.id);
        if (pending) {
          clearTimeout(pending.timeout);
          this.pendingRequests.delete(response.id);
          pending.reject(
            new Error(
              `Error processing response: ${error instanceof Error ? error.message : String(error)}`
            )
          );
        }
      }
    }
  }

  private rejectAllPending(reason: string): void {
    for (const pending of this.pendingRequests.values()) {
      clearTimeout(pending.timeout);
      pending.reject(new Error(reason));
    }
    this.pendingRequests.clear();
  }

  /**
   * Send a request to Godot and wait for response
   */
  async sendRequest<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    if (!this.isConnected()) {
      await this.connect();
    }

    const id = `req_${++this.requestId}`;

    const request: GodotRequest = {
      id,
      method,
      params,
    };

    return new Promise<T>((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(id);
        reject(new Error(`Request timeout: ${method}`));
      }, this.timeout);

      this.pendingRequests.set(id, {
        resolve: resolve as (value: unknown) => void,
        reject,
        timeout,
      });

      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify(request));
      } else {
        clearTimeout(timeout);
        this.pendingRequests.delete(id);
        reject(new Error('WebSocket not connected'));
      }
    });
  }

  /**
   * Disconnect from Godot
   */
  disconnect(): void {
    if (this.ws) {
      this.rejectAllPending('Disconnecting');
      this.ws.close();
      this.ws = null;
      this.connected = false;
    }
  }
}

// Singleton instance
let instance: GodotClient | null = null;

/**
 * Get the Godot client singleton
 */
export function getGodotClient(): GodotClient {
  if (!instance) {
    const host = process.env.GODOT_MCP_HOST || 'localhost';
    const portEnv = process.env.GODOT_MCP_PORT;
    const portStr = portEnv || '6505';
    const port = parseInt(portStr, 10);
    if (isNaN(port) || port < 1 || port > 65535) {
      throw new Error(
        `Invalid GODOT_MCP_PORT: '${portStr}'. Must be a number between 1 and 65535.`
      );
    }
    instance = new GodotClient(host, port);
  }
  return instance;
}
