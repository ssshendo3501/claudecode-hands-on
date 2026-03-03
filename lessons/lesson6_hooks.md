# Lesson 6: Hooks — ライフサイクルを自動化する

## 概要

Hooks は Claude Code のライフサイクルの特定のタイミングで自動実行されるシェルコマンド。コード編集後の自動フォーマット、保護ファイルへの書き込みブロック、通知の送信など、**確定的な制御**を実現する。

---

## 1. Hook のイベント一覧

| イベント | いつ発火するか | 主な用途 |
|---------|---------------|---------|
| `SessionStart` | セッション開始/再開時 | 初期設定、コンテキスト注入 |
| `UserPromptSubmit` | ユーザー入力の処理前 | 入力の前処理、コンテキスト追加 |
| `PreToolUse` | ツール実行前 | 実行ブロック、バリデーション |
| `PostToolUse` | ツール成功後 | 自動フォーマット、ログ記録 |
| `PostToolUseFailure` | ツール失敗後 | エラー通知 |
| `Notification` | 通知送信時 | デスクトップ通知 |
| `Stop` | Claude の応答完了時 | 後処理 |
| `PreCompact` | コンテキスト圧縮前 | 重要情報の保存 |
| `SessionEnd` | セッション終了時 | クリーンアップ |
| `SubagentStart` | サブエージェント生成時 | ログ記録 |
| `SubagentStop` | サブエージェント終了時 | 結果検証 |
| `TaskCompleted` | タスク完了マーク時 | 品質チェック |
| `TeammateIdle` | チームメイトがアイドル時 | 追加指示 |
| `PermissionRequest` | 許可ダイアログ表示時 | 自動判定 |

---

## 2. Hook の設定方法

### 設定場所

| 場所 | スコープ | 共有 |
|------|---------|------|
| `~/.claude/settings.json` | 全プロジェクト | しない |
| `.claude/settings.json` | 現在のプロジェクト | する |
| `.claude/settings.local.json` | 現在のプロジェクト（個人） | しない |

### 基本構造

```json
{
  "hooks": {
    "<イベント名>": [
      {
        "matcher": "<正規表現パターン>",
        "hooks": [
          {
            "type": "command",
            "command": "実行するシェルコマンド"
          }
        ]
      }
    ]
  }
}
```

### インタラクティブ設定

```
/hooks
```

対話的にHookを設定・管理できるUIが開く。

---

## 3. マッチャー（フィルタリング）

マッチャーはイベントの種類に応じてフィルタリングする:

| イベント | マッチ対象 | 例 |
|---------|-----------|-----|
| `PreToolUse`, `PostToolUse` | ツール名 | `"Edit\|Write"`, `"Bash"`, `"mcp__.*"` |
| `SessionStart` | セッション開始方法 | `"startup"`, `"resume"`, `"compact"` |
| `Notification` | 通知タイプ | `"permission_prompt"`, `"idle_prompt"` |
| `SubagentStart/Stop` | エージェントタイプ | `"Explore"`, `"Plan"` |

空文字列 `""` は全てにマッチ。

---

## 4. Hook のタイプ

### Command Hook（シェルコマンド）

```json
{
  "type": "command",
  "command": "npx prettier --write $(jq -r '.tool_input.file_path')"
}
```

### Prompt Hook（AI判定）

Claude Haiku を使って yes/no 判定:

```json
{
  "type": "prompt",
  "prompt": "すべてのタスクが完了しましたか？ {\"ok\": true} または {\"ok\": false, \"reason\": \"...\"} で回答してください"
}
```

### Agent Hook（サブエージェント検証）

```json
{
  "type": "agent",
  "prompt": "ユニットテストがすべてパスすることを確認してください",
  "timeout": 120
}
```

---

## 5. Hook の入出力

### stdin（入力）

Hook はJSON形式のデータを stdin から受け取る:

```json
{
  "session_id": "abc123",
  "cwd": "/Users/user/project",
  "hook_event_name": "PreToolUse",
  "tool_name": "Edit",
  "tool_input": {
    "file_path": "/Users/user/project/src/app.ts",
    "old_string": "...",
    "new_string": "..."
  }
}
```

### 終了コード

