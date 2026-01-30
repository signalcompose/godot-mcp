---
description: Best practices for Godot game development with Claude Code
triggers:
  - "godot"
  - "gdscript"
  - "game development"
  - "scene"
  - "node"
---

# Godot Development Best Practices

## Scene Organization
- Use meaningful node names (PascalCase)
- Keep scene trees shallow when possible
- Use scene inheritance for variants
- Separate visual and logic nodes

## GDScript Conventions
- Use snake_case for variables and functions
- Use PascalCase for classes and nodes
- Prefer signals over direct references
- Use @export for inspector-editable properties
- Use @onready for node references

## Common Patterns
- Autoload for global state (singletons)
- State machines for complex behavior
- Object pooling for frequently spawned objects
- Resource files for data-driven design

## MCP Tools Available
- `godot_connect`: Verify connection to Godot Editor
- `get_project_info`: Get project settings and structure
- `list_scenes` / `read_scene`: Explore scene files
- `list_scripts` / `read_script`: Explore GDScript files
- `create_script` / `modify_script`: Write GDScript code
- `add_node` / `modify_node` / `delete_node`: Edit scene structure
- `run_project` / `run_scene`: Execute and test
