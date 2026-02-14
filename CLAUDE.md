# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build Commands

### MCP Server (TypeScript)
```bash
cd plugins/godot-mcp/mcp-server
npm install          # Install dependencies
npm run build        # Build TypeScript to dist/
npm run dev          # Watch mode for development
npm start            # Run the built server
```

### Testing
1. Open `test-project/` in Godot 4.4+ Editor
2. Enable "Godot MCP" plugin in Project Settings > Plugins
3. Run the MCP server to connect

## Architecture

This project has three main components that communicate via different protocols:

### 1. MCP Server (`plugins/godot-mcp/mcp-server/`)
TypeScript server using `@modelcontextprotocol/sdk`. Entry point: `src/index.ts`
- Communicates with Claude Code via **stdio** (MCP protocol)
- Communicates with Godot via **WebSocket** (port 6505)
- Tool definitions in `src/tools/` map to Godot handler methods

### 2. Godot Plugin (`godot-plugin/addons/godot_mcp/`)
GDScript EditorPlugin. Entry point: `plugin.gd`
- Runs a WebSocket server on port 6505
- Routes incoming requests to handlers in `handlers/`
- Handler methods follow pattern: `handle_{action}(params: Dictionary) -> Dictionary`

### 3. Claude Code Plugin (`plugins/godot-mcp/`)
Plugin distribution for Claude Code Marketplace.
- `.mcp.json` configures how Claude Code launches the MCP server
- `commands/` contains slash command definitions
- `skills/` contains development guidance

## Communication Flow

```
Claude Code → MCP Server (stdio) → WebSocket → Godot Plugin → Handler
                                                                  ↓
Claude Code ← MCP Server (stdio) ← WebSocket ← Godot Plugin ← Result
```

Request format (WebSocket JSON):
```json
{"id": "req_1", "method": "scene.read", "params": {"path": "res://..."}}
```

Method naming: `{category}.{action}` maps to `handlers/{category}_handler.gd::handle_{action}`

## Code Style

### TypeScript
- ES modules with `.js` extension in imports
- Zod for parameter validation
- Async/await for WebSocket communication
- Unused variables: Use `_` prefix (e.g., `const [_, pending]`)
- Generic tool execute: Cast as `(tool.execute as (args: unknown) => Promise<unknown>)(args)`

### GDScript
- `@tool` annotation required for editor plugin code
- snake_case for functions and variables
- Handler return format: `{"result": ...}` or `{"error": "message"}`

## Key Files

- `plugins/godot-mcp/mcp-server/src/godot-client.ts` - WebSocket client, singleton pattern
- `godot-plugin/addons/godot_mcp/plugin.gd` - WebSocket server, request routing
- `plugins/godot-mcp/.mcp.json` - MCP server configuration for distribution

## Development Principles

### DDD (Documentation Driven Development)

Write documentation BEFORE or WITH implementation changes.

Documentation structure:
- `docs/INDEX.md` - Central documentation index
- `docs/requirements.md` - Functional/non-functional requirements
- `docs/specifications.md` - API specifications
- `docs/architecture.md` - System design diagrams
- `docs/development-guide.md` - Development workflow
- `docs/onboarding.md` - New contributor guide

### TDD (Test Driven Development)

Write tests before implementation:
1. Write a failing test
2. Write minimal code to pass
3. Refactor

Test location: `plugins/godot-mcp/mcp-server/tests/`

### DRY (Don't Repeat Yourself)

Avoid code duplication:
- Extract common logic into shared utilities
- Use constants for repeated values
- Prefer composition over copy-paste

## Git Workflow

**This project uses Git Flow. Follow these rules strictly.**

### Protected Branches

- `main` - Production releases only
- `develop` - Integration branch (if exists)

### Branch Rules

1. **NEVER commit directly to `main` or `develop`**
2. **Always create a feature branch for any changes**
3. **Use Pull Requests for merging**

### Branch Naming

```
feature/<description>    # New features
fix/<description>        # Bug fixes
docs/<description>       # Documentation updates
refactor/<description>   # Code refactoring
```

### Workflow

1. Create feature branch from `develop` (or `main` if no `develop`):
   ```bash
   git checkout -b feature/my-feature
   ```

