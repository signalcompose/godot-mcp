# Godot MCP Server

Connect Claude Code to Godot 4.x game engine via Model Context Protocol (MCP).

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

After installing, use the setup command to install the Godot plugin:

```
/godot-mcp:setup
```

This will copy the Godot Editor plugin to your project's `addons/` folder.

### Manual Installation

#### MCP Server

```bash
# Install globally
npm install -g @signalcompose/godot-mcp

# Or use npx (no installation required)
npx @signalcompose/godot-mcp
```

#### Godot Plugin

The Godot Editor plugin must be installed separately. Choose one method:

**Option A: Using `/godot-mcp:setup` command (Recommended)**

If you have the Claude Code plugin installed, run:
```
/godot-mcp:setup
```

**Option B: From npm package**

After installing `@signalcompose/godot-mcp`, copy the plugin from:
```bash
# Find the package location
npm root -g
# Copy from: <npm_root>/@signalcompose/godot-mcp/godot-plugin/addons/godot_mcp/
# To: <your_godot_project>/addons/godot_mcp/
```

**Option C: From GitHub**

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

Add to your MCP settings (`.mcp.json` or Claude Code settings):

```json
{
  "godot-mcp": {
    "type": "stdio",
    "command": "npx",
    "args": ["-y", "@signalcompose/godot-mcp"],
    "env": {
      "GODOT_MCP_PORT": "6505"
    }
  }
}
```

## Usage

> **Detailed Guide**: See [User Guide](docs/user-guide.md) | [ユーザーガイド (日本語)](docs/user-guide.ja.md)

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

| Tool | Description |
|------|-------------|
| `godot_connect` | Connect and verify connection to Godot |
| `godot_status` | Get detailed connection status |
| `godot_ping` | Ping Godot to check responsiveness |
| `get_project_info` | Get project information |
| `list_resources` | List project resources |
| `get_project_settings` | Get project settings |
| `list_scenes` | List all scene files |
| `read_scene` | Read scene structure |
| `create_scene` | Create a new scene |
| `save_scene` | Save the current scene |
| `open_scene` | Open a scene in editor |
| `get_current_scene` | Get current scene info |
| `get_current_script` | Get currently edited script |
| `list_scripts` | List all script files |
| `read_script` | Read script content |
| `create_script` | Create a new script |
| `modify_script` | Modify script content |
| `get_script_metadata` | Get script metadata |
| `add_function` | Add function to script |
| `add_signal` | Add signal to script |
| `add_export` | Add @export variable to script |
| `add_property` | Add variable to script |
| `add_node` | Add node to scene |
| `instance_scene` | Instance scene as child node |
| `duplicate_node` | Duplicate a node |
| `modify_node` | Modify node properties |
| `delete_node` | Delete node from scene |
| `get_node_info` | Get node information |
| `rename_node` | Rename a node |
| `reparent_node` | Move node to new parent |
| `connect_signal` | Connect a signal |
| `attach_script` | Attach script to node |
| `run_project` | Run the project |
| `run_scene` | Run a specific scene |
| `stop_project` | Stop running project |
| `get_runtime_status` | Get runtime status |
| `get_debug_output` | Get debug output |
| `reload_scene` | Reload current scene |

## Development

### Building the MCP Server

```bash
cd mcp-server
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
│   └── skills/               # Skills
├── mcp-server/               # TypeScript MCP Server
│   ├── src/
│   │   ├── index.ts          # Entry point
│   │   ├── godot-client.ts   # WebSocket client
│   │   ├── types.ts          # Type definitions
│   │   └── tools/            # Tool implementations
│   ├── package.json
│   └── tsconfig.json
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

- Godot 4.4+
- Node.js 20+
- Claude Code with MCP support

## License

MIT License - See [LICENSE](LICENSE) for details.

## Contributing

Contributions are welcome! Please open an issue or pull request on GitHub.

## Credits

- [ee0pdt/Godot-MCP](https://github.com/ee0pdt/Godot-MCP) - Reference implementation
- [Model Context Protocol](https://modelcontextprotocol.io/) - Protocol specification
