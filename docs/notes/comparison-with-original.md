# signalcompose/godot-mcp と ee0pdt/Godot-MCP の違い

このドキュメントでは、オリジナルの [ee0pdt/Godot-MCP](https://github.com/ee0pdt/Godot-MCP) と、[signalcompose/godot-mcp](https://github.com/signalcompose/godot-mcp) の違いについて解説します。

> **Note**: signalcompose/godot-mcp は ee0pdt/Godot-MCP を参考にして**ゼロから再実装**したプロジェクトです。コードベースの直接的なフォークではなく、設計思想を参考にしつつ、Claude Code 向けに最適化した新規実装となっています。

## 概要

| 項目 | ee0pdt/Godot-MCP | signalcompose/godot-mcp |
|------|------------------|-------------------------|
| **対象** | Claude Desktop | Claude Code |
| **インストール** | 手動設定 | プラグイン / npm |
| **テスト** | なし | 189テスト (Vitest) |
| **CI/CD** | なし | GitHub Actions |
| **セキュリティ** | 基本的 | 入力検証・エラーサニタイズ |

## 主な改善点

### 1. Claude Code 統合

オリジナルはClaude Desktop向けでしたが、このプロジェクトは **Claude Code** に最適化されています。

- **プラグイン構造**: `.claude-plugin/` マニフェストによるマーケットプレイス対応
- **スラッシュコマンド**: `/godot-mcp:status`, `/godot-mcp:debug` で素早い診断
- **npm パッケージ**: `npx @signalcompose/godot-mcp` で即座に利用可能

### 2. セキュリティ強化

プロダクション環境での利用を想定したセキュリティ対策を実装しています。

#### 入力バリデーション

```typescript
// パストラバーサル攻撃の防止
validateResourcePath('res://../../../etc/passwd');  // → エラー

// Null byte injection の防止
validateNodePath('Player\0');  // → エラー

// GDScript識別子の検証
validateIdentifier('bad-signal', 'signal name');  // → エラー
```

- `res://` プロトコルの強制
- `..` によるパストラバーサルの検出・拒否
- null バイト (`\0`)、改行 (`\n`, `\r`) の検出
- ファイル拡張子のホワイトリスト検証
- パス長の制限

#### エラーサニタイゼーション

内部エラー情報がクライアントに漏洩しないよう、エラーメッセージをサニタイズしています。

```typescript
// 内部情報を含むエラー
new Error('Connection to ws://192.168.1.100:6505 failed: ECONNREFUSED');

// サニタイズ後
'Connection failed. Check if Godot Editor is running.'
```

### 3. テスト基盤

オリジナルにはテストがありませんでしたが、signalcompose/godot-mcp は **189件のユニットテスト** を含みます。

```
mcp-server/tests/
├── errors.test.ts          # エラーハンドリングのテスト
├── godot-client.test.ts    # WebSocketクライアントのテスト
├── validation.test.ts      # バリデーションのテスト
└── tools/
    ├── connection.test.ts  # 接続ツールのテスト
    ├── node.test.ts        # ノード操作のテスト
    ├── project.test.ts     # プロジェクト操作のテスト
    ├── runtime.test.ts     # ランタイム操作のテスト
    ├── scene.test.ts       # シーン操作のテスト
    └── script.test.ts      # スクリプト操作のテスト
```

テスト実行:
```bash
npm run test        # Watchモード
npm run test:run    # 1回実行
npm run test:coverage  # カバレッジ付き
```

### 4. エラーハンドリング改善

構造化されたエラーハンドリングシステムを導入しました。

```typescript
// 構造化エラークラス
class GodotMCPError extends Error {
  readonly code: ErrorCodeType;
  readonly details?: Record<string, unknown>;
}

// エラーコード例:
// - VALIDATION_ERROR: 入力値の検証エラー
// - CONNECTION_ERROR: 接続エラー
// - TIMEOUT: タイムアウト
// - GODOT_ERROR: Godotからのエラー
// - NOT_FOUND: リソースが見つからない

// sanitizeError関数で外部に安全なメッセージを返す
interface SanitizedError {
  code: string;
  message: string;
}
```

また、Godotからのメッセージ処理も改善:

- JSONパース失敗時の詳細ログ出力
- 未知のリクエストIDに対する警告
- IDなしメッセージの適切な処理

### 5. 開発体験向上

#### コード品質ツール

- **ESLint**: TypeScript用リンター（flat config）
- **Prettier**: コードフォーマッター
- **TypeScript**: strict mode 有効

#### 自動化

- **Husky**: pre-commit フックで自動チェック
  - lint-staged (ESLint + Prettier)
  - 型チェック
  - テスト実行
  - ビルド確認

- **GitHub Actions**: CI/CD パイプライン
  - lint, format check, typecheck
  - テスト実行
  - ビルド検証

#### ブランチ保護

- mainブランチへの直接pushを禁止
- CI通過必須
- PRレビュー必須（管理者は回避可能）

### 6. アーキテクチャの違い

```
ee0pdt/Godot-MCP:
├── server/           # MCPサーバー
└── addons/godot_mcp/ # Godotプラグイン

signalcompose/godot-mcp:
├── .claude-plugin/        # マーケットプレイス登録用メタデータ
├── plugins/godot-mcp/     # Claude Codeプラグイン配布物
│   ├── .claude-plugin/    # プラグインマニフェスト（実際の設定）
│   ├── .mcp.json          # MCP設定
│   ├── commands/          # スラッシュコマンド
│   └── skills/            # スキル
├── mcp-server/            # MCPサーバー（強化版）
│   ├── src/
│   │   ├── errors.ts      # エラーハンドリング
│   │   ├── validation.ts  # 入力バリデーション
│   │   └── tools/         # ツール実装
│   └── tests/             # テストスイート
├── godot-plugin/          # Godotプラグイン
└── test-project/          # テスト用Godotプロジェクト
```

## 移行ガイド

ee0pdt/Godot-MCP から移行する場合:

> **重要**: signalcompose/godot-mcp は独自実装のため、ee0pdt/Godot-MCP の Godot プラグインとは**互換性がありません**。両方のコンポーネント（MCPサーバーとGodotプラグイン）を入れ替える必要があります。

### 移行手順

1. **古いGodotプラグインを削除**
   - Godot Editor でプラグインを無効化
   - `addons/godot_mcp/` フォルダを削除

2. **新しいGodotプラグインをインストール**
   - signalcompose/godot-mcp の `godot-plugin/addons/godot_mcp/` をコピー
   - または `/godot-mcp:setup` コマンドを使用

3. **MCPサーバーを入れ替え**
   ```bash
   npx @signalcompose/godot-mcp
   ```

4. **Claude Code設定を更新**

```json
{
  "godot-mcp": {
    "type": "stdio",
    "command": "npx",
    "args": ["-y", "@signalcompose/godot-mcp"]
  }
}
```

### プラグインの違い

| 項目 | ee0pdt/Godot-MCP | signalcompose/godot-mcp |
|------|------------------|-------------------------|
| **WebSocketプロトコル** | 独自形式 | JSON-RPC風のメッセージング |
| **ハンドラー構成** | 単一ファイル | カテゴリ別分割 (`handlers/`) |
| **エラーハンドリング** | 基本的 | 構造化エラーレスポンス |
| **対応Godotバージョン** | 4.x | 4.4+ |

## まとめ

signalcompose/godot-mcp は、オリジナルの ee0pdt/Godot-MCP を参考に、以下の観点で新規実装しています:

- ✅ **Claude Code への最適化** - プラグイン構造、スラッシュコマンド
- ✅ **セキュリティ** - 入力バリデーション、エラーサニタイズ
- ✅ **品質保証** - 189件のテスト、CI/CD
- ✅ **開発体験** - ESLint, Prettier, Husky
- ✅ **保守性** - 構造化エラー、詳細ログ

オリジナルに感謝しつつ、プロダクション品質のツールとして発展させています。

---

**参照**:
- 参考プロジェクト: [ee0pdt/Godot-MCP](https://github.com/ee0pdt/Godot-MCP)
- 本プロジェクト: [signalcompose/godot-mcp](https://github.com/signalcompose/godot-mcp)
