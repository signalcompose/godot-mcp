# Onboarding Guide

Welcome to Godot MCP Server development!

## Project Overview

This project connects Claude Code (AI assistant) to Godot 4.x game engine via MCP (Model Context Protocol). It consists of:

1. **MCP Server** (TypeScript) - Translates MCP tool calls to Godot commands
2. **Godot Plugin** (GDScript) - Executes commands in Godot Editor
3. **Claude Code Plugin** - Distribution package for marketplace

## Quick Start

### 1. Clone and Setup

```bash
# Clone repository
git clone https://github.com/signalcompose/godot-mcp.git
cd godot-mcp

# Install dependencies
cd plugins/godot-mcp/mcp-server
npm install
npm run build
```

### 2. Test with Godot

```bash
# Open test project in Godot 4.4+
# Enable "Godot MCP" plugin in Project Settings > Plugins

# Run MCP server
npm start
```

### 3. Verify Connection

In Claude Code:
```
/godot-mcp:status
```

## Project Structure

```
godot-mcp/
├── mcp-server/           # TypeScript MCP Server
│   ├── src/
│   │   ├── index.ts      # Entry point
│   │   ├── godot-client.ts   # WebSocket client
│   │   └── tools/        # Tool implementations
│   └── package.json
│
├── godot-plugin/         # Godot Editor Plugin
│   └── addons/godot_mcp/
│       ├── plugin.gd     # Main plugin
│       └── handlers/     # Command handlers
│
├── plugins/godot-mcp/    # Claude Code Plugin
│   ├── .mcp.json        # MCP configuration
│   └── commands/        # Slash commands
│
├── test-project/         # Test Godot project
│
└── docs/                 # Documentation
```

## Key Concepts

### MCP (Model Context Protocol)

Protocol for AI assistants to interact with external tools. Our server:
- Exposes tools (list_scenes, add_node, etc.)
- Receives tool calls from Claude Code
- Translates to Godot commands
- Returns results

### WebSocket Communication

```
Claude Code → MCP Server (stdio) → Godot Plugin (WebSocket)
```

Messages are JSON-RPC style:
```json
{"id": "...", "method": "scene.list", "params": {...}}
```

### Handler Pattern

Godot plugin routes requests to handlers:
- `project_handler.gd` - Project operations
- `scene_handler.gd` - Scene operations
- `script_handler.gd` - Script operations
- `node_handler.gd` - Node operations
- `runtime_handler.gd` - Runtime control

Each handler method: `handle_{action}(params) -> Dictionary`

## Common Tasks

### Adding a New Tool

1. Define in `mcp-server/src/tools/`
2. Create handler method in Godot
3. Update documentation

See [Development Guide](development-guide.md) for details.

### Testing Changes

1. Build: `npm run build`
2. Start Godot with test-project
3. Run: `npm start`
4. Test with Claude Code

### Debugging

- MCP Server logs: stderr
- Godot Plugin logs: Output panel
- WebSocket: Use `wscat` to test directly

## Resources

- [MCP Documentation](https://modelcontextprotocol.io/)
- [Godot 4.x Documentation](https://docs.godotengine.org/)
- [Project README](../README.md)
- [Architecture](architecture.md)
- [API Specifications](specifications.md)

## Getting Help

1. Check documentation in `docs/`
2. Review existing code patterns
3. Open GitHub issue for questions

## Next Steps

1. Read [Architecture](architecture.md) for system understanding
2. Read [Development Guide](development-guide.md) for coding standards
3. Try adding a simple tool to learn the workflow
