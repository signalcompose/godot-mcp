# Godot MCP 一括改善計画

## 概要

Godot MCPプラグインの4つの問題を一括で修正する実装計画です。

### 修正項目

| # | 項目 | 優先度 | 工数 |
|---|------|--------|------|
| 1 | DirAccess近代化 | 低 | 小 |
| 2 | スクリプト変更後のリロード | 高 | 小 |
| 3 | Undo/Redo統合 | 高 | 中 |
| 4 | MCP Tasks実装 | 中 | 大 |

**推定総工数**: 15-25時間

### ⚠️ 重要な注意事項

- **MCP Tasks APIは実験的機能**です（2025-11-25仕様）。将来のAPI変更に備える必要があります。
- SDKは `^1.0.0` → `^1.25.0` への大幅なアップグレードとなり、破壊的変更の確認が必要です。

---

## 1. スクリプト変更後のリロード

### 問題

`script_handler.gd`が`FileAccess`でスクリプトを書き込み後、`EditorFileSystem.update_file()`を呼んでいないため、エディタがスクリプトを再コンパイルしない。

### 対象ファイル

- `godot-plugin/addons/godot_mcp/handlers/script_handler.gd`

### 修正箇所

| 関数 | 行番号 | 内容 |
|------|--------|------|
| `handle_create` | 173 | スクリプト作成後 |
| `handle_modify` | 199 | スクリプト変更後 |
| `handle_add_function` | 273 | 関数追加後 |
| `handle_add_signal` | 351 | シグナル追加後 |
| `handle_add_export` | 428 | export変数追加後 |
| `handle_add_property` | 534 | プロパティ追加後 |

### 実装パターン

```gdscript
# ヘルパー関数を追加（8行目付近）
func _get_editor_filesystem() -> EditorFileSystem:
    var editor_interface = _get_editor_interface()
    if not editor_interface:
        return null
    return editor_interface.get_resource_filesystem()

func _update_script_file(path: String) -> void:
    var filesystem = _get_editor_filesystem()
    if filesystem:
        filesystem.update_file(path)

# 各file.close()の後に追加
file.close()
_update_script_file(path)  # ← 追加
```

---

## 2. Undo/Redo統合

### 問題

`node_handler.gd`のノード操作が`EditorUndoRedoManager`を使用していないため、Ctrl+Zで元に戻せない。

### 対象ファイル

- `godot-plugin/addons/godot_mcp/handlers/node_handler.gd`

### 修正対象の操作

| 関数 | 操作 | 優先度 |
|------|------|--------|
| `handle_add` | ノード追加 | 高 |
| `handle_modify` | プロパティ変更 | 高 |
| `handle_delete` | ノード削除 | 高 |
| `handle_rename` | リネーム | 高 |
| `handle_reparent` | 親変更 | 高 |
| `handle_reorder` | 順序変更 | 高 |
| `handle_connect_signal` | シグナル接続 | 中 |
| `handle_attach_script` | スクリプト添付 | 中 |
| `handle_instance` | シーンインスタンス化 | 中 |
| `handle_duplicate` | 複製 | 中 |
| `handle_add_to_group` | グループ追加 | 低 |
| `handle_remove_from_group` | グループ削除 | 低 |

### 実装パターン

```gdscript
# ヘルパー関数を追加
func _get_undo_redo() -> EditorUndoRedoManager:
    var plugin = Engine.get_meta("GodotMCPPlugin") if Engine.has_meta("GodotMCPPlugin") else null
    if not plugin:
        return null
    return plugin.get_undo_redo()

# handle_add の例
func handle_add(params: Dictionary) -> Dictionary:
    # ... バリデーション ...

    var undo_redo = _get_undo_redo()
    if undo_redo:
        undo_redo.create_action("Add Node: %s" % node_name)
        undo_redo.add_do_method(parent.add_child.bind(new_node))
        undo_redo.add_do_method(new_node.set.bind("owner", root))
        undo_redo.add_do_reference(new_node)
        undo_redo.add_undo_method(parent.remove_child.bind(new_node))
        undo_redo.commit_action()
    else:
        parent.add_child(new_node)
        new_node.owner = root
```

