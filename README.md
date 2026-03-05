# Godot MCP Server

Connect Claude Code to Godot 4.6+ game engine via Model Context Protocol (MCP).

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│              Claude Code                                 │
└─────────────────────┬───────────────────────────────────┘
                      │ MCP Protocol (stdio)
┌─────────────────────▼───────────────────────────────────┐
│              MCP Server (TypeScript)                     │
│  - @modelcontextprotocol/sdk                            │
│  - Tool definitions and request routing                  │
│  - WebSocket client (connects to Godot Plugin)           │
└─────────────────────┬───────────────────────────────────┘
                      │ WebSocket (localhost:6505)
┌─────────────────────▼───────────────────────────────────┐
│           Godot Editor Plugin (GDScript)                 │
│  - addons/godot_mcp/                                     │
│  - WebSocket server                                      │
│  - EditorPlugin integration                              │
│  - Direct EditorInterface and SceneTree access           │
└─────────────────────────────────────────────────────────┘
```

## Features

### Project Operations
- Get project information and settings
- List all resources (scenes, scripts, textures, audio, etc.)

### Scene Operations
- List all scenes in the project
- Read scene structure (node tree, properties)
- Create new scenes
- Save and open scenes

### Script Operations
- List all GDScript files
- Read script content and metadata (functions, signals, properties)
- Create and modify scripts
- Add functions, signals, and variables to existing scripts

### Node Operations
- Add nodes to scenes
- Instance scenes as child nodes
- Duplicate existing nodes
- Modify node properties
- Delete nodes
- Rename and reparent nodes
- Connect signals
- Attach scripts to nodes

### Runtime Control
- Run the project or specific scenes
- Stop running projects
- Get runtime status
- Reload scenes

## Installation

### Claude Code Plugin (Recommended)

```bash
# Add marketplace
/plugin marketplace add signalcompose/godot-mcp

# Install the plugin
/plugin install godot-mcp@signalcompose
```

After installing the plugin, the MCP server will be built automatically during installation.

If you need to rebuild manually:

```bash
cd ~/.claude/plugins/marketplaces/godot-mcp/mcp-server
npm run build
```

Then use the setup command to install the Godot plugin:

```
/godot-mcp:setup
```

This will copy the Godot Editor plugin to your project's `addons/` folder.

> **📖 New to Godot MCP?** Check out the [Getting Started Guide](docs/getting-started.md) ([日本語](docs/getting-started.ja.md)) for a complete step-by-step walkthrough.

### Manual Installation

#### MCP Server

Clone the repository and build the server:

```bash
# Clone the repository
git clone https://github.com/signalcompose/godot-mcp.git
cd godot-mcp/plugins/godot-mcp/mcp-server

