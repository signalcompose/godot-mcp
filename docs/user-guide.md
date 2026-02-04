# Godot MCP User Guide

This guide explains how to use Godot MCP tools effectively with Claude Code.

## Quick Start

1. **Install the plugin** in Claude Code:
   ```
   /plugin install godot-mcp@signalcompose
   ```

2. **Set up Godot plugin**:
   ```
   /godot-mcp:setup
   ```

3. **Open Godot Editor** and enable the plugin in Project Settings > Plugins

4. **Start using** natural language or MCP tools!

## Tool Categories

### Connection Tools

| Tool | Description | Example |
|------|-------------|---------|
| `godot_connect` | Connect to Godot Editor | "Connect to Godot" |
| `godot_status` | Check connection status | "Is Godot connected?" |
| `godot_ping` | Test responsiveness | "Ping Godot" |

### Project Tools

| Tool | Description | Example |
|------|-------------|---------|
| `get_project_info` | Get project name, path, version | "Show project info" |
| `list_resources` | List all resources by type | "List all textures" |
| `get_project_settings` | Get project settings | "Show application settings" |

### Scene Tools

| Tool | Description | Example |
|------|-------------|---------|
| `list_scenes` | List all .tscn files | "List all scenes" |
| `read_scene` | Read scene node structure | "Show Player.tscn structure" |
| `create_scene` | Create a new scene | "Create Enemy scene with CharacterBody2D" |
| `save_scene` | Save current scene | "Save the scene" |
| `open_scene` | Open scene in editor | "Open main.tscn" |
| `get_current_scene` | Get current scene info | "What scene is open?" |

### Script Tools

| Tool | Description | Example |
|------|-------------|---------|
| `get_current_script` | Get currently edited script | "What script is open?" |
| `list_scripts` | List all .gd files | "List all scripts" |
| `read_script` | Read script content | "Show player.gd" |
| `create_script` | Create new script | "Create enemy AI script" |
| `modify_script` | Modify script content | "Update the move function" |
| `get_script_metadata` | Get functions, signals, vars | "What functions are in player.gd?" |
| `add_function` | Add function to script | "Add a jump function" |
| `add_signal` | Add signal definition | "Add health_changed signal" |
| `add_export` | Add @export variable | "Add export var speed: float" |
| `add_property` | Add variable | "Add velocity variable" |

### Node Tools

| Tool | Description | Example |
|------|-------------|---------|
| `add_node` | Add node to scene | "Add Sprite2D to Player" |
| `modify_node` | Change node properties | "Set position to (100, 200)" |
| `delete_node` | Remove node | "Delete the old sprite" |
| `get_node_info` | Get node details | "Show Player node info" |
| `rename_node` | Rename node | "Rename Node2D to World" |
| `reparent_node` | Move to new parent | "Move Sprite under Player" |
| `connect_signal` | Connect signal to method | "Connect button pressed to _on_click" |
| `attach_script` | Attach script to node | "Attach enemy.gd to Enemy" |
| `instance_scene` | Instance scene as child | "Add enemy.tscn to World" |
| `duplicate_node` | Duplicate node | "Duplicate the Enemy node" |

### Runtime Tools

| Tool | Description | Example |
|------|-------------|---------|
| `run_project` | Run the game | "Run the project" |
| `run_scene` | Run specific scene | "Run the test level" |
| `stop_project` | Stop running game | "Stop the game" |
| `get_runtime_status` | Check if running | "Is the game running?" |
| `get_debug_output` | Get console output | "Show debug output" |
| `reload_scene` | Reload current scene | "Reload the scene" |

### Task/Job Tools

| Tool | Description | Example |
|------|-------------|---------|
| `job_list` | List async jobs | "Show all pending jobs" |
| `job_get` | Get job status | "Check job status" |
| `job_get_result` | Get completed job result | "Get the preview result" |
| `job_cancel` | Cancel pending job | "Cancel the preview job" |

## Usage Examples

### Creating a New Enemy

```
"Create a new scene called Enemy with CharacterBody2D as root"
"Add a Sprite2D child to Enemy"
"Add a CollisionShape2D to Enemy"
"Create an enemy script that extends CharacterBody2D"
"Attach the script to Enemy"
"Add an export variable for speed with default 100"
"Add a health_changed signal with old_value and new_value parameters"
```

### Duplicating Game Objects

```
"Open the level.tscn scene"
"Duplicate the Tree node"
"Rename the duplicate to Tree2"
"Set Tree2 position to (500, 300)"
```

### Instancing Prefabs

```
"Instance res://scenes/coin.tscn as a child of World"
"Instance enemy.tscn under Enemies with name Boss"
```

### Adding Script Features

```
"Add a take_damage function to player.gd with amount: int parameter"
"Add signal died to player.gd"
"Add @export var max_health: int = 100 to player.gd"
```

### Getting Resource Previews (Async)

Preview generation is asynchronous. The flow is:

```
1. "Get preview for res://icon.svg"
   → Returns job_id

2. "Check job status for job_1234_1"
   → Returns status: "running" or "completed"

3. "Get result for job_1234_1"
   → Returns base64-encoded PNG preview
```

Example conversation:
```
User: "Get a preview of the player sprite"
Claude: Calls get_resource_preview, receives job_id: "job_1234_1"
Claude: "Preview generation started (job_1234_1). Let me check if it's ready..."
Claude: Calls job_get to check status
Claude: "Preview is ready. Here's the result:" [displays preview info]
```

## Slash Commands

| Command | Description |
|---------|-------------|
| `/godot-mcp:setup` | Install Godot plugin to project |
| `/godot-mcp:status` | Check connection status |
| `/godot-mcp:debug` | Run diagnostics |

## Tips

1. **Be specific** with node paths: "Player/Sprite2D" instead of just "Sprite"
2. **Use res:// paths** for files: "res://scenes/enemy.tscn"
3. **Check connection** first if tools aren't working
4. **Save often** - use `save_scene` after major changes

## Troubleshooting

### "No scene is currently being edited"
- Open a scene in Godot Editor before using node tools

### "Connection failed"
- Ensure Godot Editor is running
- Check that the plugin is enabled
- Verify port 6505 is not in use

### "Node not found"
- Use exact node path from scene tree
- Check spelling and case sensitivity
