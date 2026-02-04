# Godot MCP ユーザーガイド

このガイドでは、Claude Code で Godot MCP ツールを効果的に使用する方法を説明します。

## クイックスタート

1. **プラグインをインストール** (Claude Code):
   ```
   /plugin install godot-mcp@signalcompose
   ```

2. **Godotプラグインをセットアップ**:
   ```
   /godot-mcp:setup
   ```

3. **Godot Editorを開き**、Project Settings > Plugins でプラグインを有効化

4. **自然言語またはMCPツールで使用開始！**

## ツールカテゴリ

### 接続ツール

| ツール | 説明 | 使用例 |
|--------|------|--------|
| `godot_connect` | Godot Editorに接続 | 「Godotに接続して」 |
| `godot_status` | 接続状態を確認 | 「Godotは接続されてる？」 |
| `godot_ping` | 応答性をテスト | 「Godotにping」 |

### プロジェクトツール

| ツール | 説明 | 使用例 |
|--------|------|--------|
| `get_project_info` | プロジェクト名、パス、バージョンを取得 | 「プロジェクト情報を表示」 |
| `list_resources` | タイプ別にリソースを一覧 | 「全テクスチャを一覧」 |
| `get_project_settings` | プロジェクト設定を取得 | 「アプリケーション設定を表示」 |

### シーンツール

| ツール | 説明 | 使用例 |
|--------|------|--------|
| `list_scenes` | 全.tscnファイルを一覧 | 「全シーンを一覧」 |
| `read_scene` | シーンのノード構造を読み取り | 「Player.tscnの構造を表示」 |
| `create_scene` | 新規シーンを作成 | 「CharacterBody2DでEnemyシーンを作成」 |
| `save_scene` | 現在のシーンを保存 | 「シーンを保存」 |
| `open_scene` | エディタでシーンを開く | 「main.tscnを開いて」 |
| `get_current_scene` | 現在のシーン情報を取得 | 「今開いているシーンは？」 |

### スクリプトツール

| ツール | 説明 | 使用例 |
|--------|------|--------|
| `list_scripts` | 全.gdファイルを一覧 | 「全スクリプトを一覧」 |
| `read_script` | スクリプト内容を読み取り | 「player.gdを表示」 |
| `create_script` | 新規スクリプトを作成 | 「敵AIスクリプトを作成」 |
| `modify_script` | スクリプト内容を変更 | 「move関数を更新」 |
| `get_script_metadata` | 関数、シグナル、変数を取得 | 「player.gdにはどんな関数がある？」 |
| `add_function` | スクリプトに関数を追加 | 「jump関数を追加」 |
| `add_signal` | シグナル定義を追加 | 「health_changedシグナルを追加」 |
| `add_export` | @export変数を追加 | 「export var speed: floatを追加」 |
| `add_property` | 変数を追加 | 「velocity変数を追加」 |

### ノードツール

| ツール | 説明 | 使用例 |
|--------|------|--------|
| `add_node` | シーンにノードを追加 | 「PlayerにSprite2Dを追加」 |
| `modify_node` | ノードプロパティを変更 | 「位置を(100, 200)に設定」 |
| `delete_node` | ノードを削除 | 「古いスプライトを削除」 |
| `get_node_info` | ノード詳細を取得 | 「Playerノードの情報を表示」 |
| `rename_node` | ノードをリネーム | 「Node2DをWorldにリネーム」 |
| `reparent_node` | 新しい親に移動 | 「SpriteをPlayerの下に移動」 |
| `connect_signal` | シグナルをメソッドに接続 | 「buttonのpressedを_on_clickに接続」 |
| `attach_script` | ノードにスクリプトをアタッチ | 「enemy.gdをEnemyにアタッチ」 |
| `instance_scene` | シーンを子としてインスタンス化 | 「enemy.tscnをWorldに追加」 |
| `duplicate_node` | ノードを複製 | 「Enemyノードを複製」 |

### ランタイムツール

