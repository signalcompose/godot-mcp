# Godot MCP 動作確認ガイド

このガイドでは、Godot MCP Server が正しく動作することを確認するための手順を説明します。

## 目次

- [概要](#概要)
- [前提条件](#前提条件)
- [フェーズ1: 基本接続確認](#フェーズ1-基本接続確認-15分)
- [フェーズ2: 全ツール確認 - ゲーム作成シナリオ](#フェーズ2-全ツール確認---ゲーム作成シナリオ-60-90分)
- [検証結果チェックリスト](#検証結果チェックリスト)
- [トラブルシューティング](#トラブルシューティング)
- [参考資料](#参考資料)

## 概要

### 目的

Godot MCP Server の以下の機能が正常に動作することを確認します：
- MCP Server と Godot Editor 間の WebSocket 通信
- すべての主要ツールカテゴリの動作
- 実際のゲーム開発シナリオでの使用

### 確認内容

本ガイドは2つのフェーズで構成されています：

1. **フェーズ1: 基本接続確認** (所要時間: 約15分)
   - 環境のセットアップ
   - MCP Server のビルドと起動
   - Godot との接続確認
   - 基本的なツールの動作確認

2. **フェーズ2: 全ツール確認** (所要時間: 60-90分)
   - 2D コイン収集ゲームの作成
   - 90+ ツールの包括的なテスト
   - 実際の開発ワークフローのシミュレーション

### 期待される成果物

- 動作する 2D プラットフォーマーゲーム（Player、Enemy、Coin、UI を含む）
- すべての主要ツールカテゴリの動作確認
- トラブルシューティングのナレッジ

## 前提条件

### 必要なソフトウェア

以下のソフトウェアがインストールされている必要があります：

- **Node.js**: 20.0.0 以上
- **npm**: Node.js に付属
- **Godot**: 4.4.0 以上

### バージョン確認

```bash
# Node.js バージョン確認
node --version  # v20.0.0 以上であること

# npm バージョン確認
npm --version

# Godot バージョン確認
# Godot Editor を起動して Help > About で確認
```

### 作業ディレクトリの準備

```bash
# Godot MCP リポジトリのクローン（または既にある場合はそのディレクトリに移動）
cd /path/to/godot-mcp
```

## フェーズ1: 基本接続確認 (15分)

このフェーズでは、MCP Server と Godot Editor が正常に通信できることを確認します。

### 1. MCP Server のビルド

```bash
cd plugins/godot-mcp/mcp-server
npm install
npm run build
```

**期待される結果**:
- `dist/` ディレクトリが作成される
- `dist/index.js` が生成される
- ビルドエラーが発生しない

### 2. 新規 Godot プロジェクトの作成

1. **Godot Editor を起動**
2. **新規プロジェクトを作成**:
   - プロジェクト名: `GodotMCPTest`
   - プロジェクトパス: 任意の場所（例: `~/GodotProjects/GodotMCPTest`）
   - レンダラー: Compatibility（軽量）
3. **プロジェクトを開く**

### 3. Godot プラグインのインストール

```bash
# Godot MCP リポジトリのルートディレクトリで実行
cp -r godot-plugin/addons/godot_mcp ~/GodotProjects/GodotMCPTest/addons/
```

**Godot Editor での操作**:
1. メニューから **Project > Project Settings** を開く
2. **Plugins** タブを選択
3. **Godot MCP** プラグインを見つけて **Enable** にチェック
4. 下部のコンソールに `[Godot MCP] WebSocket server started on port 6505` と表示されることを確認

### 4. MCP Server の起動

新しいターミナルウィンドウを開いて：

```bash
cd /path/to/godot-mcp/mcp-server
npm start
```

**期待される出力**:
```
MCP Server running on stdio
Connecting to Godot on ws://localhost:6505...
```

> **注意**: この時点ではまだ接続は確立されていません。Claude Code 経由で `godot_connect` ツールを使用して接続します。

### 5. 接続確認（Claude Code を使用）

Claude Code で以下のツールを順番に実行します：

#### 5.1 接続の確立

**ツール**: `godot_connect`

**期待される結果**:
```json
{
  "connected": true,
  "godot_version": "4.4.0",
  "project_name": "GodotMCPTest",
  "project_path": "/path/to/GodotMCPTest"
}
```

✅ **確認項目**:
- [ ] `connected` が `true`
- [ ] `godot_version` が 4.4.0 以上
- [ ] `project_name` が作成したプロジェクト名と一致

#### 5.2 Ping テスト

**ツール**: `godot_ping`

**期待される結果**:
```json
{
  "success": true,
  "latency_ms": 5
}
```

✅ **確認項目**:
- [ ] `success` が `true`
- [ ] `latency_ms` が 500ms 以下（通常は 5-20ms）

#### 5.3 プロジェクト情報取得

**ツール**: `get_project_info`

**期待される結果**:
```json
{
  "project_name": "GodotMCPTest",
  "project_path": "/path/to/GodotMCPTest",
  "godot_version": "4.4.0"
}
```

✅ **確認項目**:
- [ ] プロジェクト情報が正しく取得できる

### 6. 基本ツールのテスト

各カテゴリから代表的なツールを1つずつテストします。

#### 6.1 Project Tools

**ツール**: `list_resources`

**パラメータ**:
```json
{
  "type": "tscn"
}
```

**期待される結果**:
- 空の配列 `[]`（新規プロジェクトのため）、またはデフォルトシーンのリスト

✅ **確認項目**:
- [ ] エラーなく実行完了

#### 6.2 Scene Tools

**ツール**: `list_scenes`

**期待される結果**:
- 空の配列または既存のシーン一覧

✅ **確認項目**:
- [ ] エラーなく実行完了

#### 6.3 Script Tools

**ツール**: `list_scripts`

**期待される結果**:
- 空の配列（新規プロジェクトのため）

✅ **確認項目**:
- [ ] エラーなく実行完了

#### 6.4 Runtime Tools

**ツール**: `get_runtime_status`

**期待される結果**:
```json
{
  "is_running": false
}
```

✅ **確認項目**:
- [ ] ランタイム状態が取得できる

---

**🎉 フェーズ1 完了**

基本的な接続と主要ツールが正常に動作することを確認できました。次のフェーズでは、実際のゲーム作成シナリオを通じて全ツールを確認します。

---

## フェーズ2: 全ツール確認 - ゲーム作成シナリオ (60-90分)

このフェーズでは、シンプルな2Dプラットフォーマーゲームを作成しながら、すべての主要ツールを網羅的にテストします。

### シナリオ概要

**作成するゲーム**: 2D コイン収集プラットフォーマー

**ゲーム要素**:
- **Player** (CharacterBody2D) - 左右移動とジャンプ
- **Ground** (StaticBody2D) - プラットフォーム
- **Coin** (Area2D) - 収集可能なアイテム
- **Enemy** (CharacterBody2D) - 左右に移動する敵
- **UI** (CanvasLayer) - スコア表示

**使用するツール数**: 約70ツール（90+ツールの大部分をカバー）

### ステップ1: プロジェクトセットアップ (5分)

#### 1.1 入力アクションの追加

**ツール**: `add_input_action`

プレイヤー操作用の入力アクションを追加します。

**パラメータ1** (move_left):
```json
{
  "action_name": "move_left",
  "key": "A"
}
```

**パラメータ2** (move_right):
```json
{
  "action_name": "move_right",
  "key": "D"
}
```

**パラメータ3** (jump):
```json
{
  "action_name": "jump",
  "key": "Space"
}
```

✅ **確認項目**:
- [ ] 入力アクションが追加される
- [ ] エラーなく実行完了

#### 1.2 入力アクション一覧の確認

**ツール**: `get_input_actions`

**期待される結果**:
- 追加した `move_left`, `move_right`, `jump` が含まれる

✅ **確認項目**:
- [ ] 追加したアクションが一覧に表示される

#### 1.3 プロジェクト設定の確認

**ツール**: `get_project_settings`

**パラメータ**:
```json
{
  "section": "application"
}
```

✅ **確認項目**:
- [ ] プロジェクト設定が取得できる

### ステップ2: Player シーンの作成 (10分)

#### 2.1 Player シーンの作成

**ツール**: `create_scene`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn",
  "root_node_type": "CharacterBody2D"
}
```

✅ **確認項目**:
- [ ] `Player.tscn` が作成される
- [ ] ルートノードが CharacterBody2D

#### 2.2 シーンをエディタで開く

**ツール**: `open_scene`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn"
}
```

✅ **確認項目**:
- [ ] Godot Editor で Player.tscn が開かれる

#### 2.3 現在のシーン情報を確認

**ツール**: `get_current_scene`

**期待される結果**:
```json
{
  "scene_path": "res://Player.tscn",
  "root_node": "CharacterBody2D",
  "is_modified": false
}
```

#### 2.4 Sprite2D ノードを追加

**ツール**: `add_node`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn",
  "parent_path": ".",
  "node_type": "Sprite2D",
  "node_name": "Sprite"
}
```

✅ **確認項目**:
- [ ] Sprite2D が Player の子として追加される

#### 2.5 CollisionShape2D ノードを追加

**ツール**: `add_node`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn",
  "parent_path": ".",
  "node_type": "CollisionShape2D",
  "node_name": "CollisionShape"
}
```

#### 2.6 ノード情報の取得

**ツール**: `get_node_info`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn",
  "node_path": "Sprite"
}
```

**期待される結果**:
- Sprite2D のプロパティ情報（position, scale, texture など）

✅ **確認項目**:
- [ ] ノード情報が正しく取得できる

#### 2.7 Sprite の位置を変更

**ツール**: `modify_node`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn",
  "node_path": "Sprite",
  "property": "modulate",
  "value": "Color(0, 0.5, 1, 1)"
}
```

✅ **確認項目**:
- [ ] Sprite の色が青系に変わる

#### 2.8 Player スクリプトの作成

**ツール**: `create_script`

**パラメータ**:
```json
{
  "script_path": "res://player.gd",
  "extends_class": "CharacterBody2D"
}
```

✅ **確認項目**:
- [ ] `player.gd` が作成される
- [ ] `extends CharacterBody2D` が含まれる

#### 2.9 スクリプト内容の確認

**ツール**: `read_script`

**パラメータ**:
```json
{
  "script_path": "res://player.gd"
}
```

**期待される結果**:
```gdscript
extends CharacterBody2D
```

#### 2.10 Export 変数の追加

**ツール**: `add_export`

**パラメータ1** (speed):
```json
{
  "script_path": "res://player.gd",
  "var_name": "speed",
  "var_type": "float",
  "default_value": "200.0"
}
```

**パラメータ2** (jump_force):
```json
{
  "script_path": "res://player.gd",
  "var_name": "jump_force",
  "var_type": "float",
  "default_value": "400.0"
}
```

✅ **確認項目**:
- [ ] Export 変数が追加される

#### 2.11 Property 変数の追加

**ツール**: `add_property`

**パラメータ**:
```json
{
  "script_path": "res://player.gd",
  "var_name": "gravity",
  "var_type": "float",
  "default_value": "980.0"
}
```

#### 2.12 _ready 関数の追加

**ツール**: `add_function`

**パラメータ**:
```json
{
  "script_path": "res://player.gd",
  "function_name": "_ready",
  "params": [],
  "return_type": "void",
  "body": "\tprint(\"Player ready\")"
}
```

✅ **確認項目**:
- [ ] `_ready()` 関数が追加される

#### 2.13 _physics_process 関数の追加

**ツール**: `add_function`

**パラメータ**:
```json
{
  "script_path": "res://player.gd",
  "function_name": "_physics_process",
  "params": ["delta: float"],
  "return_type": "void",
  "body": "\tvelocity.y += gravity * delta\n\tvar direction = Input.get_axis(\"move_left\", \"move_right\")\n\tvelocity.x = direction * speed\n\tif Input.is_action_just_pressed(\"jump\") and is_on_floor():\n\t\tvelocity.y = -jump_force\n\tmove_and_slide()"
}
```

#### 2.14 スクリプトメタデータの確認

**ツール**: `get_script_metadata`

**パラメータ**:
```json
{
  "script_path": "res://player.gd"
}
```

**期待される結果**:
```json
{
  "functions": ["_ready", "_physics_process"],
  "signals": [],
  "properties": ["speed", "jump_force", "gravity"]
}
```

✅ **確認項目**:
- [ ] 追加した関数とプロパティが含まれる

#### 2.15 スクリプトをノードにアタッチ

**ツール**: `attach_script`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn",
  "node_path": ".",
  "script_path": "res://player.gd"
}
```

✅ **確認項目**:
- [ ] Player ノードに player.gd がアタッチされる

#### 2.16 Player をグループに追加

**ツール**: `add_node_to_group`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn",
  "node_path": ".",
  "group_name": "player"
}
```

✅ **確認項目**:
- [ ] Player が "player" グループに追加される

#### 2.17 ノードのグループを確認

**ツール**: `get_node_groups`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn",
  "node_path": "."
}
```

**期待される結果**:
```json
{
  "groups": ["player"]
}
```

#### 2.18 シーンの保存

**ツール**: `save_scene`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn"
}
```

✅ **確認項目**:
- [ ] シーンが保存される
- [ ] エディタの保存マーク（*）が消える

#### 2.19 シーン構造の確認

**ツール**: `read_scene`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn"
}
```

**期待される結果**:
- ルートノード: CharacterBody2D
- 子ノード: Sprite2D, CollisionShape2D
- スクリプト: res://player.gd

✅ **確認項目**:
- [ ] ノード構造が正しい

### ステップ3: Coin シーンの作成 (8分)

#### 3.1 Coin シーンの作成

**ツール**: `create_scene`

**パラメータ**:
```json
{
  "scene_path": "res://Coin.tscn",
  "root_node_type": "Area2D"
}
```

#### 3.2 Sprite2D と CollisionShape2D の追加

**ツール**: `add_node` (2回実行)

**パラメータ1** (Sprite):
```json
{
  "scene_path": "res://Coin.tscn",
  "parent_path": ".",
  "node_type": "Sprite2D",
  "node_name": "Sprite"
}
```

**パラメータ2** (Collision):
```json
{
  "scene_path": "res://Coin.tscn",
  "parent_path": ".",
  "node_type": "CollisionShape2D",
  "node_name": "CollisionShape"
}
```

#### 3.3 Sprite の色を変更（金色）

**ツール**: `modify_node`

**パラメータ**:
```json
{
  "scene_path": "res://Coin.tscn",
  "node_path": "Sprite",
  "property": "modulate",
  "value": "Color(1, 0.84, 0, 1)"
}
```

#### 3.4 Coin スクリプトの作成

**ツール**: `create_script`

**パラメータ**:
```json
{
  "script_path": "res://coin.gd",
  "extends_class": "Area2D"
}
```

#### 3.5 collected シグナルの追加

**ツール**: `add_signal`

**パラメータ**:
```json
{
  "script_path": "res://coin.gd",
  "signal_name": "collected",
  "params": []
}
```

✅ **確認項目**:
- [ ] `signal collected` が追加される

#### 3.6 _ready 関数の追加

**ツール**: `add_function`

**パラメータ**:
```json
{
  "script_path": "res://coin.gd",
  "function_name": "_ready",
  "params": [],
  "return_type": "void",
  "body": "\tbody_entered.connect(_on_body_entered)"
}
```

#### 3.7 _on_body_entered 関数の追加

**ツール**: `add_function`

**パラメータ**:
```json
{
  "script_path": "res://coin.gd",
  "function_name": "_on_body_entered",
  "params": ["body: Node2D"],
  "return_type": "void",
  "body": "\tif body.is_in_group(\"player\"):\n\t\tcollected.emit()\n\t\tqueue_free()"
}
```

#### 3.8 スクリプトのシグナルを確認

**ツール**: `get_script_signals`

**パラメータ**:
```json
{
  "script_path": "res://coin.gd"
}
```

**期待される結果**:
```json
{
  "signals": ["collected"]
}
```

#### 3.9 スクリプトをアタッチして保存

**ツール**: `attach_script` → `save_scene`

### ステップ4: Enemy シーンの作成 (8分)

#### 4.1 Enemy シーンの作成

**ツール**: `create_scene`

**パラメータ**:
```json
{
  "scene_path": "res://Enemy.tscn",
  "root_node_type": "CharacterBody2D"
}
```

#### 4.2 Sprite2D と CollisionShape2D の追加

**ツール**: `add_node` (2回実行)

#### 4.3 Sprite の色を変更（赤色）

**ツール**: `modify_node`

**パラメータ**:
```json
{
  "scene_path": "res://Enemy.tscn",
  "node_path": "Sprite",
  "property": "modulate",
  "value": "Color(1, 0, 0, 1)"
}
```

#### 4.4 Enemy スクリプトの作成と関数追加

**ツール**: `create_script` → `add_export` → `add_function`

**Export 変数**:
- `speed: float = 100.0`
- `direction: int = 1`

**関数**:
- `_physics_process(delta: float)`: 左右移動ロジック

#### 4.5 スクリプトをアタッチして保存

### ステップ5: Main シーンの構築 (20分)

#### 5.1 Main シーンの作成

**ツール**: `create_scene`

**パラメータ**:
```json
{
  "scene_path": "res://Main.tscn",
  "root_node_type": "Node2D"
}
```

#### 5.2 Ground の作成

**ツール**: `add_node`

**パラメータ**:
```json
{
  "scene_path": "res://Main.tscn",
  "parent_path": ".",
  "node_type": "StaticBody2D",
  "node_name": "Ground"
}
```

#### 5.3 Ground に Sprite と Collision を追加

**ツール**: `add_node` (2回)

#### 5.4 Ground の位置とスケールを設定

**ツール**: `modify_node`

**パラメータ1** (position):
```json
{
  "scene_path": "res://Main.tscn",
  "node_path": "Ground",
  "property": "position",
  "value": "Vector2(400, 550)"
}
```

**パラメータ2** (scale):
```json
{
  "scene_path": "res://Main.tscn",
  "node_path": "Ground/Sprite",
  "property": "scale",
  "value": "Vector2(800, 50)"
}
```

#### 5.5 Player をインスタンス化

**ツール**: `instance_scene`

**パラメータ**:
```json
{
  "scene_path": "res://Main.tscn",
  "parent_path": ".",
  "instance_path": "res://Player.tscn",
  "instance_name": "Player"
}
```

✅ **確認項目**:
- [ ] Player.tscn が Main のシーンツリーに追加される

#### 5.6 Player の位置を設定

**ツール**: `modify_node`

**パラメータ**:
```json
{
  "scene_path": "res://Main.tscn",
  "node_path": "Player",
  "property": "position",
  "value": "Vector2(400, 300)"
}
```

#### 5.7 Coin をインスタンス化

**ツール**: `instance_scene`

**パラメータ**:
```json
{
  "scene_path": "res://Main.tscn",
  "parent_path": ".",
  "instance_path": "res://Coin.tscn",
  "instance_name": "Coin1"
}
```

#### 5.8 Coin を複製して複数配置

**ツール**: `duplicate_node` (3回)

**パラメータ1**:
```json
{
  "scene_path": "res://Main.tscn",
  "node_path": "Coin1",
  "new_name": "Coin2"
}
```

**パラメータ2**:
```json
{
  "scene_path": "res://Main.tscn",
  "node_path": "Coin1",
  "new_name": "Coin3"
}
```

✅ **確認項目**:
- [ ] Coin が複製される
- [ ] 新しい名前で追加される

#### 5.9 各 Coin の位置を変更

**ツール**: `modify_node` (3回)

#### 5.10 Enemy をインスタンス化

**ツール**: `instance_scene`

#### 5.11 UI レイヤーの追加

**ツール**: `add_node`

**パラメータ**:
```json
{
  "scene_path": "res://Main.tscn",
  "parent_path": ".",
  "node_type": "CanvasLayer",
  "node_name": "UI"
}
```

#### 5.12 スコアラベルの追加

**ツール**: `add_node`

**パラメータ**:
```json
{
  "scene_path": "res://Main.tscn",
  "parent_path": "UI",
  "node_type": "Label",
  "node_name": "ScoreLabel"
}
```

#### 5.13 Label のテキストとプロパティを設定

**ツール**: `modify_node`

**パラメータ1** (text):
```json
{
  "scene_path": "res://Main.tscn",
  "node_path": "UI/ScoreLabel",
  "property": "text",
  "value": "Score: 0"
}
```

**パラメータ2** (position):
```json
{
  "scene_path": "res://Main.tscn",
  "node_path": "UI/ScoreLabel",
  "property": "position",
  "value": "Vector2(10, 10)"
}
```

#### 5.14 Main スクリプトの作成

**ツール**: `create_script`

**パラメータ**:
```json
{
  "script_path": "res://main.gd",
  "extends_class": "Node2D"
}
```

#### 5.15 Main スクリプトにスコア管理を追加

**ツール**: `add_property` → `add_function`

**Property**:
```json
{
  "script_path": "res://main.gd",
  "var_name": "score",
  "var_type": "int",
  "default_value": "0"
}
```

**Function** (_ready):
```json
{
  "script_path": "res://main.gd",
  "function_name": "_ready",
  "params": [],
  "return_type": "void",
  "body": "\tfor coin in get_tree().get_nodes_in_group(\"coins\"):\n\t\tcoin.collected.connect(_on_coin_collected)"
}
```

**Function** (_on_coin_collected):
```json
{
  "script_path": "res://main.gd",
  "function_name": "_on_coin_collected",
  "params": [],
  "return_type": "void",
  "body": "\tscore += 1\n\t$UI/ScoreLabel.text = \"Score: \" + str(score)"
}
```

#### 5.16 Coin ノードをグループに追加

**ツール**: `add_node_to_group`

各 Coin (Coin1, Coin2, Coin3) を "coins" グループに追加

#### 5.17 ノードをパターンで検索

**ツール**: `find_nodes`

**パラメータ**:
```json
{
  "scene_path": "res://Main.tscn",
  "pattern": "Coin*"
}
```

**期待される結果**:
```json
{
  "nodes": ["Coin1", "Coin2", "Coin3"]
}
```

✅ **確認項目**:
- [ ] すべての Coin ノードが検索される

#### 5.18 シグナル接続の確認

**ツール**: `get_signal_connections`

**パラメータ**:
```json
{
  "scene_path": "res://Main.tscn",
  "node_path": "Coin1",
  "signal_name": "collected"
}
```

#### 5.19 Main スクリプトをアタッチ

**ツール**: `attach_script`

#### 5.20 すべてのシーンを保存

**ツール**: `save_all_scenes`

✅ **確認項目**:
- [ ] すべての開いているシーンが保存される
- [ ] 保存マークがすべて消える

### ステップ6: ランタイム確認 (10分)

#### 6.1 プロジェクトの実行

**ツール**: `run_project`

✅ **確認項目**:
- [ ] Godot でプロジェクトが実行される
- [ ] Player が表示される
- [ ] Coin が表示される

#### 6.2 ランタイム状態の確認

**ツール**: `get_runtime_status`

**期待される結果**:
```json
{
  "is_running": true
}
```

✅ **確認項目**:
- [ ] `is_running` が `true`

#### 6.3 デバッガのアクティブ状態確認

**ツール**: `is_debugger_active`

**期待される結果**:
```json
{
  "active": true
}
```

#### 6.4 プロジェクトの停止

**ツール**: `stop_project`

✅ **確認項目**:
- [ ] プロジェクトが停止される
- [ ] `get_runtime_status` で `is_running: false` になる

#### 6.5 特定シーンの実行

**ツール**: `run_scene`

**パラメータ**:
```json
{
  "scene_path": "res://Player.tscn"
}
```

✅ **確認項目**:
- [ ] Player シーンのみが実行される

#### 6.6 シーンのリロード

**ツール**: `reload_scene`

✅ **確認項目**:
- [ ] シーンがリロードされる

#### 6.7 プロジェクト停止

**ツール**: `stop_project`

### ステップ7: 追加機能の確認 (15分)

#### 7.1 ClassDB クエリ

**ツール**: `get_class_list`

**パラメータ**:
```json
{
  "filter": "Body2D"
}
```

**期待される結果**:
- CharacterBody2D, StaticBody2D, RigidBody2D などのリスト

✅ **確認項目**:
- [ ] Body2D 関連のクラスが取得できる

#### 7.2 クラス階層の取得

**ツール**: `get_class_hierarchy`

**パラメータ**:
```json
{
  "class_name": "CharacterBody2D"
}
```

**期待される結果**:
```json
{
  "hierarchy": ["Object", "Node", "CanvasItem", "Node2D", "CollisionObject2D", "PhysicsBody2D", "CharacterBody2D"]
}
```

✅ **確認項目**:
- [ ] 継承階層が正しく取得できる

#### 7.3 クラス情報の取得

**ツール**: `get_class_info`

**パラメータ**:
```json
{
  "class_name": "CharacterBody2D"
}
```

**期待される結果**:
- プロパティ: velocity, motion_mode など
- メソッド: move_and_slide(), is_on_floor() など

#### 7.4 継承クラスの取得

**ツール**: `get_inherited_classes`

**パラメータ**:
```json
{
  "base_class": "Node2D"
}
```

**期待される結果**:
- Sprite2D, AnimatedSprite2D, CollisionObject2D などのリスト

#### 7.5 Undo/Redo 履歴の確認

**ツール**: `get_undo_history`

**期待される結果**:
- 最近の操作履歴（ノード追加、プロパティ変更など）

✅ **確認項目**:
- [ ] 操作履歴が取得できる

#### 7.6 Undo 実行

**ツール**: `undo_action`

✅ **確認項目**:
- [ ] 最後の操作が元に戻る
- [ ] シーンツリーが更新される

#### 7.7 Redo 実行

**ツール**: `redo_action`

✅ **確認項目**:
- [ ] Undo した操作がやり直される

#### 7.8 ファイルシステムのスキャン

**ツール**: `scan_filesystem`

✅ **確認項目**:
- [ ] ファイルシステムが再スキャンされる
- [ ] FileSystem ドックが更新される

#### 7.9 ファイルタイプの取得

**ツール**: `get_file_type`

**パラメータ**:
```json
{
  "file_path": "res://Player.tscn"
}
```

**期待される結果**:
```json
{
  "type": "PackedScene"
}
```

#### 7.10 リソースの存在確認

**ツール**: `resource_exists`

**パラメータ**:
```json
{
  "resource_path": "res://player.gd"
}
```

**期待される結果**:
```json
{
  "exists": true
}
```

✅ **確認項目**:
- [ ] 存在するリソースで `true` が返る
- [ ] 存在しないリソースで `false` が返る

#### 7.11 現在編集中のスクリプトを取得

**ツール**: `get_current_script`

**期待される結果**:
- 現在開いているスクリプトのパス

#### 7.12 開いているスクリプト一覧

**ツール**: `get_open_scripts`

**期待される結果**:
- エディタで開いているすべてのスクリプトのリスト

#### 7.13 スクリプトの特定行に移動

**ツール**: `goto_script_line`

**パラメータ**:
```json
{
  "script_path": "res://player.gd",
  "line": 5
}
```

✅ **確認項目**:
- [ ] エディタのカーソルが指定行に移動する

#### 7.14 選択されたノードを取得

**ツール**: `get_selected_nodes`

#### 7.15 ノードを選択

**ツール**: `select_node`

**パラメータ**:
```json
{
  "scene_path": "res://Main.tscn",
  "node_path": "Player"
}
```

✅ **確認項目**:
- [ ] エディタで Player ノードが選択される

#### 7.16 ノードをエディタで選択

**ツール**: `select_node_in_editor`

**パラメータ**:
```json
{
  "scene_path": "res://Main.tscn",
  "node_path": "UI/ScoreLabel"
}
```

#### 7.17 選択をクリア

**ツール**: `clear_selection`

✅ **確認項目**:
- [ ] すべての選択が解除される

#### 7.18 エディタ設定の取得

**ツール**: `get_editor_setting`

**パラメータ**:
```json
{
  "setting_path": "interface/theme/preset"
}
```

#### 7.19 エディタテーマ情報の取得

**ツール**: `get_editor_theme`

**期待される結果**:
- テーマ情報（ダークモード/ライトモードなど）

#### 7.20 テーマカラーの取得

**ツール**: `get_theme_color`

**パラメータ**:
```json
{
  "name": "base_color",
  "theme_type": "Editor"
}
```

---

**🎉 フェーズ2 完了**

約70のツールを使用して、実際のゲーム作成シナリオを完了しました！

---

## 検証結果チェックリスト

### 接続関連

- [ ] MCP Server が正常に起動する
- [ ] Godot Editor との WebSocket 接続が確立される
- [ ] Ping レイテンシが 500ms 以下

### ツールカテゴリ別

#### Connection Tools (3/3)
- [ ] `godot_connect` - 接続確立
- [ ] `godot_status` - 接続状態確認
- [ ] `godot_ping` - 疎通確認

#### Project Tools (6/10)
- [ ] `get_project_info` - プロジェクト情報取得
- [ ] `list_resources` - リソース一覧
- [ ] `get_project_settings` - プロジェクト設定取得
- [ ] `save_all_scenes` - すべてのシーンを保存
- [ ] `get_input_actions` - 入力アクション一覧
- [ ] `add_input_action` - 入力アクション追加

#### Scene Tools (7/7)
- [ ] `create_scene` - シーン作成
- [ ] `read_scene` - シーン構造読み取り
- [ ] `open_scene` - シーンを開く
- [ ] `save_scene` - シーン保存
- [ ] `get_current_scene` - 現在のシーン情報
- [ ] `list_scenes` - シーン一覧
- [ ] `reload_scene_from_disk` - ディスクからリロード

#### Script Tools (11/14)
- [ ] `create_script` - スクリプト作成
- [ ] `read_script` - スクリプト読み取り
- [ ] `modify_script` - スクリプト変更
- [ ] `get_script_metadata` - メタデータ取得
- [ ] `add_function` - 関数追加
- [ ] `add_signal` - シグナル追加
- [ ] `add_export` - Export 変数追加
- [ ] `add_property` - プロパティ追加
- [ ] `get_current_script` - 現在のスクリプト
- [ ] `goto_script_line` - 行に移動
- [ ] `get_open_scripts` - 開いているスクリプト一覧

#### Node Tools (15/17)
- [ ] `add_node` - ノード追加
- [ ] `modify_node` - ノードプロパティ変更
- [ ] `delete_node` - ノード削除
- [ ] `get_node_info` - ノード情報取得
- [ ] `rename_node` - ノードリネーム
- [ ] `reparent_node` - 親変更
- [ ] `connect_signal` - シグナル接続
- [ ] `attach_script` - スクリプトアタッチ
- [ ] `instance_scene` - シーンインスタンス化
- [ ] `duplicate_node` - ノード複製
- [ ] `get_node_groups` - ノードグループ取得
- [ ] `add_node_to_group` - グループに追加
- [ ] `find_nodes` - ノード検索
- [ ] `get_signal_connections` - シグナル接続状態確認
- [ ] `select_node_in_editor` - エディタで選択

#### Runtime Tools (6/10)
- [ ] `run_project` - プロジェクト実行
- [ ] `run_scene` - シーン実行
- [ ] `stop_project` - 実行停止
- [ ] `get_runtime_status` - ランタイム状態
- [ ] `reload_scene` - シーンリロード
- [ ] `is_debugger_active` - デバッガ状態

#### Selection Tools (4/4)
- [ ] `get_selected_nodes` - 選択ノード取得
- [ ] `select_node` - ノード選択
- [ ] `deselect_node` - 選択解除
- [ ] `clear_selection` - すべて選択解除

#### ClassDB Tools (4/4)
- [ ] `get_class_list` - クラス一覧
- [ ] `get_class_hierarchy` - クラス階層
- [ ] `get_class_info` - クラス情報
- [ ] `get_inherited_classes` - 継承クラス一覧

#### Undo/Redo Tools (3/4)
- [ ] `undo_action` - 元に戻す
- [ ] `redo_action` - やり直す
- [ ] `get_undo_history` - 履歴取得

#### FileSystem Tools (2/4)
- [ ] `scan_filesystem` - ファイルシステムスキャン
- [ ] `get_file_type` - ファイルタイプ取得

#### Resource Tools (1/3)
- [ ] `resource_exists` - リソース存在確認

#### Editor Tools (2/4)
- [ ] `get_editor_setting` - エディタ設定取得
- [ ] `get_editor_theme` - テーマ情報取得

#### Theme Tools (1/3)
- [ ] `get_theme_color` - テーマカラー取得

### ゲーム動作確認

- [ ] Player が左右に移動できる
- [ ] Player がジャンプできる
- [ ] Coin を取得するとスコアが増える
- [ ] Enemy が左右に移動する
- [ ] UI にスコアが表示される

## トラブルシューティング

### 接続失敗

#### 問題: `godot_connect` で接続できない

**原因と解決策**:

1. **Godot プラグインが有効になっていない**
   - Project Settings > Plugins で Godot MCP が有効か確認
   - 有効にした後、Godot Editor を再起動

2. **WebSocket サーバーが起動していない**
   - Godot Editor の出力コンソールを確認
   - `[Godot MCP] WebSocket server started on port 6505` が表示されているか確認
   - 表示されていない場合は、プラグインを無効化→有効化

3. **ポート 6505 が使用中**
   - 別のプロセスがポートを使用している可能性
   - ポートを確認: `lsof -i :6505` (macOS/Linux) または `netstat -ano | findstr 6505` (Windows)
   - 使用中の場合は、そのプロセスを停止

4. **ファイアウォール/セキュリティソフト**
   - localhost (127.0.0.1) の通信が許可されているか確認

#### 問題: Ping のレイテンシが高い（500ms 以上）

**原因と解決策**:

1. **システムリソース不足**
   - Godot Editor や MCP Server を再起動
   - 他の重いアプリケーションを終了

2. **ネットワーク設定の問題**
   - localhost の代わりに 127.0.0.1 を使用してみる

### ツール実行エラー

#### 問題: `create_scene` でエラーが発生する

**エラー例**: `Failed to create scene: Invalid path`

**解決策**:
- パスが `res://` で始まっているか確認
- ファイル名に使用できない文字（`:`, `*`, `?` など）が含まれていないか確認
- 親ディレクトリが存在するか確認

#### 問題: `add_node` で "Parent not found" エラー

**解決策**:
- `parent_path` が正しいか確認
- ルートノードの場合は `"."` を使用
- シーンが開かれているか確認（`open_scene` を先に実行）

#### 問題: `modify_node` で "Property not found" エラー

**解決策**:
- プロパティ名が正しいか確認（大文字小文字を区別）
- ノードタイプがそのプロパティをサポートしているか確認
- 値の型が正しいか確認（例: Vector2, Color, float など）

#### 問題: `attach_script` で "Script not found" エラー

**解決策**:
- スクリプトが存在するか `resource_exists` で確認
- スクリプトパスが正しいか確認
- スクリプトが保存されているか確認

#### 問題: `run_project` で実行されない

**解決策**:
- Main シーンが設定されているか確認（Project Settings > Application > Run > Main Scene）
- シーンが保存されているか確認
- Godot Editor でエラーが表示されていないか確認

### パフォーマンスの問題

#### 問題: ツールの実行が遅い

**解決策**:

1. **ファイルシステムの自動スキャンを無効化**
   - Editor Settings > FileSystem > Import > Use Threads を無効化

2. **不要なリソースを削除**
   - 大量の未使用リソースがある場合、プロジェクトが重くなる

3. **Godot Editor を再起動**
   - 長時間の使用でメモリリークが発生する場合がある

### その他のよくある問題

#### 問題: スクリプトの変更が反映されない

**解決策**:
- `reload_scene_from_disk` を実行
- Godot Editor でスクリプトを開き直す
- プロジェクトを再実行

#### 問題: Undo/Redo が期待通りに動作しない

**解決策**:
- Godot Editor の Undo/Redo 履歴は操作ごとに記録される
- MCP ツールでの操作は、エディタの Undo スタックに記録される
- 手動での操作と MCP ツールでの操作が混在すると、履歴が複雑になる場合がある

## 参考資料

### 公式ドキュメント

- [Godot MCP Specifications](specifications.md) - 全ツールの詳細仕様
- [User Guide (日本語)](user-guide.ja.md) - ツールの使用例とベストプラクティス
- [Architecture](architecture.md) - システムアーキテクチャと通信プロトコル
- [Development Guide](development-guide.md) - 開発ワークフローと貢献ガイド

### 外部リンク

- [Godot Engine Documentation](https://docs.godotengine.org/) - Godot 公式ドキュメント
- [GDScript Reference](https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/index.html) - GDScript リファレンス
- [Model Context Protocol](https://modelcontextprotocol.io/) - MCP 仕様

### サポート

問題が解決しない場合は、以下の方法でサポートを受けられます：

- **GitHub Issues**: [godot-mcp/issues](https://github.com/signalcompose/godot-mcp/issues)
- **Discord**: [Signal Compose Community](https://discord.gg/signalcompose)
- **Email**: support@signalcompose.com

---

**検証完了おめでとうございます！🎉**

このガイドを完了することで、Godot MCP Server のすべての主要機能を確認できました。実際の開発でも、このガイドで使用したツールとワークフローを活用してください。
