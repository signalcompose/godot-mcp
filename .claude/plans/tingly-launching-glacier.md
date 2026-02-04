# Plan: マージ済みブランチのクリーンアップ

## 背景

- ユーザーは「CIがエラーになっている」と報告
- 調査の結果、古い `feature/improve-error-handling` ブランチの失敗履歴を見ていたことが判明
- **mainブランチのCIは成功** しており、**ブランチ保護ルールも既にCI必須として設定済み**

## 現在の状態

| 項目 | 状態 |
|------|------|
| mainブランチのCI | ✅ 成功 |
| ブランチ保護ルール | ✅ CI必須設定済み |
| マージ済みブランチ | ⚠️ 6つがリモートに残存 |

## 実行内容

### 削除対象のリモートブランチ

以下の6つのマージ済みブランチをリモートから削除：

1. `origin/feature/improve-error-handling` (PR#1)
2. `origin/feature/godot-plugin-setup-improvements` (PR#2)
3. `origin/feature/error-handling-improvements` (PR#3)
4. `origin/feature/add-5-new-mcp-tools` (PR#4)
5. `origin/feature/54-new-mcp-tools-100-coverage` (PR#5)
6. `origin/fix/issue-6-validation-and-error-handling` (PR#7)

### コマンド

```bash
# リモートブランチの一括削除
git push origin --delete \
  feature/improve-error-handling \
  feature/godot-plugin-setup-improvements \
  feature/error-handling-improvements \
  feature/add-5-new-mcp-tools \
  feature/54-new-mcp-tools-100-coverage \
  fix/issue-6-validation-and-error-handling

# ローカルの追跡ブランチを更新
git fetch --prune
```

## 検証

1. `git branch -r` でリモートブランチが `origin/main` のみになっていることを確認
2. `gh run list --limit 5` で最新のCIが全て成功していることを確認
3. GitHub Actionsページで古い失敗履歴が整理されていることを確認

## 注意事項

- mainブランチには影響なし
- PRの履歴は保持される（ブランチ削除後もPR#1-7は閲覧可能）
- 各PRはマージ済みのため、コードは失われない
