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
| `project` | Project information, settings, and input actions |
| `scene` | Scene file operations |
| `script` | Script file operations and navigation |
| `node` | Scene tree node operations including groups and signals |
| `runtime` | Project execution control and debugging |
| `selection` | Editor node selection management |
| `classdb` | Class database queries |
| `undoredo` | Undo/redo history management |
| `filesystem` | File system operations and reimporting |
| `resource` | Resource existence and preview checking |
| `task` | Async job management (preview generation, etc.) |
| `animation` | Animation playback control |
| `audio` | Audio bus management |
| `theme` | Editor theme information |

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

#### `set_breakpoint`
Navigate to a specific line in a script (useful for inspecting where a breakpoint should be placed).

**NOTE**: Actual breakpoint toggling requires the `EditorDebuggerPlugin` which is not accessible via MCP. This tool opens the script at the specified line - set the breakpoint manually in the editor if needed.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Path to the script file |
| `line` | number | Yes | Line number to navigate to (1-based) |
| `enabled` | boolean | No | Requested state (for informational purposes only) |

#### `is_debugger_active`
Check if a scene is currently running.

**NOTE**: This checks if any scene is playing, not whether debug mode specifically is enabled.

**Parameters**: None

#### `is_debugger_breaked`
Query debugger break state.

**NOTE**: Actual break state detection requires `EditorDebuggerPlugin` access. This tool returns scene running status with a null `breaked` field. Check the Debugger panel in the editor for actual break state.

**Parameters**: None

#### `toggle_profiler`
Request to enable or disable the performance profiler.

**NOTE**: Profiler control requires `EditorDebuggerPlugin` or editor UI interaction. This tool acknowledges the request but cannot apply it programmatically. Use the Debugger > Profiler tab in the editor.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `enabled` | boolean | Yes | Requested profiler state (for informational purposes only) |

### Selection Tools

#### `get_selected_nodes`
Get the list of currently selected nodes in the Godot editor.

**Parameters**: None

**Returns**:
```json
{
  "selected_nodes": [
    {"name": "Player", "type": "CharacterBody2D", "path": "/root/Main/Player"}
  ],
  "count": 1
}
```

#### `select_node`
Add a node to the current selection in the Godot editor.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the node to select |

#### `deselect_node`
Remove a node from the current selection.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the node to deselect |

#### `clear_selection`
Clear all selected nodes in the Godot editor.

**Parameters**: None

### ClassDB Tools

#### `get_class_list`
Get the list of all registered classes in Godot.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `filter` | string | No | Optional filter pattern to match class names |

#### `get_class_hierarchy`
Get the inheritance hierarchy of a class (all parent classes).

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `class_name` | string | Yes | Name of the class to get hierarchy for |

#### `get_class_info`
Get detailed information about a class including methods, properties, and signals.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `class_name` | string | Yes | Name of the class |
| `include_methods` | boolean | No | Include method list (default: false) |
| `include_properties` | boolean | No | Include property list (default: true) |
| `include_signals` | boolean | No | Include signal list (default: true) |

#### `get_inherited_classes`
Get all classes that inherit from a specific class.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `class_name` | string | Yes | Name of the base class |
| `direct_only` | boolean | No | Only return direct children (default: false) |

### Undo/Redo Tools

#### `undo_action`
Undo the last action in the Godot editor.

**Parameters**: None

#### `redo_action`
Redo the previously undone action.

**Parameters**: None

#### `get_undo_history`
Get the undo/redo history information.

**Parameters**: None

#### `clear_undo_history`
Clear the undo/redo history for the current scene.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `confirm` | boolean | Yes | Must be true to confirm (this action cannot be undone) |

### FileSystem Tools

#### `scan_filesystem`
Scan the filesystem for changes and update the file system dock.

**Parameters**: None

#### `reimport_files`
Reimport specific files to update their cached versions.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `paths` | string[] | Yes | Array of resource paths to reimport |

