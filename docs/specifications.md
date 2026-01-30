# System Specifications

## Communication Protocol

### WebSocket JSON-RPC

Communication between MCP Server and Godot Plugin uses JSON-RPC-like messages over WebSocket.

#### Request Format

```json
{
  "id": "req_123",
  "method": "category.action",
  "params": {
    "key": "value"
  }
}
```

#### Success Response

```json
{
  "id": "req_123",
  "result": {
    "data": "..."
  }
}
```

#### Error Response

```json
{
  "id": "req_123",
  "error": {
    "code": -1,
    "message": "Error description"
  }
}
```

### Method Naming Convention

Methods follow the pattern: `{category}.{action}`

| Category | Description |
|----------|-------------|
| `connection` | Connection management (ping, status) |
| `project` | Project information and resources |
| `scene` | Scene file operations |
| `script` | Script file operations |
| `node` | Scene tree node operations |
| `runtime` | Project execution control |

## MCP Tools Specification

### Connection Tools

#### `godot_connect`
Connect and verify connection to Godot Editor.

**Parameters**: None

**Returns**:
```json
{
  "connected": true,
  "godot_version": "4.4.0",
  "project_name": "My Project",
  "project_path": "/path/to/project"
}
```

#### `godot_status`
Get detailed connection status.

**Parameters**: None

#### `godot_ping`
Ping Godot to check responsiveness.

**Parameters**: None

**Returns**:
```json
{
  "success": true,
  "latency_ms": 5
}
```

### Project Tools

#### `get_project_info`
Get project information.

**Parameters**: None

#### `list_resources`
List project resources.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `type` | string | No | Filter by extension (e.g., "tscn", "gd") |
| `path` | string | No | Filter by directory path |

#### `get_project_settings`
Get project settings.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `category` | string | No | Settings category (e.g., "application") |

### Scene Tools

#### `list_scenes`
List all scene files.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | No | Directory to search |

#### `read_scene`
Read scene structure.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Scene file path |
| `include_properties` | boolean | No | Include node properties |

#### `create_scene`
Create a new scene.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Path for new scene |
| `root_type` | string | Yes | Root node type |
| `root_name` | string | No | Root node name |

#### `save_scene`
Save the current scene.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | No | Save path (uses current if empty) |

#### `open_scene`
Open a scene in editor.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Scene file path |

#### `get_current_scene`
Get currently open scene info.

**Parameters**: None

### Script Tools

#### `get_current_script`
Get the currently edited script in the script editor.

**Parameters**: None

**Returns**:
```json
{
  "script_found": true,
  "path": "res://scripts/player.gd",
  "content": "extends CharacterBody2D\n...",
  "class_name": "Player",
  "extends_class": "CharacterBody2D",
  "functions": ["_ready", "_process", "move"],
  "signals": ["health_changed"],
  "properties": ["speed", "health"]
}
```

If no script is open:
```json
{
  "script_found": false
}
```

#### `list_scripts`
List all script files.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | No | Directory to search |

#### `read_script`
Read script content and metadata.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Script file path |

#### `create_script`
Create a new script.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Path for new script |
| `extends_class` | string | No | Class to extend |
| `class_name` | string | No | Script class name |
| `content` | string | No | Initial content |

#### `modify_script`
Modify script content.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Script file path |
| `content` | string | Yes | New content |

#### `get_script_metadata`
Get script metadata (functions, signals, properties).

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Script file path |

#### `add_function`
Add a function to a script.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Script file path |
| `function_name` | string | Yes | Function name |
| `parameters` | string | No | Function parameters |
| `return_type` | string | No | Return type |
| `body` | string | No | Function body |

#### `add_signal`
Add a signal definition to a script.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Script file path |
| `signal_name` | string | Yes | Signal name |
| `parameters` | array | No | Signal parameters (objects with `name` and optional `type`) |

**Example**:
```json
{
  "path": "res://scripts/player.gd",
  "signal_name": "health_changed",
  "parameters": [
    {"name": "old_value", "type": "int"},
    {"name": "new_value", "type": "int"}
  ]
}
```

#### `add_export`
Add an @export variable to a script.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Script file path |
| `var_name` | string | Yes | Variable name |
| `type` | string | Yes | Variable type (int, float, String, etc.) |
| `default_value` | string | No | Default value |
| `hint` | string | No | Export hint (range, enum, flags) |

**Example**:
```json
{
  "path": "res://scripts/player.gd",
  "var_name": "speed",
  "type": "float",
  "default_value": "100.0",
  "hint": "range(0.0, 500.0)"
}
```

#### `add_property`
Add a variable to a script.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Script file path |
| `var_name` | string | Yes | Variable name |
| `type` | string | No | Variable type |
| `default_value` | string | No | Default value |

### Node Tools

#### `add_node`
Add a node to the scene.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `parent_path` | string | Yes | Parent node path |
| `node_type` | string | Yes | Node type to add |
| `node_name` | string | Yes | Name for new node |
| `properties` | object | No | Initial properties |

#### `modify_node`
Modify node properties.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Node path |
| `properties` | object | Yes | Properties to set |

#### `delete_node`
Delete a node.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Node path to delete |

#### `get_node_info`
Get node information.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Node path |
| `include_children` | boolean | No | Include child info |

#### `rename_node`
Rename a node.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Node path |
| `new_name` | string | Yes | New name |

#### `reparent_node`
Move node to new parent.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Node path |
| `new_parent_path` | string | Yes | New parent path |

#### `connect_signal`
Connect a signal.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `source_path` | string | Yes | Source node path |
| `signal_name` | string | Yes | Signal name |
| `target_path` | string | Yes | Target node path |
| `method_name` | string | Yes | Method to call |

#### `attach_script`
Attach script to node.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Node path |
| `script_path` | string | Yes | Script file path |

#### `instance_scene`
Instance a scene as a child node.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `scene_path` | string | Yes | Path to scene file (.tscn) |
| `parent_path` | string | Yes | Parent node path |
| `name` | string | No | Custom name for instance |

**Returns**:
```json
{
  "node_path": "/root/Main/Enemy",
  "node_name": "Enemy",
  "scene_path": "res://scenes/enemy.tscn"
}
```

#### `duplicate_node`
Duplicate a node in the scene.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Node path to duplicate |
| `new_name` | string | No | Custom name for duplicate |

**Returns**:
```json
{
  "original_path": "/root/Main/Enemy",
  "duplicate_path": "/root/Main/Enemy2",
  "duplicate_name": "Enemy2"
}
```

### Runtime Tools

#### `run_project`
Run the project.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `debug` | boolean | No | Run in debug mode |

#### `run_scene`
Run a specific scene.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Scene to run |
| `debug` | boolean | No | Run in debug mode |

#### `stop_project`
Stop running project.

**Parameters**: None

#### `get_runtime_status`
Get runtime status.

**Parameters**: None

#### `get_debug_output`
Get debug output.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `lines` | number | No | Number of lines (default: 100) |

#### `reload_scene`
Reload current scene.

**Parameters**: None
