# Godot MCP 入門ガイド

このガイドでは、新規Godotプロジェクトで Godot MCP をゼロからセットアップする手順を説明します。

## 概要

**このガイドで達成できること:**
- 新規Godotプロジェクトの作成
- Godot MCPプラグインのインストールと設定
- Claude CodeとGodot Editorの接続
- Claudeを通じた最初のGodotコマンドの実行

**所要時間:** 約10分

## 前提条件

開始する前に、以下がインストールされていることを確認してください:

- **Godot 4.4+** - [godotengine.org からダウンロード](https://godotengine.org/download/)
- **Node.js 20+** - MCPサーバーに必要
- **Claude Code** - MCP対応版

### インストール確認

```bash
# Godotのバージョン確認（Godot Editor → ヘルプ → Godotについて）
# 4.4.0以上である必要があります

# Node.jsのバージョン確認
node --version  # v20.0.0以上である必要があります
```

## ステップ1: 新規Godotプロジェクトを作成

1. **Godot Editorを起動**

2. **新規プロジェクトを作成**:
   - プロジェクトマネージャーで **「新規プロジェクト」** をクリック
   - **プロジェクト名**: 例: `MyGame`
   - **プロジェクトパス**: 任意の場所を選択（例: `~/GodotProjects/MyGame`）
   - **レンダラー**: Compatibility（テスト用に推奨）
   - **「作成して編集」** をクリック

3. **プロジェクト作成の確認**:
   - Godot Editorが空のプロジェクトで開くはずです
   - プロジェクトパスをメモしてください（次のステップで必要です）

## ステップ2: Claude Codeでプロジェクトを開く

プロジェクトディレクトリに移動し、Claude Codeを起動します:

```bash
# Godotプロジェクトに移動
cd ~/GodotProjects/MyGame

# Claude Codeを起動
claude
```

> **注意**: Claude Codeデスクトップアプリを使用している場合は、アプリのファイルメニューからプロジェクトフォルダを開いてください。

## ステップ3: Godot MCPプラグインをインストール

### 方法A: Claude Codeプラグインを使用（推奨）

Claude Codeで以下を実行:

```
/plugin install godot-mcp@signalcompose
```

プラグインを読み込むため、Claude Codeを再起動します。

再起動後、セットアップコマンドを実行:

```
/godot-mcp:setup
```

これにより:
- Godotプロジェクトが自動的に検出されます
- Godot Editorプラグインが `addons/godot_mcp/` にコピーされます
- インストールが確認されます

### 方法B: 手動インストール

手動インストールを希望する場合:

1. **MCPサーバーをグローバルにインストール**:
   ```bash
   npm install -g @signalcompose/godot-mcp
   ```

2. **Godotプラグインをコピー**:
   ```bash
   # npmグローバルパッケージの場所を確認
   npm root -g

   # プラグインをコピー（npm rootのパスに応じて調整）
   cp -r /path/to/npm/global/@signalcompose/godot-mcp/godot-plugin/addons/godot_mcp \
         ~/GodotProjects/MyGame/addons/
   ```

3. **Claude CodeでMCPを設定**:
   `.mcp.json` またはClaude Code設定に追加:
   ```json
   {
     "godot-mcp": {
       "type": "stdio",
       "command": "npx",
       "args": ["-y", "@signalcompose/godot-mcp"],
       "env": {
         "GODOT_MCP_PORT": "6505"
       }
     }
   }
   ```

## ステップ4: Godot Editorでプラグインを有効化

1. **プロジェクト設定を開く**:
   - Godot Editorで: **プロジェクト → プロジェクト設定**

2. **プラグインタブに移動**:
   - **プラグイン** タブをクリック

3. **Godot MCPを有効化**:
   - プラグインリストから **「Godot MCP」** を探す
   - **「有効」** チェックボックスをオン

4. **プラグイン起動の確認**:
   - エディタ下部の **出力** パネルを確認
   - 以下のメッセージが表示されるはずです: `[Godot MCP] WebSocket server started on port 6505`

> **ヒント**: プラグインが表示されない場合は、プロジェクトを一度閉じて再度開いてください。

## ステップ5: 接続確認

Claude Codeで接続状態を確認:

```
/godot-mcp:status
```

**期待される出力:**
```
✅ 接続中
- Godotバージョン: 4.4.0
- プロジェクト: MyGame
- 利用可能なツール: 90+
```

`❌ 切断中` と表示される場合は、下記の [トラブルシューティング](#トラブルシューティング) セクションを参照してください。

## ステップ6: 最初のコマンドを試す

すべての接続が完了したら、Claude Codeで以下のコマンドを試してみましょう:

### プロジェクト情報を取得
```
プロジェクト名とパスを教えて
```

Claudeが `get_project_info` ツールを使用して詳細を取得します。

### リソースを一覧表示
```
このプロジェクトの全シーンを一覧表示して
```

新規プロジェクトなので、空のリストが表示されます。

### 最初のシーンを作成
```
CharacterBody2Dをルートノードとする「Player」という名前の新しいシーンを作成して
```

Claudeが:
1. `Player.tscn` を作成
2. CharacterBody2Dノードを追加
3. シーンを保存

### Godotでシーンを開く
Godot Editorに切り替えると、ファイルシステムパネルに `Player.tscn` が表示されているはずです！

## 次のステップ

セットアップが完了したので、できることを探索しましょう:

- **[ユーザーガイド](user-guide.ja.md)を読む** - 詳細なツールドキュメント
- **[検証ガイド](verification-guide.md)を試す** - 完全なゲームを構築
- **自然言語コマンドを探索** - やりたいことを説明するだけ！

### ワークフロー例

**プレイヤーにスプライトを追加:**
```
PlayerシーンにSprite2Dノードを追加して、テクスチャをicon.svgに設定して
```

**スクリプトを作成:**
```
CharacterBody2Dを拡張するプレイヤー移動スクリプトを作成して。WASDキーで操作できるようにして
```

**プロジェクトを実行:**
```
プロジェクトを実行して
```

## トラブルシューティング

### Godotでプラグインが表示されない

**症状**: プラグインリストに「Godot MCP」が表示されない

**解決方法**:
1. プラグインファイルが `addons/godot_mcp/` に存在することを確認
2. そのディレクトリに `plugin.cfg` が存在することを確認
3. Godot Editorでプロジェクトを閉じて再度開く
4. Godot Editor自体を完全に再起動してみる

### 接続失敗

**症状**: `/godot-mcp:status` で「切断中」と表示される

**解決方法**:
1. **Godot Editorが実行中か確認**:
   - エディタがプロジェクトを開いた状態で起動している必要があります

2. **プラグインが有効になっているか確認**:
   - プロジェクト → プロジェクト設定 → プラグイン → Godot MCP がチェックされているか

3. **出力パネルを確認**:
   - `[Godot MCP] WebSocket server started on port 6505` を探す
   - エラーが表示される場合、ポートが使用中の可能性があります

4. **ポートの競合**:
   - ポート6505が既に使用中か確認:
     ```bash
     lsof -i :6505
     ```
   - 必要に応じて、`.mcp.json` でポートを変更:
     ```json
     "env": {
       "GODOT_MCP_PORT": "6506"
     }
     ```

5. **両方のアプリケーションを再起動**:
   - Godotでプラグインを無効化
   - Claude Codeを再起動
   - Godotでプラグインを再度有効化
   - 再度接続を試す

### ツールが機能しない

**症状**: コマンドが失敗するかタイムアウトする

**解決方法**:
1. 診断を実行:
   ```
   /godot-mcp:debug
   ```

2. Godotの出力パネルでエラーメッセージを確認

3. Godotのバージョンが4.4.0以上であることを確認

## ヘルプの入手

問題が発生した場合:

1. **ドキュメントを確認**:
   - [ユーザーガイド](user-guide.ja.md) - 詳細なツールリファレンス
   - [アーキテクチャ](architecture.md) - システムの仕組み
   - [検証ガイド](verification-guide.md) - 包括的なテスト

2. **診断を実行**:
   ```
   /godot-mcp:debug
   ```

3. **問題を報告**:
   - GitHub: [signalcompose/godot-mcp](https://github.com/signalcompose/godot-mcp/issues)
   - 診断出力とGodotバージョンを含めてください

## 次は何をしますか？

これで開発を始める準備が整いました！いくつかのアイデア:

- **2Dプラットフォーマーを構築** - 検証ガイドに従う
- **スクリプティングを試す** - 自然言語でAI動作を作成
- **ツールを探索** - 90以上の利用可能なコマンドをチェック
- **ワークフローを自動化** - Claudeで繰り返し作業を高速化

楽しいゲーム開発を！ 🎮