#### `get_file_type`
Get the type/class of a file based on its import configuration.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Resource path to the file |

#### `update_file`
Notify the editor that a file has been modified externally.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Resource path to the file |

### Resource Tools

#### `resource_exists`
Check if a resource exists at the specified path.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Resource path to check |
| `type_hint` | string | No | Optional type hint for the resource |

#### `get_resource_preview`
Get a resource preview image asynchronously.

**NOTE**: This operation is asynchronous. The tool returns a `job_id` that can be polled using `job_get` or `job_get_result` to retrieve the preview data once generation completes.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Resource path to get preview for |

**Returns** (initial):
```json
{
  "job_id": "job_1234_1",
  "status": "pending",
  "message": "Preview generation started. Use task.get to check status."
}
```

**Returns** (after completion via `job_get_result`):
```json
{
  "path": "res://icon.svg",
  "preview": {
    "format": "png",
    "encoding": "base64",
    "data": "iVBORw0KGgoAAAANSUhEUgAA...",
    "width": 128,
    "height": 128
  },
  "thumbnail": {
    "format": "png",
    "encoding": "base64",
    "data": "...",
    "width": 64,
    "height": 64
  }
}
```

#### `check_resource_invalidation`
Check if a resource preview needs to be regenerated.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Resource path to check |

### Animation Tools

#### `play_animation`
Play an animation on an AnimationPlayer node.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the AnimationPlayer node |
| `animation_name` | string | Yes | Name of the animation to play |
| `backwards` | boolean | No | Play backwards (default: false) |
| `custom_speed` | number | No | Custom playback speed (default: 1.0) |

#### `stop_animation`
Stop the currently playing animation.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the AnimationPlayer node |
| `keep_state` | boolean | No | Keep current animation state (default: false) |

#### `pause_animation`
Pause or unpause the currently playing animation.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the AnimationPlayer node |
| `paused` | boolean | No | Whether to pause (true) or unpause (false) |

#### `get_animations`
Get the list of animations available on an AnimationPlayer node.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the AnimationPlayer node |

#### `seek_animation`
Seek to a specific position in the current animation.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the AnimationPlayer node |
| `position` | number | Yes | Position in seconds to seek to |
| `update` | boolean | No | Update state immediately (default: true) |

### Audio Tools

#### `get_audio_buses`
Get the list of all audio buses in the project.

**Parameters**: None

#### `set_bus_volume`
Set the volume of an audio bus in decibels.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `bus_name` | string | Yes | Name of the audio bus |
| `volume_db` | number | Yes | Volume in decibels (-80 to 24) |

#### `set_bus_mute`
Mute or unmute an audio bus.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `bus_name` | string | Yes | Name of the audio bus |
| `muted` | boolean | Yes | Whether the bus should be muted |

#### `add_bus_effect`
Add an audio effect to a bus.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `bus_name` | string | Yes | Name of the audio bus |
| `effect_type` | string | Yes | Type of effect (e.g., "AudioEffectReverb") |
| `at_position` | number | No | Position to insert the effect |

### Theme Tools

#### `get_editor_theme`
Get information about the current Godot editor theme.

**Parameters**: None

#### `get_theme_color`
Get a specific color from the editor theme.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `color_name` | string | Yes | Name of the color (e.g., "accent_color") |
| `node_type` | string | No | Node type context (default: "Editor") |

#### `get_theme_icon`
Get information about a theme icon.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `icon_name` | string | Yes | Name of the icon (e.g., "Node", "Script") |
| `node_type` | string | No | Node type context (default: "EditorIcons") |

### Extended Node Tools

#### `get_node_groups`
Get the list of groups a node belongs to.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the node |

#### `add_node_to_group`
Add a node to a group.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the node |
| `group_name` | string | Yes | Name of the group |
| `persistent` | boolean | No | Save group to scene file |