| コード | 動作 |
|--------|------|
| **0** | 処理続行。stdout は Claude のコンテキストに追加 |
| **2** | **処理をブロック**。stderr が Claude にフィードバックされる |
| その他 | 処理続行。stderr はログに記録（Claude には表示されない） |

---

## 6. 非同期 Hook

バックグラウンドで実行（Claude をブロックしない）:

```json
{
  "type": "command",
  "command": "npm test > /tmp/test-results.txt",
  "async": true
}
```

---

## ハンズオン演習

### 演習 1: 自動フォーマット Hook

Edit/Write 後に自動で Prettier を実行する:

`.claude/settings.json`:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "FILE=$(cat | jq -r '.tool_input.file_path') && if [[ \"$FILE\" =~ \\.(js|ts|jsx|tsx|json|css|md)$ ]]; then npx prettier --write \"$FILE\" 2>/dev/null; fi"
          }
        ]
      }
    ]
  }
}
```

**テスト手順:**
1. Prettier をインストール: `npm install --save-dev prettier`
2. Claude Code で JavaScript ファイルを編集させる
3. 保存後に自動フォーマットされることを確認

### 演習 2: 保護ファイルのガード

`.env` や `package-lock.json` への書き込みをブロック:

まずスクリプトを作成:

`.claude/hooks/protect-files.sh`:

```bash
#!/bin/bash
INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

PROTECTED_PATTERNS=(".env" "package-lock.json" ".git/")

for pattern in "${PROTECTED_PATTERNS[@]}"; do
  if [[ "$FILE_PATH" == *"$pattern"* ]]; then
    echo "ブロック: $FILE_PATH は保護されたファイルです（パターン: '$pattern'）" >&2
    exit 2
  fi
done

exit 0
```

```bash
chmod +x .claude/hooks/protect-files.sh
```

`.claude/settings.json` に追加:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-files.sh"
          }
        ]
      }
    ]
  }
}
```

**テスト手順:**
1. Claude Code で `.env` ファイルの編集を依頼
2. ブロックされることを確認
3. 通常のファイルは編集できることを確認

### 演習 3: macOS デスクトップ通知

Claude Code が入力待ちになったら通知を表示:

`.claude/settings.json` に追加:

```json
{
  "hooks": {
    "Notification": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "osascript -e 'display notification \"Claude Codeがあなたの入力を待っています\" with title \"Claude Code\" sound name \"Glass\"'"
          }
        ]
      }
    ]
  }
}
```

**テスト手順:**
1. Claude Code に長いタスクを依頼
2. 許可ダイアログが出たら通知が来ることを確認

### 演習 4: Compact 後のコンテキスト再注入

コンテキスト圧縮後に重要なルールを自動注入:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "compact",
        "hooks": [
          {
            "type": "command",
            "command": "echo 'リマインダー: このプロジェクトでは npm ではなく bun を使うこと。コミット前に必ず bun test を実行すること。'"
          }
        ]
      }
    ]
  }
}
```

### 演習 5: `/hooks` で設定を確認

```
# Claude Code 内で
/hooks

# 設定済みの Hook 一覧を確認
# 新しい Hook を対話的に追加
# 既存の Hook を編集・削除
```

---

## デバッグのコツ

### Hook が発火しない場合
- `/hooks` で設定を確認
- matcher が大文字小文字を正しくマッチしているか確認
- 正しいイベントをトリガーしているか確認

### Hook がエラーになる場合
- スクリプトを手動テスト:
  ```bash
  echo '{"tool_name":"Edit","tool_input":{"file_path":"test.js"}}' | ./hook.sh
  echo $?  # 終了コードを確認
  ```
- 絶対パスを使用
- スクリプトに実行権限があるか確認: `chmod +x`
- シェルプロファイルに無条件の `echo` がないか確認（JSON出力を壊す）

---

## チェックリスト

- [ ] Hook のイベント種類と発火タイミングを理解した
- [ ] command / prompt / agent の3タイプを理解した
- [ ] 終了コード 0（続行）と 2（ブロック）の違いを理解した
- [ ] 自動フォーマット Hook を作成・動作確認した
- [ ] ファイル保護ガード Hook を作成・動作確認した
- [ ] 通知 Hook を作成・動作確認した
- [ ] `/hooks` で設定の確認・管理ができた

---

## 次のレッスン
→ [Lesson 7: Sub-agent](./lesson7_subagent.md)