### 注意点

- **ノード削除**: `queue_free()`ではなく`remove_child()`を使用し、参照を保持
- **プロパティ変更**: 変更前の値を保存して`add_undo_property()`で復元
- **フォールバック**: `undo_redo`がnullの場合は従来の直接操作を維持

---

## 3. DirAccess近代化

### 問題

3ファイルで非推奨の`list_dir_begin()`パターンを使用。Godot 4.1+の静的メソッドに更新。

### 対象ファイル

| ファイル | 関数 | 行番号 |
|---------|------|--------|
| `project_handler.gd` | `_scan_resources()` | 56-96 |
| `scene_handler.gd` | `_scan_scenes()` | 19-41 |
| `script_handler.gd` | `_scan_scripts()` | 25-47 |

### Before/After

```gdscript
# Before（非推奨パターン）
func _scan_scenes(dir: DirAccess, path: String, scenes: Array) -> void:
    dir.list_dir_begin()
    var file_name = dir.get_next()
    while file_name != "":
        if file_name.begins_with("."):
            file_name = dir.get_next()
            continue
        if dir.current_is_dir():
            var subdir = DirAccess.open("res://" + path + file_name)
            if subdir:
                _scan_scenes(subdir, path + file_name + "/", scenes)
        else:
            if file_name.ends_with(".tscn"):
                scenes.append("res://" + path + file_name)
        file_name = dir.get_next()
    dir.list_dir_end()

# After（近代的パターン）
func _scan_scenes(base_path: String, scenes: Array) -> void:
    var full_path = "res://" + base_path

    var files = DirAccess.get_files_at(full_path)
    for file_name in files:
        if file_name.begins_with("."):
            continue
        if file_name.ends_with(".tscn") or file_name.ends_with(".scn"):
            scenes.append(full_path + file_name)

    var dirs = DirAccess.get_directories_at(full_path)
    for dir_name in dirs:
        if dir_name.begins_with("."):
            continue
        _scan_scenes(base_path + dir_name + "/", scenes)
```

### 変更点

- 関数シグネチャ: `dir: DirAccess`パラメータを削除
- 呼び出し側も更新が必要

### 呼び出し元の更新

| ファイル | 行番号 | Before | After |
|---------|--------|--------|-------|
| `script_handler.gd` | 21 | `_scan_scripts(dir, filter_path.trim_prefix("res://"), scripts)` | `_scan_scripts(filter_path.trim_prefix("res://"), scripts)` |
| `scene_handler.gd` | 15 | `_scan_scenes(dir, filter_path.trim_prefix("res://"), scenes)` | `_scan_scenes(filter_path.trim_prefix("res://"), scenes)` |
| `project_handler.gd` | 52 | `_scan_resources(dir, filter_path.trim_prefix("res://"), resources, filter_type)` | `_scan_resources(filter_path.trim_prefix("res://"), resources, filter_type)` |

---

## 4. MCP Tasks実装

### 概要

MCP 2025-11-25仕様のTasks機能を実装し、非同期操作（プレビュー生成等）に対応。

### SDKアップグレード

```json
// package.json
"@modelcontextprotocol/sdk": "^1.25.0"  // 現在: ^1.0.0
```

**⚠️ 破壊的変更の確認が必要**:
- v1.0.0 → v1.25.0は大幅なバージョンジャンプ
- インポートパス、Server APIの変更を確認
- 既存テストで動作確認必須

### 新規ファイル

#### TypeScript (MCP Server)

| ファイル | 目的 |
|---------|------|
| `src/tasks/task-store.ts` | タスク状態管理 |
| `src/tasks/types.ts` | 型定義 |
| `src/tasks/handlers.ts` | tasks/get, tasks/result等 |
| `src/tasks/executor.ts` | タスク実行管理 |
| `src/tasks/index.ts` | エクスポート |

#### GDScript (Godot Plugin)

| ファイル | 目的 |
|---------|------|
| `handlers/task_handler.gd` | タスクハンドラー |
| `job_manager.gd` | ジョブ追跡 |

### 変更ファイル

