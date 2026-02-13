#!/bin/bash
set -e

# Get the absolute path to the mcp-server directory
SERVER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/mcp-server" && pwd)"
cd "$SERVER_DIR"

# Check if dependencies or dist need to be built
if [ ! -d "node_modules" ] || [ ! -f "dist/index.js" ] || [ "package.json" -nt "dist/index.js" ]; then
  echo "Building MCP server..." >&2
  if ! npm install >&2; then
    echo "Error: Failed to install dependencies. Check network connection and package.json." >&2
    exit 1
  fi
  if ! npm run build >&2; then
    echo "Error: Failed to build MCP server. Check TypeScript source for errors." >&2
    exit 1
  fi
fi

# Start the server
exec node dist/index.js
