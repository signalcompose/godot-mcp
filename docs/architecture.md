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
│  ┌─────────────┐  ┌─────────────┐                       │
│  │    Node     │  │  Runtime    │                       │
│  │   Handler   │  │   Handler   │                       │
│  └─────────────┘  └─────────────┘                       │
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

## Security Considerations

1. **Local Only**: WebSocket binds to localhost only
2. **No Authentication**: Relies on local machine security
3. **File Scope**: Operations limited to Godot project directory
4. **No Secrets**: No sensitive data in communication

## Scalability

Current design is for single-user, local development:
- One Godot project per connection
- One active connection at a time
- No multi-tenant considerations

## Future Considerations

1. **Multiple Projects**: Support multiple simultaneous projects
2. **Remote Connection**: Secure remote development (requires auth)
3. **Plugin Marketplace**: Additional handlers as plugins
4. **CI/CD Integration**: Headless operation for automation