#### `remove_node_from_group`
Remove a node from a group.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the node |
| `group_name` | string | Yes | Name of the group |

#### `find_nodes`
Find child nodes matching a pattern or type.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the starting node |
| `pattern` | string | Yes | Pattern to match (supports * wildcard) |
| `type` | string | No | Optional type filter |
| `recursive` | boolean | No | Search recursively (default: true) |
| `owned` | boolean | No | Only match owned nodes (default: true) |

#### `reorder_node`
Change the position of a node among its siblings.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the node |
| `new_index` | number | Yes | New index position |

#### `get_signal_connections`
Get all signal connections from a node.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the node |
| `signal_name` | string | No | Filter by specific signal |

### Extended Script Tools

#### `get_open_scripts`
Get the list of all scripts currently open in the script editor.

**Parameters**: None

#### `goto_script_line`
Navigate to a specific line in a script.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Path to the script file |
| `line` | number | Yes | Line number (1-based) |
| `column` | number | No | Column number (1-based, default: 1) |

#### `get_breakpoints`
Get all breakpoints set in scripts.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | No | Path to a specific script (optional) |

#### `get_script_methods`
Get all methods defined in a script.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Path to the script file |
| `include_inherited` | boolean | No | Include inherited methods (default: false) |

#### `get_script_signals`
Get all signals defined in a script.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Path to the script file |

### Extended Project Tools

#### `save_all_scenes`
Save all currently open and modified scenes.

**Parameters**: None

#### `select_node_in_editor`
Select and focus on a node (opens in inspector).

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `node_path` | string | Yes | Path to the node |

#### `reload_scene_from_disk`
Reload a scene from disk, discarding unsaved changes.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `path` | string | Yes | Path to the scene file |

#### `get_editor_setting`
Get a Godot editor setting value.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `setting` | string | Yes | Setting path (e.g., "interface/editor/editor_language") |

#### `set_editor_setting`
Set a Godot editor setting value.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `setting` | string | Yes | Setting path |
| `value` | any | Yes | Value to set |

#### `get_input_actions`
Get all input actions defined in the project.

**Parameters**: None

#### `add_input_action`
Add a new input action to the project.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `action_name` | string | Yes | Name of the action |
| `deadzone` | number | No | Deadzone (0-1, default: 0.5) |

### Task/Job Tools

Tools for managing asynchronous operations like preview generation.

#### `job_list`
List all async jobs currently tracked by Godot.

**Parameters**: None

**Returns**:
```json
{
  "jobs": [
    {
      "id": "job_1234_1",
      "status": "completed",
      "method": "resource.get_preview",
      "params": {"path": "res://icon.svg"},
      "created_at": 1706745600000,
      "updated_at": 1706745601000,
      "completed_at": 1706745601000
    }
  ],
  "count": 1
}
```

#### `job_get`
Get the status and details of an async job.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `job_id` | string | Yes | The job ID returned from an async operation |

**Returns**:
```json
{
  "id": "job_1234_1",
  "status": "running",
  "method": "resource.get_preview",
  "params": {"path": "res://icon.svg"},
  "progress": 0.5,
  "progress_message": "Generating preview..."
}
```

**Job Status Values**:
| Status | Description |
|--------|-------------|
| `pending` | Job created but not started |
| `running` | Job is currently executing |
| `completed` | Job finished successfully (result available) |
| `failed` | Job failed (error message available) |
| `cancelled` | Job was cancelled |

#### `job_get_result`
Get the result of a completed job.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `job_id` | string | Yes | The job ID to get result for |

**Returns**: The job's result data (varies by job type). Returns error if job is not completed.

#### `job_cancel`
Cancel a pending or running job.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `job_id` | string | Yes | The job ID to cancel |

**Returns**:
```json
{
  "job_id": "job_1234_1",
  "cancelled": true
}
```

**Note**: Has no effect on already completed, failed, or cancelled jobs.
