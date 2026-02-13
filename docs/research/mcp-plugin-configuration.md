# Research: Claude Code Plugin MCP Configuration

## 調査日
2026-02-13

## 調査目的
MCPサーバー接続失敗の根本原因調査と、`.mcp.json`および`plugin.json`の正しい設定方法の確立。

## 調査方法
- WebSearch: Claude Code MCP ドキュメント、Issue #9427
- Context7 MCP: Claude Code公式ドキュメント
- claude-code-guide agent: プラグイン設定の仕様確認
- 実機テスト: `--plugin-dir`によるローカルプラグイン読み込み

## 調査結果のサマリー

### 1. `plugin.json`の`mcpServers`と`.mcp.json`の関係

| 項目 | 内容 |
|------|------|
| **`plugin.json` `mcpServers`** | インラインMCPサーバー定義（オプション） |
| **`.mcp.json`** | 外部MCPサーバー設定ファイル（推奨） |
| **優先度** | `plugin.json`の`mcpServers`が`.mcp.json`を**上書き**する |
| **推奨** | `.mcp.json`を単一ソースとして使用 |

**重要な発見**: `plugin.json`にインライン`mcpServers`が存在すると、`.mcp.json`の設定が無視される。これが Issue #25, #27, #28 の真の根本原因だった。

### 2. `${CLAUDE_PLUGIN_ROOT}`環境変数

| 項目 | 内容 |
|------|------|
| **展開される場所** | `command`, `args`, `cwd`, `env`, `url`, `headers` |
| **展開の仕組み** | Claude Codeが`.mcp.json`読み込み時に文字列置換 |
| **プラグインルート`.mcp.json`** | 正しく展開される（Issue #28の仮説は誤り） |
| **command `.md`ファイル** | 展開されない（[#9354](https://github.com/anthropics/claude-code/issues/9354)） |

**重要な発見**: `${CLAUDE_PLUGIN_ROOT}`はプラグインルート`.mcp.json`で正しく展開される。Issue #28で「展開されない」と報告されたが、実際は`plugin.json`の`mcpServers`上書きが原因だった。

### 3. `.mcp.json`単独でのマーケットプレイス登録

| 項目 | 内容 |
|------|------|
| **`plugin.json`に`mcpServers`は必須？** | NO - 不要 |
| **`.mcp.json`だけで登録される？** | YES - 自動検出される |
| **根拠** | 公式ドキュメント: "Plugins define MCP servers in `.mcp.json` at the plugin root **or inline in `plugin.json`**" |

### 4. ローカル開発でのプラグインテスト

```bash
# 推奨: --plugin-dir フラグ
claude --plugin-dir ./plugins/godot-mcp

# 別ディレクトリから（絶対パス推奨）
cd /path/to/godot-project
claude --plugin-dir /absolute/path/to/plugins/godot-mcp
```

### 5. `bash -c`での`${BASH_SOURCE[0]}`

| 項目 | 内容 |
|------|------|
| **スクリプトファイル実行** | `${BASH_SOURCE[0]}`はスクリプトパスに設定される |
| **`bash -c`実行** | `${BASH_SOURCE[0]}`は**空**になる |
| **回避策** | `bash -c`ではなくスクリプトファイルを直接実行する |

## 推奨設定

### `.mcp.json`（推奨構成）

```json
{
  "godot-mcp": {
    "type": "stdio",
    "command": "${CLAUDE_PLUGIN_ROOT}/start-server.sh",
    "args": [],
    "cwd": "${CLAUDE_PLUGIN_ROOT}",
    "env": {
      "GODOT_MCP_PORT": "6505"
    }
  }
}
```

### `plugin.json`（推奨構成）

```json
{
  "name": "godot-mcp",
  "description": "Connect Claude Code to Godot 4.x game engine via MCP...",
  "author": { "name": "Signal compose" },
  "repository": "https://github.com/signalcompose/godot-mcp",
  "keywords": ["godot", "game-development", "mcp", "gdscript", "game-engine"]
}
```

`mcpServers`セクションは含めない。`.mcp.json`が単一のMCPサーバー設定ソース。

## Claude Code既知のバグ（2026-02-13時点）

| Issue | 内容 | godot-mcpへの影響 |
|-------|------|------------------|
| [#16143](https://github.com/anthropics/claude-code/issues/16143) | `plugin.json`のインライン`mcpServers`が一部ケースで無視される | `.mcp.json`を使用することで回避 |
| [#15308](https://github.com/anthropics/claude-code/issues/15308) | `--plugin-dir`でのMCP読み込み問題 | `.mcp.json`アプローチで緩和 |
| [#9354](https://github.com/anthropics/claude-code/issues/9354) | `${CLAUDE_PLUGIN_ROOT}`がcommand `.md`ファイルで展開されない | スラッシュコマンドでの使用に注意 |

## 教訓

1. **`plugin.json`と`.mcp.json`を同時に使わない** - 上書き動作が予測困難
2. **`.mcp.json`を単一ソースとする** - 公式ドキュメントでも推奨
3. **`${CLAUDE_PLUGIN_ROOT}`は信頼できる** - `.mcp.json`内では正しく展開される
4. **問題の切り分けが重要** - 変数展開の問題と思われたものが、実はファイル優先度の問題だった
5. **`bash -c`では`${BASH_SOURCE[0]}`が使えない** - インラインスクリプトでのディレクトリ解決には別のアプローチが必要

## 関連Issue/PR

- Issue #25 - MCP server fails to connect with module resolution error
- Issue #27 - `.mcp.json` execution working directory issue
- Issue #28 - `${CLAUDE_PLUGIN_ROOT}` variable expansion
- Issue #29 - Investigation report and recommended fix
- PR #24 - Auto-build feature
- PR #26 - Added `cwd` field to `.mcp.json`
- PR #30 - Final fix (remove mcpServers from plugin.json)

## 情報ソース

- [Claude Code MCP Docs](https://code.claude.com/docs/en/mcp)
- [Claude Code Plugins Reference](https://code.claude.com/docs/en/plugins-reference)
- [MCP JSON Configuration (FastMCP)](https://gofastmcp.com/integrations/mcp-json-configuration)
- [Claude Code Issue #16143](https://github.com/anthropics/claude-code/issues/16143)
- [Claude Code Issue #9354](https://github.com/anthropics/claude-code/issues/9354)
