# Feature Comparison: signalcompose/godot-mcp vs ee0pdt/Godot-MCP

## Overview

This document compares the features of two Godot MCP implementations:
- **signalcompose/godot-mcp** (this project): Full-featured MCP server with 38 tools
- **ee0pdt/Godot-MCP**: Alternative implementation with ~17 tools and 3 MCP Resources

## Summary

| Aspect | ee0pdt/Godot-MCP | signalcompose/godot-mcp |
|--------|------------------|-------------------------|
| Total Tools | ~17 | **38** |
| MCP Resources | 3 | 0 |
| Architecture | Single plugin | MCP Server + Godot Plugin |
| Communication | Direct MCP | stdio + WebSocket bridge |
| Target | Claude Desktop | Claude Code + Desktop |

## Category-by-Category Comparison

### Connection Tools

| Feature | ee0pdt/Godot-MCP | signalcompose/godot-mcp |
|---------|------------------|-------------------------|
| Connection ping | - | ✅ `ping` |
| Connection status | - | ✅ `get_connection_status` |

### Project Tools

| Feature | ee0pdt/Godot-MCP | signalcompose/godot-mcp |
|---------|------------------|-------------------------|
| Get project info | ✅ `godot://project` | ✅ `get_project_info` |
| List assets | - | ✅ `list_assets` |
| List project structure | - | ✅ `list_project_structure` |
| Search files | - | ✅ `search_files` |
| Get editor context | ✅ `get_editor_context` | ✅ `get_editor_context` |

### Scene Tools

| Feature | ee0pdt/Godot-MCP | signalcompose/godot-mcp |
|---------|------------------|-------------------------|
| Get current scene | ✅ `godot://scene/current` | ✅ `get_current_scene` |
| List scenes | - | ✅ `list_scenes` |
| Read scene | ✅ (resource) | ✅ `read_scene` |
| Create scene | - | ✅ `create_scene` |
| Open scene | ✅ `open_scene` | ✅ `open_scene` |
| Save scene | - | ✅ `save_scene` |
| Get scene tree | - | ✅ `get_scene_tree` |

### Script Tools

| Feature | ee0pdt/Godot-MCP | signalcompose/godot-mcp |
|---------|------------------|-------------------------|
| Get current script | ✅ `godot://script/current` | ✅ `get_current_script` |
| List scripts | - | ✅ `list_scripts` |
| Read script | ✅ `read_gdscript` | ✅ `read_script` |
| Create script | ✅ `create_script` | ✅ `create_script` |
| Modify script | ✅ `update_script` | ✅ `modify_script` |
| Get metadata | - | ✅ `get_script_metadata` |
| Add function | - | ✅ `add_function` |
| Add signal | - | ✅ `add_signal` |
| Add export | - | ✅ `add_export` |
| Add property | - | ✅ `add_property` |

### Node Tools

| Feature | ee0pdt/Godot-MCP | signalcompose/godot-mcp |
|---------|------------------|-------------------------|
| Create node | ✅ `create_node` | ✅ `create_node` |
| Delete node | - | ✅ `delete_node` |
| Move node | - | ✅ `move_node` |
| Duplicate node | - | ✅ `duplicate_node` |
| Rename node | - | ✅ `rename_node` |
| Get properties | - | ✅ `get_node_properties` |
| Set property | ✅ `update_node` | ✅ `set_node_property` |
| Get signals | - | ✅ `get_node_signals` |
| Connect signal | ✅ `connect_signal` | ✅ `connect_signal` |
| Disconnect signal | - | ✅ `disconnect_signal` |
| Get available nodes | - | ✅ `get_available_nodes` |
| Attach script | - | ✅ `attach_script` |

### Runtime Tools

| Feature | ee0pdt/Godot-MCP | signalcompose/godot-mcp |
|---------|------------------|-------------------------|
| Play scene | ✅ `run_project` | ✅ `play_scene` |
| Play custom scene | - | ✅ `play_custom_scene` |
| Stop scene | - | ✅ `stop_scene` |
| Get runtime status | - | ✅ `get_runtime_status` |
| Restart scene | - | ✅ `restart_scene` |

## Unique Features

### signalcompose/godot-mcp Only

1. **Scene management**: `list_scenes`, `create_scene`, `save_scene`, `get_scene_tree`
2. **Script manipulation**: `add_function`, `add_signal`, `add_export`, `add_property`, `get_script_metadata`
3. **Node management**: `delete_node`, `move_node`, `duplicate_node`, `rename_node`, `attach_script`, `disconnect_signal`, `get_node_signals`, `get_node_properties`
4. **Runtime control**: `play_custom_scene`, `stop_scene`, `get_runtime_status`, `restart_scene`
5. **Project tools**: `list_assets`, `list_project_structure`, `search_files`
6. **Connection tools**: `ping`, `get_connection_status`

### ee0pdt/Godot-MCP Only

1. **MCP Resources**: Native URI-based resource access (`godot://project`, `godot://scene/current`, `godot://script/current`)
2. **Direct MCP**: No intermediary server, direct plugin communication

## Architecture Comparison

### ee0pdt/Godot-MCP

```
Claude Desktop → MCP Protocol → Godot Plugin
```

- Single process architecture
- Direct resource access via MCP URIs
- Simpler setup for Claude Desktop users

### signalcompose/godot-mcp (This Project)

```
Claude Code → stdio → MCP Server → WebSocket → Godot Plugin
```

- Bridge architecture with TypeScript MCP server
- WebSocket communication enables flexible deployment
- Supports both Claude Code and Claude Desktop
- Parameter validation in MCP server layer

## Conclusion

| Use Case | Recommended |
|----------|-------------|
| Claude Desktop users | ee0pdt/Godot-MCP (simpler setup) |
| Claude Code users | signalcompose/godot-mcp |
| Full scene/script manipulation | signalcompose/godot-mcp (38 tools) |
| MCP Resource access patterns | ee0pdt/Godot-MCP |

Both projects provide Godot integration with AI assistants. signalcompose/godot-mcp offers more comprehensive tooling (38 vs ~17 tools), while ee0pdt/Godot-MCP provides simpler architecture with native MCP Resources.