| ファイル | 変更内容 |
|---------|---------|
| `mcp-server/package.json` | SDK更新 |
| `mcp-server/src/index.ts` | tasks capability追加 |
| `mcp-server/src/types.ts` | ジョブイベント型追加 |
| `mcp-server/src/godot-client.ts` | EventEmitter追加 |
| `mcp-server/src/tools/resource.ts` | プレビューをtask対応 |
| `godot-plugin/addons/godot_mcp/plugin.gd` | JobManager登録 |
| `handlers/resource_handler.gd` | 非同期プレビュー |

### サーバーCapability

```typescript
capabilities: {
  tools: {},
  tasks: {
    list: {},
    cancel: {},
    requests: {
      tools: { call: {} }
    }
  }
}
```

### タスク状態機械

```
pending → running → completed
                 → failed
                 → cancelled
```

### Godot側JobManager

```gdscript
@tool
extends Node

var jobs := {}  # job_id -> job data
var _next_job_id := 0
const JOB_TTL_MS := 300000  # 5分でクリーンアップ

signal job_completed(job_id: String, result: Variant)
signal job_failed(job_id: String, error: String)

func create_job(method: String, params: Dictionary) -> String:
    _next_job_id += 1
    var job_id = "job_%d_%d" % [Time.get_ticks_msec(), _next_job_id]
    jobs[job_id] = {
        "status": "pending",
        "method": method,
        "params": params,
        "created_at": Time.get_ticks_msec()
    }
    _cleanup_old_jobs()
    return job_id

func complete_job(job_id: String, result: Variant) -> void:
    if jobs.has(job_id):
        jobs[job_id].status = "completed"
        jobs[job_id].result = result
        jobs[job_id].completed_at = Time.get_ticks_msec()
        job_completed.emit(job_id, result)

func _cleanup_old_jobs() -> void:
    var now = Time.get_ticks_msec()
    var to_remove := []
    for job_id in jobs:
        var job = jobs[job_id]
        if job.status in ["completed", "failed"]:
            var completed_at = job.get("completed_at", job.created_at)
            if now - completed_at > JOB_TTL_MS:
                to_remove.append(job_id)
    for job_id in to_remove:
        jobs.erase(job_id)
```

**設計ポイント**:
- Job IDは連番+タイムスタンプで衝突防止
- 完了ジョブは5分後に自動クリーンアップ
- メモリリークを防止

### プレビュー生成の非同期対応

```gdscript
func handle_get_preview_async(params: Dictionary) -> Dictionary:
    var job_manager = _get_job_manager()
    var job_id = job_manager.create_job("resource.preview", params)

    var previewer = _get_resource_previewer()
    previewer.queue_resource_preview(
        params.path, self, "_on_preview_generated", job_id
    )

    return {"result": {"job_id": job_id, "status": "pending"}}

func _on_preview_generated(path, preview, thumbnail, job_id) -> void:
    var job_manager = _get_job_manager()
    if preview:
        var image = preview.get_image()
        var base64 = Marshalls.raw_to_base64(image.save_png_to_buffer())
        job_manager.complete_job(job_id, {"preview_base64": base64})
    else:
        job_manager.fail_job(job_id, "Failed to generate preview")
```

---

## 実装順序

> **順序の理由**: 低リスクの変更から開始し、各フェーズで動作確認を行いながら複雑な変更へ進む

### Phase 1: DirAccess近代化（1時間）- 低リスク、クイックウィン

1. [ ] `project_handler.gd`のリファクタリング（関数+呼び出し元）
2. [ ] `scene_handler.gd`のリファクタリング（関数+呼び出し元）
3. [ ] `script_handler.gd`のリファクタリング（関数+呼び出し元）
4. [ ] 動作確認: `list_scenes`, `list_scripts`, `list_resources`

### Phase 2: スクリプトリロード修正（30分）- 低リスク、高価値

5. [ ] `_get_editor_filesystem()`と`_update_script_file()`ヘルパー追加
6. [ ] 6箇所のfile.close()後に`_update_script_file(path)`追加
7. [ ] 動作確認: MCPでスクリプト作成→エディタに即反映

### Phase 3: SDK更新（1-2時間）- 要注意

