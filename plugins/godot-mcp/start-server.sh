#!/bin/bash
set -e

# Get the absolute path to the mcp-server directory
SERVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/mcp-server" && pwd)"
cd "$SERVER_DIR"

# Check if dist exists and is up to date
if [ ! -f "dist/index.js" ] || [ "package.json" -nt "dist/index.js" ]; then
  echo "Building MCP server..." >&2
  npm install >&2
  npm run build >&2
fi

# Start the server
exec node dist/index.js
