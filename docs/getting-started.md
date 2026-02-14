# Getting Started with Godot MCP

This guide walks you through setting up Godot MCP in a new Godot project from scratch.

## Overview

**What you'll accomplish:**
- Create a new Godot project
- Install and configure the Godot MCP plugin
- Connect Claude Code to your Godot Editor
- Execute your first Godot commands via Claude

**Time required:** ~10 minutes

## Prerequisites

> **Important**: Godot 4.6+ is required. The plugin will crash on startup with Godot 4.5 or earlier.

Before you begin, ensure you have:

- **Godot 4.6+** (required) - [Download from godotengine.org](https://godotengine.org/download/)
- **Node.js 20+** - Required for the MCP server
- **Claude Code** - With MCP support enabled

### Verify Installation

```bash
# Check Godot version (open Godot Editor → Help → About)
# Should be 4.6.0 or higher

# Check Node.js version
node --version  # Should be v20.0.0 or higher
```

## Step 1: Create a New Godot Project

1. **Launch Godot Editor**

2. **Create New Project**:
   - Click **"New Project"** in the Project Manager
   - Set **Project Name**: e.g., `MyGame`
   - Set **Project Path**: Choose a location (e.g., `~/GodotProjects/MyGame`)
   - Select **Renderer**: Compatibility (recommended for testing)
   - Click **"Create & Edit"**

3. **Verify Project Creation**:
   - The Godot Editor should open with an empty project
   - Note the project path - you'll need it in the next step

## Step 2: Open Your Project in Claude Code

Navigate to your project directory and start Claude Code:

```bash
# Navigate to your Godot project
cd ~/GodotProjects/MyGame

# Launch Claude Code
claude
```

> **Note**: If you're using the Claude Code desktop app, open the project folder from the app's file menu.

### (Optional) Initialize Project Settings

If this is your first time using Claude Code with a new project, it's recommended to run:

```
/init
```

This will:
- Create a `.claude/` directory
- Allow you to manage project-specific settings
- Optionally create a CLAUDE.md (project instructions file)

> **Note**: `/init` can be skipped, but is recommended as a best practice for project management.

## Step 3: Install Godot MCP Plugin

1. **Register the marketplace:**
   ```
   /plugin marketplace add signalcompose/godot-mcp
   ```

2. **Install the plugin:**
   ```
   /plugin install godot-mcp
   ```

   Choose an install scope:
   - **Install for you (user scope)** - Install for your user only (recommended)
   - **Install for all collaborators on this repository (project scope)** - For all collaborators
   - **Install for you, in this repo only (local scope)** - This repo only

   > **Recommended**: Choose "Install for you (user scope)" for personal use.

3. **Restart Claude Code** to load the plugin.

4. **Run the setup command:**
   ```
   /godot-mcp:setup
   ```

   This will:
   - Detect your Godot project automatically
   - Copy the Godot Editor plugin to `addons/godot_mcp/`
   - Verify the installation

### Updating an Existing Installation

If the plugin is already installed and you need to update to the latest version, use one of these methods:

**Method A: Remove and Reinstall (Recommended)**

```
/plugin remove godot-mcp
/plugin install godot-mcp
```

After reinstalling, restart Claude Code and run `/godot-mcp:setup` again.

**Method B: Delete the Plugin Cache**

```bash
rm -rf ~/.claude/plugins/cache/godot-mcp/
```

After deleting the cache, restart Claude Code. The latest version will be downloaded automatically on the next launch.

> **Note**: The MCP server keeps its code in memory at startup, so restarting Claude Code is required after updating the plugin.

## Step 4: Enable the Plugin in Godot Editor

1. **Open Project Settings**:
   - In Godot Editor: **Project → Project Settings**

2. **Navigate to Plugins**:
   - Click the **Plugins** tab

3. **Enable Godot MCP**:
   - Find **"Godot MCP"** in the plugin list
   - Check the **"Enable"** checkbox

4. **Verify Plugin Started**:
   - Check the **Output** panel at the bottom of the editor
   - You should see: `[Godot MCP] WebSocket server started on port 6505`

> **Tip**: If you don't see the plugin, try closing and reopening the project.

## Step 5: Verify Connection

In Claude Code, check the connection status:

```
/godot-mcp:status
```

**Expected output:**
```
✅ Connected
- Godot Version: 4.6.0
- Project: MyGame
- Available Tools: 126+
```

If you see `❌ Disconnected`, see the [Troubleshooting](#troubleshooting) section below.

## Step 6: Try Your First Commands

Now that everything is connected, try these commands in Claude Code:

### Get Project Information
```
What's the project name and path?
```

Claude will use the `get_project_info` tool to fetch details.

### List Resources
```
List all scenes in this project
```

Since it's a new project, you'll see an empty list.

### Create Your First Scene
```
Create a new scene called "Player" with a CharacterBody2D as the root node
```

Claude will:
1. Create `Player.tscn`
2. Add a CharacterBody2D node
3. Save the scene

### Open the Scene in Godot
Switch to Godot Editor and you should see `Player.tscn` in the FileSystem panel!

## Next Steps

Now that you're set up, explore what you can do:

- **Read the [User Guide](user-guide.md)** for detailed tool documentation
- **Try the [Verification Guide](verification-guide.md)** to build a complete game
- **Explore natural language commands** - just describe what you want!

### Example Workflows

**Adding a sprite to your player:**
```
Add a Sprite2D node to the Player scene and set its texture to icon.svg
```

**Creating a script:**
```
Create a player movement script that extends CharacterBody2D with WASD controls
```

**Running the project:**
```
Run the project
```

## Tips

### Launching Godot from the Command Line

You can launch Godot Editor directly from the terminal with the `--path` flag to skip the Project Manager:

```bash
godot --editor --path /path/to/your/project
```

This opens the editor immediately with your project and keeps log output visible in the terminal — useful for debugging plugin issues.

> **Note**: Without `--path`, passing the project directory as a positional argument may open the Project Manager instead. The `--path` flag is required in Godot 4.6+.

## Troubleshooting

### Plugin Not Visible in Godot

**Symptoms**: "Godot MCP" doesn't appear in the Plugins list

**Solutions**:
1. Verify the plugin files exist at `addons/godot_mcp/`
2. Check that `plugin.cfg` exists in that directory
3. Close and reopen the project in Godot Editor
4. Try restarting Godot Editor completely

### Connection Failed

**Symptoms**: `/godot-mcp:status` shows "Disconnected"

**Solutions**:
1. **Check Godot Editor is running**:
   - The editor must be open with your project loaded

2. **Verify plugin is enabled**:
   - Project → Project Settings → Plugins → Godot MCP should be checked

3. **Check the Output panel**:
   - Look for `[Godot MCP] WebSocket server started on port 6505`
   - If you see errors, the port might be in use

4. **Port conflict**:
   - Check if port 6505 is already in use:
     ```bash
     lsof -i :6505
     ```
   - If needed, change the port in `.mcp.json`:
     ```json
     "env": {
       "GODOT_MCP_PORT": "6506"
     }
     ```

5. **Restart both applications**:
   - Disable the plugin in Godot
   - Restart Claude Code
   - Re-enable the plugin in Godot
   - Try connecting again

### Godot Crashes on Startup

**Symptoms**: Godot Editor crashes when loading the plugin

```
ERROR: Parse Error: Too few arguments for "add_undo_method()" call
```

**Cause**: Using Godot 4.5 or earlier

**Solutions**:
1. Upgrade Godot to 4.6+:
   - Download the latest version from [godotengine.org](https://godotengine.org/download/)

2. Verify the version:
   ```bash
   godot --version  # Should be 4.6.0 or higher
   ```

### Tools Not Working

**Symptoms**: Commands fail or timeout

**Solutions**:
1. Run diagnostics:
   ```
   /godot-mcp:debug
   ```

2. Check Godot's Output panel for error messages

3. Verify your Godot version is 4.6.0 or higher

## Getting Help

If you encounter issues:

1. **Check the documentation**:
   - [User Guide](user-guide.md) - Detailed tool reference
   - [Architecture](architecture.md) - How the system works
   - [Verification Guide](verification-guide.md) - Comprehensive testing

2. **Run diagnostics**:
   ```
   /godot-mcp:debug
   ```

3. **Report issues**:
   - GitHub: [signalcompose/godot-mcp](https://github.com/signalcompose/godot-mcp/issues)
   - Include diagnostic output and Godot version

## What's Next?

You're ready to start building! Here are some ideas:

- **Build a 2D platformer** - Follow the verification guide
- **Experiment with scripting** - Create AI behaviors with natural language
- **Explore the tools** - Check out all 126+ available commands
- **Automate your workflow** - Use Claude to speed up repetitive tasks

Happy game development! 🎮