# Install dependencies and build
npm install
npm run build
```

Configure Claude Code to use the local build by adding to your MCP settings:

```json
{
  "godot-mcp": {
    "type": "stdio",
    "command": "node",
    "args": ["/path/to/godot-mcp/plugins/godot-mcp/mcp-server/dist/index.js"],
    "env": {
      "GODOT_MCP_PORT": "6505"
    }
  }
}
```

#### Godot Plugin

The Godot Editor plugin must be installed separately. Choose one method:

**Option A: Using `/godot-mcp:setup` command (Recommended)**

If you have the Claude Code plugin installed, run:
```
/godot-mcp:setup
```

**Option B: From GitHub**

Download the `godot-plugin/addons/godot_mcp/` folder from [the repository](https://github.com/signalcompose/godot-mcp) and copy it to your Godot project's `addons/` folder.

#### Enable the Plugin

1. Open your project in Godot Editor
2. Go to Project > Project Settings > Plugins
3. Find "Godot MCP" and enable it

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `GODOT_MCP_PORT` | `6505` | WebSocket port for communication |

### Claude Code Settings

The plugin's `.mcp.json` is pre-configured to use the local build:

```json
{
  "godot-mcp": {
    "type": "stdio",
    "command": "node",
    "args": ["mcp-server/dist/index.js"],
    "env": {
      "GODOT_MCP_PORT": "6505"
    }
  }
}
```

> **Note**: The plugin uses a local build with automatic compilation via the `prepare` script. No npm publication required.

## Usage

> **Getting Started**: [Setup Guide](docs/getting-started.md) | [セットアップガイド](docs/getting-started.ja.md)
>
> **Detailed Guide**: [User Guide](docs/user-guide.md) | [ユーザーガイド](docs/user-guide.ja.md)

### Slash Commands

- `/godot-mcp:setup` - Install Godot plugin to your project
- `/godot-mcp:status` - Check connection status
- `/godot-mcp:debug` - Run diagnostics

### Natural Language Examples

```
"List all scenes in the project"
"Show me the structure of Player.tscn"
"Create a new scene called Enemy with a CharacterBody2D root"
"Add a Sprite2D node to the Player scene"
"Create a script for the enemy AI that extends CharacterBody2D"
"Run the project"
```

### MCP Tools

90+ tools organized by category:

| Category | Capabilities |
|----------|--------------|
| **Connection** | Connect to Godot, check status, ping for responsiveness |
| **Project** | Get project info, list resources, settings, input actions; save all scenes; editor settings |
| **Scene** | List, read, create, save, open scenes; get current scene info; reload from disk |
| **Script** | Read/write scripts, add functions/signals/properties/@export; navigate lines; list open scripts |
| **Node** | Add, modify, delete, rename, reparent nodes; connect signals; manage groups; find by pattern |
| **Runtime** | Run/stop project, debug output, breakpoints, profiler control |
| **Selection** | Get/set editor node selection |
| **ClassDB** | Query class list, hierarchy, methods, properties, signals |
| **Undo/Redo** | Undo, redo, get history, clear history |
| **FileSystem** | Scan filesystem, reimport files, check file types |
| **Resource** | Check resource existence, preview invalidation |
| **Animation** | Play, stop, pause, seek animations on AnimationPlayer nodes |
| **Audio** | Get audio buses, set volume/mute, add effects |
| **Theme** | Get editor theme colors and icons |

> **Full specification**: See [docs/specifications.md](docs/specifications.md#mcp-tools-specification) for complete tool documentation with parameters and examples.

## Development

### Building the MCP Server

```bash
cd plugins/godot-mcp/mcp-server
npm install
npm run build
```

### Testing

1. Open `test-project/` in Godot Editor
2. Enable the "Godot MCP" plugin
3. Connect from Claude Code using the MCP server

### Project Structure

```
godot-mcp/
├── .claude-plugin/           # Marketplace definition
├── plugins/godot-mcp/        # Claude Code plugin
│   ├── .claude-plugin/       # Plugin manifest
│   ├── .mcp.json             # MCP server configuration
│   ├── commands/             # Slash commands
│   ├── skills/               # Skills
│   └── mcp-server/           # TypeScript MCP Server
│       ├── src/
│       │   ├── index.ts      # Entry point
│       │   ├── godot-client.ts # WebSocket client
│       │   ├── types.ts      # Type definitions
│       │   └── tools/        # Tool implementations
│       ├── package.json
│       └── tsconfig.json
├── godot-plugin/             # Godot Editor Plugin
│   └── addons/godot_mcp/
│       ├── plugin.cfg
│       ├── plugin.gd         # Main plugin
│       └── handlers/         # Command handlers
└── test-project/             # Test Godot project
```

## Troubleshooting

### Connection Issues

1. **Godot Editor not running**
   - Open Godot Editor with a project
   - Ensure the godot_mcp plugin is enabled

2. **Port in use**
   - Change `GODOT_MCP_PORT` environment variable
   - Default port: 6505

3. **Plugin not enabled**
   - Go to Project > Project Settings > Plugins
   - Find "Godot MCP" and enable it

### Debug Mode

Run `/godot-mcp:debug` for detailed diagnostics.

## Requirements

- **Godot 4.6+** (Required)
  - This plugin uses Godot 4.6 API
  - Not compatible with Godot 4.5 or earlier due to breaking API changes
  - See [Godot 4.6 API Changes](docs/godot-4.6-api-changes.md) for migration details
- Node.js 20+
- Claude Code with MCP support

## License

Signal compose Source-Available License v1.0 - See [LICENSE](LICENSE) for details.

## Contributing

Contributions are welcome! Please open an issue or pull request on GitHub.

## Credits

- [ee0pdt/Godot-MCP](https://github.com/ee0pdt/Godot-MCP) - Reference implementation
- [Model Context Protocol](https://modelcontextprotocol.io/) - Protocol specification
