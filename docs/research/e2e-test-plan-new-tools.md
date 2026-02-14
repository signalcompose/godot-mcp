# E2Eテストプラン: 新規31ツール

## このドキュメントの使い方

Claude Code再起動後に、以下のプロンプトをそのまま貼り付けてください。

---

## プロンプト

`docs/research/e2e-test-plan-new-tools.md` と `docs/research/e2e-test-results.md` を読んで、新規31ツールのE2Eテストを実行してください。前提となるファイルやノードが必要な場合は他のMCPツールで準備してください。未実装の足りないAPIがあればドキュメントに記録してください。ツールごとにテスト結果を `docs/research/e2e-test-results.md` にこまめに記録してください。

### 前提条件

1. **MCP接続確認**: `godot_ping` で応答確認
2. **テスト用シーン**: test-projectの `res://scenes/main.tscn` (Node2D root "Main") を使用
3. **新ツール確認**: ToolSearch で `add_bus` を検索し、新規ツールが利用可能か確認。見つからない場合は `npm run build` 後セッション再起動が必要

### テストルール

- 各ツールごとにテスト結果を `docs/research/e2e-test-results.md` に即座に記録する
- テスト前に必要な前提条件（ノード追加、ファイル作成等）は他のMCPツールで準備する
- テスト後はクリーンアップする（追加したバス削除、作成したファイル削除等）
- 問題発見時は Issues Found セクションにも記録する
- 未実装の必要APIを発見した場合は Missing API Candidates セクションに追記する
- **pause_animation問題の回避**: アニメーション再生系テストでClaudeが応答不能になった前例あり。再生系は今回のテスト対象外
- **各Batch完了ごとにドキュメントを保存**: 万が一接続が切れても進捗が残るようにする

### テスト対象31ツール

#### Batch 1: Audio (9ツール)

| # | Tool | テスト手順 | 検証ポイント |
|---|------|-----------|-------------|
| 1 | `add_bus` | `bus_name: "SFX"` でバス追加 | バスが追加されること。`get_audio_buses`で確認 |
| 2 | `add_bus` (2) | `bus_name: "Music", at_position: 1` で位置指定追加 | 指定位置に挿入されること |
| 3 | `set_bus_name` | `bus_name: "SFX", new_name: "Effects"` | 名前変更されること。`get_audio_buses`で確認 |
| 4 | `set_bus_send` | `bus_name: "Effects", send_to: "Master"` | 送り先が設定されること |
| 5 | `set_bus_solo` | `bus_name: "Effects", solo: true` | ソロがONになること |
| 6 | `set_bus_solo` (解除) | `bus_name: "Effects", solo: false` | ソロがOFFになること |
| 7 | `add_bus_effect` (前提) | `bus_name: "Effects", effect_type: "AudioEffectReverb"` | エフェクト追加(前提条件) |
| 8 | `add_bus_effect` (前提2) | `bus_name: "Effects", effect_type: "AudioEffectDelay"` | 2つ目のエフェクト追加 |
| 9 | `set_bus_effect_enabled` | `bus_name: "Effects", effect_index: 0, enabled: false` | エフェクトが無効になること |
| 10 | `swap_bus_effects` | `bus_name: "Effects", effect_index_a: 0, effect_index_b: 1` | エフェクト順序が入れ替わること |
| 11 | `remove_bus_effect` | `bus_name: "Effects", effect_index: 0` | エフェクトが削除されること |
| 12 | `move_bus` | `bus_index: 1, to_index: 2` (Musicバスを移動) | バス順序が変更されること |
| 13 | `remove_bus` | 追加したバスを削除 | バスが削除されること |
| 14 | `remove_bus` (Master拒否) | `bus_index: 0` でMaster削除試行 | エラーが返ること |
| 15 | クリーンアップ | 残りの追加バスを削除 | Masterのみに戻ること |

#### Batch 2: Animation (5ツール)

前提: AnimationPlayerノードをシーンに追加する

