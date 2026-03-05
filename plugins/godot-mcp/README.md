# Godot MCP - Claude Code Plugin

Connect Claude Code to Godot 4.6+ game engine via Model Context Protocol (MCP).

## Features

- **Project Management**: Read project settings and structure
- **Scene Operations**: List, read, create, and modify scenes
- **Script Operations**: List, read, create, and modify GDScript files
- **Node Operations**: Add, modify, delete nodes in scenes
- **Runtime Control**: Run and stop projects/scenes

## Requirements

- Godot 4.6+
- Node.js 20+
- Claude Code with MCP support

## Installation

### 1. Install Claude Code Plugin

```bash
# Add marketplace (if not already added)
/plugin marketplace add signalcompose/godot-mcp

# Install the plugin
/plugin install godot-mcp@signalcompose
```

**Automatic Build**: The MCP server is built automatically on first startup using your local Node.js environment. This ensures compatibility with your Node.js version.

### 2. Install Godot Plugin

Use the setup command to install the Godot plugin to your project:

```
/godot-mcp:setup
```

This will copy the Godot Editor plugin to your project's `addons/` folder.

Then enable the plugin:

1. Open your project in Godot Editor
2. Go to Project > Project Settings > Plugins
3. Find "Godot MCP" and enable it

## Usage

### Commands

- `/godot-mcp:status` - Check connection status
- `/godot-mcp:debug` - Run diagnostics

### Natural Language

Once connected, you can use natural language to interact with your Godot project:

- "List all scenes in the project"
- "Show me the Player scene structure"
- "Add a Sprite2D node to the Player scene"
- "Create a new script for enemy AI"
- "Run the project"

## Configuration

Set the WebSocket port via environment variable:

```bash
export GODOT_MCP_PORT=6505  # default
```

## Troubleshooting

1. **Connection failed**: Ensure Godot Editor is running with the project open
2. **Plugin not found**: Verify the godot_mcp plugin is enabled in Project Settings
3. **Port conflict**: Change GODOT_MCP_PORT if 6505 is in use

## License

Signal compose Source-Available License v1.0 - See LICENSE file for details.
