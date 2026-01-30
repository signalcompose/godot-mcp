---
description: Setup Godot MCP plugin in your Godot project
---

Setup the Godot MCP plugin in a Godot project.

## Steps

1. **Find Godot Project**
   - Ask the user for the path to their Godot project if not obvious
   - Verify the project has a `project.godot` file
   - If the user is already working in a Godot project directory, use that

2. **Determine Plugin Source**
   - If running from the godot-mcp repository: use `godot-plugin/addons/godot_mcp/`
   - If running from npm package: use the installed package's `godot-plugin/addons/godot_mcp/`
   - The plugin source should contain: `plugin.cfg`, `plugin.gd`, `handlers/`

3. **Copy Plugin**
   - Create `addons/` directory in the Godot project if it doesn't exist
   - Copy the entire `godot_mcp` folder to `{godot_project}/addons/godot_mcp/`
   - Verify all required files are copied:
     - `plugin.cfg`
     - `plugin.gd`
     - `handlers/` directory with handler scripts

4. **Verify Installation**
   - Confirm the plugin files exist at the destination
   - List the copied files for user verification

5. **Provide Next Steps**
   Tell the user:
   - Open the project in Godot Editor
   - Go to Project > Project Settings > Plugins
   - Enable "Godot MCP"
   - The plugin should start a WebSocket server on port 6505
   - They can then use `/godot-mcp:status` to verify the connection

## Important Notes

- If the plugin already exists at the destination, ask the user if they want to overwrite it
- If copying fails, provide troubleshooting steps
- The Godot Editor must be restarted (or the plugin disabled/re-enabled) to load the new plugin