2. Make changes and commit

3. Push and create Pull Request:
   ```bash
   git push -u origin feature/my-feature
   ```

4. After PR review and merge, delete the feature branch

### Pre-Work Checklist

Before starting any work:
```bash
git branch --show-current  # Verify NOT on main/develop
```

If on protected branch, switch immediately:
```bash
git checkout -b feature/<description>
```

## MCP SDK Tasks API Monitoring

**Important**: The MCP Tasks API implementation uses stable protocol types, but the SDK's experimental helpers may become stable over time.

### Session Start Check

At the start of each session involving MCP Tasks code, check the SDK status:

1. **Check current SDK version**:
   ```bash
   cd plugins/godot-mcp/mcp-server && npm list @modelcontextprotocol/sdk
   ```

2. **Check for experimental helpers stability**:
   - Look for `server.experimental.tasks.*` in SDK source or documentation
   - Check release notes: https://github.com/modelcontextprotocol/typescript-sdk/releases
   - Search for `@experimental` annotations being removed

3. **If SDK helpers become stable**:
   - Consider migrating from manual handlers (`src/tasks/handlers.ts`) to SDK helpers
   - Benefits: Less code to maintain, better integration with SDK features
   - Update this section with migration notes

### Current Implementation

This project uses **stable protocol types** instead of experimental SDK helpers:

| Component | Location | Description |
|-----------|----------|-------------|
| Protocol Types | `@modelcontextprotocol/sdk/types.js` | `ListTasksRequestSchema`, `GetTaskRequestSchema`, `CancelTaskRequestSchema` |
| Task Store | `src/tasks/task-store.ts` | In-memory task state management |
| Handlers | `src/tasks/handlers.ts` | Manual request handlers |
| Godot Bridge | `job_manager.gd`, `task_handler.gd` | Godot-side job tracking |

This approach ensures stability even if SDK experimental APIs change.

## Docker Sandbox Environment (`docker sandbox run claude`)

以下は `docker sandbox run claude` でサンドボックス内から実行する場合の注意事項。
ローカル環境で直接 `claude` を実行する場合は該当しない。

### ネットワーク制限

- サンドボックスは Docker Desktop の `docker-sandbox` プラグインが管理するネットワーク内で動作
- **全ての直接 TCP 接続がブロックされる**（HTTP/HTTPS プロキシ経由のみ許可）
- プロキシ: `host.docker.internal:3128`

### Godot エディタとの接続

- Godot エディタは**ホスト側**で動作し、WebSocket サーバーをポート 6505 で待ち受け
- サンドボックス内の MCP サーバーからホスト側 Godot に接続するには以下が必要:
  - 環境変数 `GODOT_MCP_HOST=host.docker.internal`
  - `godot-client.ts` の HTTP プロキシサポート（`http-proxy-agent` 経由）
- プロジェクト設定の `env`（`~/.claude/projects/.../settings.json`）で `GODOT_MCP_HOST` を設定すると MCP サーバープロセスに注入される

### MCP プラグインキャッシュ

- サンドボックス内のプラグインキャッシュ: `~/.claude/plugins/cache/godot-mcp/godot-mcp/<hash>/mcp-server/dist/`
- 新しいツールを追加した場合: `npm run build` → キャッシュに `dist/` をコピー → セッション再起動
- 実行中の MCP サーバーは起動時のコードをメモリに保持するため、セッション再起動なしでは新ツールは反映されない

### npm 依存関係の変更時の注意

- ルートの `package.json` は **husky のみ**（workspace 設定なし）
- `plugins/godot-mcp/mcp-server/` は独立したパッケージとして自身の `package.json` と `package-lock.json` を持つ
- **依存関係を追加・変更した場合**: mcp-server ディレクトリ内で `npm install` を実行し、`package-lock.json` の更新をコミットに含めること
- **ルートの `package.json` に workspace を追加してはならない**: workspace 設定があると、CI で `npm ci` 実行時に npm がルートの lockfile を参照し、サブディレクトリの lockfile との不整合で失敗する

### git push の認証

- グローバル設定（`~/.claude/settings.json`）の `env` で `GITHUB_TOKEN` を設定
- `gh auth setup-git` でトークン認証を有効化すると `git push` が動作する