| # | Tool | テスト手順 | 検証ポイント |
|---|------|-----------|-------------|
| 1 | 前提準備 | `add_node` で AnimationPlayer "TestAnimPlayer" を Main に追加 | ノード追加成功 |
| 2 | `add_animation` | `node_path: "TestAnimPlayer", animation_name: "walk", length: 1.0, loop_mode: 1` | アニメーション作成されること。`get_animations`で確認 |
| 3 | `add_animation` (2) | `node_path: "TestAnimPlayer", animation_name: "run", length: 0.5` | 2つ目のアニメーション |
| 4 | `add_animation_track` | `node_path: "TestAnimPlayer", animation_name: "walk", track_type: 0, track_path: ".:position"` | トラック追加されること |
| 5 | `remove_animation_track` | `node_path: "TestAnimPlayer", animation_name: "walk", track_index: 0` | トラック削除されること |
| 6 | `rename_animation` | `node_path: "TestAnimPlayer", old_name: "walk", new_name: "walk_cycle"` | 名前変更されること |
| 7 | `remove_animation` | `node_path: "TestAnimPlayer", animation_name: "walk_cycle"` | アニメーション削除されること |
| 8 | `remove_animation` (2) | `node_path: "TestAnimPlayer", animation_name: "run"` | クリーンアップ |
| 9 | クリーンアップ | `delete_node` で TestAnimPlayer を削除 | ノード削除 |

#### Batch 3: EditorInterface (6ツール)

| # | Tool | テスト手順 | 検証ポイント |
|---|------|-----------|-------------|
| 1 | `get_open_scenes` | パラメータなし | 開いているシーンのパス配列が返ること |
| 2 | `set_main_screen_editor` | `screen_name: "3D"` | 3Dタブに切り替わること |
| 3 | `set_main_screen_editor` | `screen_name: "2D"` に戻す | 2Dタブに戻ること |
| 4 | `set_main_screen_editor` (無効) | `screen_name: "Invalid"` | エラーが返ること |
| 5 | `inspect_object` | `node_path: "."` (ルートノード) | インスペクタにオブジェクト表示 |
| 6 | `edit_resource` | `path: "res://scenes/main.tscn"` | リソースが編集画面で開かれること |
| 7 | `edit_script` | 前提: スクリプト作成 → `path: "res://scripts/test_e2e.gd"` | スクリプトエディタで開かれること |
| 8 | `edit_script` (行指定) | `path: "res://scripts/test_e2e.gd", line: 3` | 指定行にジャンプ |
| 9 | `mark_scene_as_unsaved` | パラメータなし | シーンに未保存マーク(*) が付くこと |
| 10 | クリーンアップ | `set_main_screen_editor: "2D"`, シーン保存 | 元に戻す |

#### Batch 4: Project/InputMap (5ツール)

| # | Tool | テスト手順 | 検証ポイント |
|---|------|-----------|-------------|
| 1 | `get_project_setting` | `setting: "application/config/name"` | プロジェクト名が返ること |
| 2 | `get_project_setting` (存在しない) | `setting: "nonexistent/setting"` | nullまたはエラー |
| 3 | `set_project_setting` | `setting: "application/config/description", value: "E2E Test"` | 設定が変更されること |
| 4 | `get_project_setting` (確認) | `setting: "application/config/description"` | "E2E Test"が返ること |
| 5 | `set_project_setting` (戻す) | `setting: "application/config/description", value: ""` | クリーンアップ |
| 6 | `add_input_action` (前提) | `action_name: "test_e2e_jump"` | アクション作成 |
| 7 | `add_input_event` | `action_name: "test_e2e_jump", event_type: "key", keycode: "space"` | キーイベント追加 |
| 8 | `remove_input_event` | `action_name: "test_e2e_jump", event_index: 0` | イベント削除 |
| 9 | `remove_input_action` | `action_name: "test_e2e_jump"` | アクション削除 |
| 10 | `get_input_actions` (確認) | アクション一覧確認 | test_e2e_jumpが消えていること |

