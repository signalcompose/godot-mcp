---
description: Check Godot MCP connection status and show available tools
---

Check if Godot Editor is running with the MCP plugin enabled.

1. Verify the MCP server can connect to Godot via WebSocket
2. Show connection status (connected/disconnected)
3. List available MCP tools if connected
4. Show current project info if available

If not connected, provide troubleshooting steps:
- Ensure Godot Editor is open with a project
- Verify the godot_mcp plugin is enabled in Project Settings > Plugins
- Check that the WebSocket server is running on port 6505 (or GODOT_MCP_PORT)
