---
description: Diagnose Godot MCP connection issues with detailed diagnostics
---

Run comprehensive diagnostics for the Godot MCP setup:

1. Check MCP server process status
2. Test WebSocket connection to Godot (port 6505 or GODOT_MCP_PORT)
3. Verify Godot Editor is running
4. Check if godot_mcp plugin is installed and enabled
5. Review recent error logs

Output a detailed diagnostic report:
- MCP Server: [running/not running]
- WebSocket: [connected/disconnected/timeout]
- Godot Editor: [running/not detected]
- Plugin Status: [enabled/disabled/not installed]
- Errors: [list any errors found]
- Recommendations: [specific actions to resolve issues]