#### Batch 5: FileSystem (4ツール)

| # | Tool | テスト手順 | 検証ポイント |
|---|------|-----------|-------------|
| 1 | `create_directory` | `path: "res://test_e2e_dir"` | ディレクトリ作成されること |
| 2 | `create_directory` (既存) | `path: "res://test_e2e_dir"` | already_exists: true |
| 3 | `create_directory` (ネスト) | `path: "res://test_e2e_dir/sub/deep"` | 再帰的に作成されること |
| 4 | 前提: テストファイル作成 | `create_script` で `res://test_e2e_dir/test_file.gd` 作成 | ファイル作成 |
| 5 | `rename_file` | `path: "res://test_e2e_dir/test_file.gd", new_name: "renamed_file.gd"` | リネームされること |
| 6 | `move_file` | `source: "res://test_e2e_dir/renamed_file.gd", destination: "res://test_e2e_dir/sub/moved_file.gd"` | 移動されること |
| 7 | `delete_file` | `path: "res://test_e2e_dir/sub/moved_file.gd"` | ファイル削除 |
| 8 | `delete_file` (ディレクトリ) | `path: "res://test_e2e_dir/sub/deep"` → `sub` → `test_e2e_dir` | ディレクトリ削除 |
| 9 | `delete_file` (保護パス) | `path: "res://project.godot"` | エラーが返ること |

#### Batch 6: Node (2ツール)

| # | Tool | テスト手順 | 検証ポイント |
|---|------|-----------|-------------|
| 1 | 前提: ノード2つ追加 | `add_node` で "SignalSource" (Node2D) と "SignalTarget" (Node2D) をMainに追加 | ノード作成 |
| 2 | 前提: シグナル接続 | `connect_signal` source→target 接続 | 接続成功 |
| 3 | `disconnect_signal` | `source_path: "SignalSource", signal_name: "ready", target_path: "SignalTarget", method_name: "..."` | 接続解除されること |
| 4 | `get_signal_connections` (確認) | SignalSourceのシグナル接続を確認 | 接続が消えていること |
| 5 | 前提: 子ノード追加 | `add_node` で SignalSource に子ノード "Child" を追加 | ノード作成 |
| 6 | `set_node_owner` | `node_path: "SignalSource/Child", owner_path: "."` | オーナー変更されること |
| 7 | クリーンアップ | `delete_node` で SignalSource, SignalTarget を削除 | ノード削除 |

### 結果記録フォーマット

各ツールのテスト完了後、`docs/research/e2e-test-results.md` の該当セクションを更新:
- 🔲 → ✅ (成功) または ❌ (失敗)
- Response列に実際のレスポンス要約を記入
- Notes列に補足情報を記入

### 注意事項

- **pause_animation問題の回避**: アニメーションの再生系テストでClaudeが応答不能になった前例あり。再生系は今回のテスト対象外（既存ツールで検証済み）
- **各Batch完了ごとにドキュメントを保存**: 万が一接続が切れても進捗が残るようにする
- **クリーンアップを忘れずに**: テスト後にtest-projectを汚さない
- **エラーレスポンスもテスト**: 無効な入力に対するエラーハンドリングも検証する

### セッション再起動前チェックリスト

セッション再起動が必要な場合（新ツールがToolSearchで見つからない場合）:
1. `cd plugins/godot-mcp/mcp-server && npm run build` でビルド
2. キャッシュ更新: ビルド済みdistをプラグインキャッシュにコピー（下記コマンド）
3. セッション再起動

```bash
# キャッシュ更新コマンド
CACHE_DIR="$HOME/.claude/plugins/cache/godot-mcp/godot-mcp/$(ls $HOME/.claude/plugins/cache/godot-mcp/godot-mcp/)/mcp-server/dist"
SRC_DIR="/Users/yamato/Src/proj_godot-mcp/godot-mcp/plugins/godot-mcp/mcp-server/dist"
cp -r "$SRC_DIR"/* "$CACHE_DIR"/
```