8. [ ] `package.json`でSDKを`^1.25.0`に更新
9. [ ] `npm install`実行
10. [ ] 破壊的変更の確認（インポートパス、API変更）
11. [ ] 既存テストがパスすることを確認
12. [ ] 既存ツールの動作確認

### Phase 4: Undo/Redo統合（3-5時間）- 中複雑性

13. [ ] `_get_undo_redo()`ヘルパー追加
14. [ ] 優先度高の操作をUndo対応:
    - `handle_add`
    - `handle_modify`
    - `handle_delete`
    - `handle_rename`
    - `handle_reparent`
    - `handle_reorder`
15. [ ] 動作確認: Ctrl+Z/Ctrl+Yで各操作が元に戻ることを確認
16. [ ] 優先度中の操作をUndo対応:
    - `handle_connect_signal`
    - `handle_attach_script`
    - `handle_instance`
    - `handle_duplicate`
    - `handle_add_to_group`
    - `handle_remove_from_group`

### Phase 5: MCP Tasks実装（6-8時間）- 高複雑性

17. [ ] TypeScript側:
    - `src/tasks/types.ts`作成
    - `src/tasks/task-store.ts`作成
    - `src/tasks/handlers.ts`作成
    - `src/tasks/index.ts`作成
18. [ ] `src/index.ts`にtasks capability追加
19. [ ] `src/godot-client.ts`にEventEmitter追加
20. [ ] Godot側:
    - `job_manager.gd`作成
    - `handlers/task_handler.gd`作成
    - `plugin.gd`にJobManager登録

### Phase 6: 非同期ツール対応（2-3時間）

21. [ ] `resource.ts`をtask対応に変更
22. [ ] `resource_handler.gd`に非同期プレビュー実装
23. [ ] 動作確認: プレビュー生成がtask経由で動作

### Phase 7: テスト・仕上げ（2-3時間）

24. [ ] ユニットテスト作成（TaskStore、ハンドラー）
25. [ ] 統合テスト実行
26. [ ] ドキュメント更新:
    - `README.md`に非同期機能追記
    - `docs/specifications.md`にTasks API追記
    - `docs/architecture.md`更新

---

## 検証方法

### スクリプトリロード

1. MCPでスクリプト作成 → エディタに即座に表示されることを確認
2. MCPでスクリプト修正 → Script Editorが更新されることを確認

### Undo/Redo

1. MCPでノード追加 → Ctrl+Zで削除されることを確認
2. MCPでプロパティ変更 → Ctrl+Zで元の値に戻ることを確認
3. MCPでノード削除 → Ctrl+Zで復元されることを確認

### DirAccess

1. `list_scenes`ツールが正常に動作することを確認
2. `list_scripts`ツールが正常に動作することを確認
3. `list_resources`ツールが正常に動作することを確認

### MCP Tasks

1. `get_resource_preview`でtask_idが返ることを確認
2. `tasks/get`でステータスが取得できることを確認
3. 完了後に`tasks/result`で結果が取得できることを確認

---

## 重要ファイル一覧

### 主要変更ファイル

```
godot-plugin/addons/godot_mcp/handlers/
├── script_handler.gd    # リロード修正
├── node_handler.gd      # Undo/Redo統合
├── project_handler.gd   # DirAccess近代化
├── scene_handler.gd     # DirAccess近代化
├── resource_handler.gd  # Tasks対応
└── task_handler.gd      # 新規作成

godot-plugin/addons/godot_mcp/
├── plugin.gd            # JobManager登録
└── job_manager.gd       # 新規作成

mcp-server/
├── package.json         # SDK更新
├── src/index.ts         # Tasks capability
├── src/godot-client.ts  # EventEmitter
├── src/tools/resource.ts
└── src/tasks/           # 新規ディレクトリ
    ├── task-store.ts
    ├── types.ts
    ├── handlers.ts
    ├── executor.ts
    └── index.ts
```

### 参考ファイル

- `handlers/undoredo_handler.gd` - Undo/Redoパターンの参考
- `handlers/filesystem_handler.gd` - EditorFileSystemアクセスの参考
