# Architecture Design

## System Overview

```
┌─────────────────────────────────────────────────────────┐
│              Claude Code                                 │
│  (AI Assistant with MCP support)                        │
└─────────────────────┬───────────────────────────────────┘
                      │ MCP Protocol (stdio)
                      │ - Tool calls
                      │ - Resource requests
┌─────────────────────▼───────────────────────────────────┐
│              MCP Server (TypeScript)                     │
│  npm: @signalcompose/godot-mcp                          │
│                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │ Connection  │  │  Project    │  │   Scene     │     │
│  │   Tools     │  │   Tools     │  │   Tools     │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │  Script     │  │    Node     │  │  Runtime    │     │
│  │   Tools     │  │   Tools     │  │   Tools     │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │              GodotClient                          │   │
│  │  - WebSocket connection management                │   │
│  │  - Request/response handling                      │   │
│  │  - Reconnection logic                             │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │              TaskStore                            │   │
│  │  - In-memory task state management                │   │
│  │  - MCP Tasks API support                          │   │
│  │  - Auto-cleanup of completed tasks                │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────┬───────────────────────────────────┘
                      │ WebSocket (localhost:6505)
                      │ - JSON-RPC messages
                      │ - Bidirectional communication
┌─────────────────────▼───────────────────────────────────┐
│           Godot Editor Plugin (GDScript)                 │
│  addons/godot_mcp/                                       │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │              plugin.gd (Main)                     │   │
│  │  - WebSocket server                               │   │
│  │  - Request routing                                │   │
│  │  - Response handling                              │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │  Project    │  │   Scene     │  │  Script     │     │
│  │  Handler    │  │   Handler   │  │  Handler    │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │    Node     │  │  Runtime    │  │    Task     │     │
│  │   Handler   │  │   Handler   │  │   Handler   │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │              JobManager                           │   │
│  │  - Async job tracking                             │   │
│  │  - Progress and status updates                    │   │
│  │  - Auto-cleanup of completed jobs                 │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Godot EditorInterface                │   │
│  │  - Scene tree access                              │   │
│  │  - File system operations                         │   │
│  │  - Project settings access                        │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

## Component Details

### MCP Server

**Location**: `mcp-server/`

**Technology**: TypeScript, Node.js

**Dependencies**:
- `@modelcontextprotocol/sdk` - MCP protocol implementation
- `ws` - WebSocket client
- `zod` - Parameter validation

**Key Files**:
| File | Purpose |
|------|---------|
| `src/index.ts` | Entry point, MCP server setup |
| `src/godot-client.ts` | WebSocket client singleton |
| `src/types.ts` | Type definitions |
| `src/tools/*.ts` | Tool implementations |
| `src/tasks/` | MCP Tasks API support |

**Design Decisions**:
1. **Singleton GodotClient**: Single connection shared across all tools
2. **Zod Validation**: Type-safe parameter validation
3. **Async/Await**: Clean asynchronous code

### Godot Plugin

**Location**: `godot-plugin/addons/godot_mcp/`

**Technology**: GDScript, Godot 4.4+

**Key Files**:
| File | Purpose |
|------|---------|
| `plugin.cfg` | Plugin metadata |
| `plugin.gd` | Main plugin, WebSocket server |
| `handlers/*.gd` | Command handlers |
| `job_manager.gd` | Async job tracking |

**Design Decisions**:
1. **EditorPlugin**: Runs in editor context with full access
2. **Handler Pattern**: Separate handlers for each domain
3. **Method Convention**: `handle_{action}` pattern for routing

### Claude Code Plugin

**Location**: `plugins/godot-mcp/`

**Purpose**: Distribution package for Claude Code Marketplace

**Key Files**:
| File | Purpose |
|------|---------|
| `.claude-plugin/plugin.json` | Plugin manifest |
| `.mcp.json` | MCP server configuration |
| `commands/*.md` | Slash command definitions |
| `skills/*.md` | Skill definitions |

## Data Flow

### Tool Execution Flow

```
1. User: "List all scenes"
   │
2. Claude Code: Calls `list_scenes` tool
   │
3. MCP Server: Validates params, calls GodotClient
   │
4. GodotClient: Sends WebSocket message
   │  {"id": "req_1", "method": "scene.list", "params": {}}
   │
5. Godot Plugin: Routes to scene_handler
   │
6. scene_handler: Scans filesystem, builds response
   │
7. Godot Plugin: Sends response
   │  {"id": "req_1", "result": {"scenes": [...]}}
   │
8. GodotClient: Resolves promise
   │
9. MCP Server: Returns result to Claude Code
   │
10. Claude Code: Presents result to user
```

### Error Handling Flow

```
Error in Handler → {"error": "message"} → GodotClient rejects → MCP returns error → Claude displays error
```

### Async Operation Flow (e.g., Preview Generation)

```
1. User: "Get preview for res://icon.svg"
   │
2. Claude Code: Calls `get_resource_preview` tool
   │
3. MCP Server: Sends request to Godot
   │
4. Godot Plugin: JobManager creates job, queues preview
   │  Returns: {"job_id": "job_123_1", "status": "pending"}
   │
5. Claude Code: Receives job_id, can poll for status
   │
   ├── (Async) Godot generates preview
   │   │
   │   └── JobManager.complete_job() with result
   │
6. Claude Code: Calls `job_get` or `job_get_result`
   │
7. MCP Server: Fetches job status from Godot
   │
8. Godot Plugin: Returns job with result
   │  {"status": "completed", "result": {"preview": {...}}}
   │
9. Claude Code: Displays preview data to user
```

## Security Considerations

### Network Security

1. **Local Only**: WebSocket binds to localhost only
2. **No Authentication**: Relies on local machine security
3. **File Scope**: Operations limited to Godot project directory
4. **No Secrets**: No sensitive data in communication

### Input Validation

All inputs from clients are validated before processing:

```typescript
// Path traversal attack prevention
validateResourcePath('res://../../../etc/passwd');  // → Error

// Null byte injection prevention
validateNodePath('Player\0');  // → Error

// GDScript identifier validation
validateIdentifier('bad-signal', 'signal name');  // → Error
```

**Validation Rules**:
- `res://` protocol enforcement
- `..` path traversal detection and rejection
- Null byte (`\0`), newline (`\n`, `\r`) detection
- File extension whitelist validation
- Path length limits

### Error Sanitization

Internal error information is sanitized before returning to clients:

```typescript
// Internal error (contains sensitive info)
new Error('Connection to ws://192.168.1.100:6505 failed: ECONNREFUSED');

// Sanitized response
'Connection failed. Check if Godot Editor is running.'
```

### Structured Error Handling

```typescript
// Structured error class
class GodotMCPError extends Error {
  readonly code: ErrorCodeType;
  readonly details?: Record<string, unknown>;
}

// Error codes:
// - VALIDATION_ERROR: Input validation error
// - CONNECTION_ERROR: Connection error
// - TIMEOUT: Request timeout
// - GODOT_ERROR: Error from Godot
// - NOT_FOUND: Resource not found
// - ACCESS_DENIED: Permission denied
// - ALREADY_EXISTS: Resource already exists
// - INVALID_PATH: Invalid file/resource path
// - OPERATION_FAILED: Generic operation failure
```

## Scalability

Current design is for single-user, local development:
- One Godot project per connection
- One active connection at a time
- No multi-tenant considerations

## Project Structure

```
signalcompose/godot-mcp:
├── .claude-plugin/        # Marketplace registration metadata
├── plugins/godot-mcp/     # Claude Code plugin distribution
│   ├── .claude-plugin/    # Plugin manifest (actual settings)
│   ├── .mcp.json          # MCP configuration
│   ├── commands/          # Slash commands
│   └── skills/            # Skills
├── mcp-server/            # MCP Server (enhanced)
│   ├── src/
│   │   ├── errors.ts      # Error handling
│   │   ├── validation.ts  # Input validation
│   │   └── tools/         # Tool implementations
│   └── tests/             # Test suite (234 tests)
├── godot-plugin/          # Godot Editor plugin
│   └── addons/godot_mcp/
│       ├── plugin.gd      # Main plugin, WebSocket server
│       └── handlers/      # Category-based handlers
└── test-project/          # Test Godot project
```

## Design Philosophy

This project is a **ground-up reimplementation** optimized for Claude Code, inspired by [ee0pdt/Godot-MCP](https://github.com/ee0pdt/Godot-MCP).

### Key Differentiators

| Aspect | Design Choice |
|--------|---------------|
| **Target** | Claude Code (not Claude Desktop) |
| **Installation** | Plugin / npm (`npx @signalcompose/godot-mcp`) |
| **Testing** | 234 unit tests (Vitest) |
| **CI/CD** | GitHub Actions with branch protection |
| **Security** | Input validation, error sanitization |
| **Handler Pattern** | Category-based separation (`handlers/`) |
| **Protocol** | JSON-RPC-like messaging over WebSocket |

## Future Considerations

1. **Multiple Projects**: Support multiple simultaneous projects
2. **Remote Connection**: Secure remote development (requires auth)
3. **Plugin Marketplace**: Additional handlers as plugins
4. **CI/CD Integration**: Headless operation for automation