| ツール | 説明 | 使用例 |
|--------|------|--------|
| `run_project` | ゲームを実行 | 「プロジェクトを実行」 |
| `run_scene` | 特定シーンを実行 | 「テストレベルを実行」 |
| `stop_project` | 実行中のゲームを停止 | 「ゲームを停止」 |
| `get_runtime_status` | 実行中か確認 | 「ゲームは実行中？」 |
| `get_debug_output` | コンソール出力を取得 | 「デバッグ出力を表示」 |
| `reload_scene` | 現在のシーンをリロード | 「シーンをリロード」 |

### タスク/ジョブツール

| ツール | 説明 | 使用例 |
|--------|------|--------|
| `job_list` | 非同期ジョブを一覧 | 「保留中のジョブを表示」 |
| `job_get` | ジョブ状態を取得 | 「ジョブの状態を確認」 |
| `job_get_result` | 完了したジョブの結果を取得 | 「プレビュー結果を取得」 |
| `job_cancel` | 保留中のジョブをキャンセル | 「プレビュージョブをキャンセル」 |

## 使用例

### 新しい敵を作成

```
「CharacterBody2Dをルートとした新しいEnemyシーンを作成」
「EnemyにSprite2Dの子を追加」
「EnemyにCollisionShape2Dを追加」
「CharacterBody2Dを継承した敵スクリプトを作成」
「スクリプトをEnemyにアタッチ」
「デフォルト値100のspeedエクスポート変数を追加」
「old_valueとnew_valueパラメータを持つhealth_changedシグナルを追加」
```

### ゲームオブジェクトの複製

```
「level.tscnシーンを開いて」
「Treeノードを複製」
「複製をTree2にリネーム」
「Tree2の位置を(500, 300)に設定」
```

### プレハブのインスタンス化

```
「res://scenes/coin.tscnをWorldの子としてインスタンス化」
「enemy.tscnをEnemiesの下にBossという名前でインスタンス化」
```

### スクリプト機能の追加

```
「player.gdにamount: intパラメータを持つtake_damage関数を追加」
「player.gdにdiedシグナルを追加」
「player.gdに@export var max_health: int = 100を追加」
```

### リソースプレビューの取得（非同期）

プレビュー生成は非同期で行われます。フローは以下の通り:

```
1. 「res://icon.svgのプレビューを取得」
   → job_idが返される

2. 「job_1234_1のジョブ状態を確認」
   → status: "running" または "completed" が返される

3. 「job_1234_1の結果を取得」
   → base64エンコードされたPNGプレビューが返される
```

会話例:
```
ユーザー: 「プレイヤースプライトのプレビューを取得して」
Claude: get_resource_previewを呼び出し、job_id: "job_1234_1"を受け取る
Claude: 「プレビュー生成を開始しました（job_1234_1）。準備ができたか確認します...」
Claude: job_getを呼び出してステータスを確認
Claude: 「プレビューの準備ができました。結果はこちらです:」[プレビュー情報を表示]
```

## スラッシュコマンド

| コマンド | 説明 |
|----------|------|
| `/godot-mcp:setup` | プロジェクトにGodotプラグインをインストール |
| `/godot-mcp:status` | 接続状態を確認 |
| `/godot-mcp:debug` | 診断を実行 |

## ヒント

1. **ノードパスは具体的に**: 「Sprite」だけでなく「Player/Sprite2D」
2. **ファイルにはres://パス**: 「res://scenes/enemy.tscn」
3. **接続を先に確認**: ツールが動かない場合
4. **こまめに保存**: 大きな変更後は`save_scene`を使用

## トラブルシューティング

### 「No scene is currently being edited」
- ノードツールを使う前にGodot Editorでシーンを開いてください

### 「Connection failed」
- Godot Editorが起動していることを確認
- プラグインが有効になっていることを確認
- ポート6505が使用中でないことを確認

### 「Node not found」
- シーンツリーから正確なノードパスを使用
- スペルと大文字小文字を確認
