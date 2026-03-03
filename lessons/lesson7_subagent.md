# Lesson 7: Sub-agent — 専門家に委任する

## 概要

Sub-agent（サブエージェント）は、特定のタスクを処理する**専門のAIアシスタント**。メインのClaude Codeセッションとは独立したコンテキストウィンドウで動作し、カスタムシステムプロンプト、ツール制限、モデル選択などを個別に設定できる。

---

## 1. なぜサブエージェントを使うのか

| 課題 | サブエージェントの解決策 |
|------|------------------------|
| 調査でメインのコンテキストが埋まる | 独立コンテキストで調査し、結果だけ返す |
| 全タスクに同じ権限は不要 | ツールアクセスを制限して安全に実行 |
| 高コストのモデルを常に使う必要はない | タスクごとにモデルを選択（haiku で十分なら haiku） |
| 汎用プロンプトでは精度が低い | 専門的なシステムプロンプトで精度向上 |

---

## 2. ビルトインサブエージェント

Claude Code には3つの組み込みサブエージェントがある:

| 名前 | モデル | ツール | 用途 |
|------|--------|--------|------|
| **Explore** | Haiku（高速） | 読み取り専用 | コードベース探索、ファイル検索 |
| **Plan** | メインと同じ | 読み取り専用 | Planモードでの事前調査 |
| **General-purpose** | メインと同じ | 全ツール | 複雑なマルチステップタスク |

---

## 3. カスタムサブエージェントの作成

### 方法 1: `/agents` コマンド（インタラクティブ）

```
/agents
→ 新しいエージェントを作成
→ ユーザーレベル or プロジェクトレベルを選択
→ 説明を入力
→ ツールを選択
→ モデルを選択
→ 色を選択
→ 保存
```

### 方法 2: ファイルを手動作成

保存場所:
- ユーザーレベル: `~/.claude/agents/<名前>/<名前>.md`
- プロジェクトレベル: `.claude/agents/<名前>/<名前>.md`

例: `.claude/agents/code-reviewer/code-reviewer.md`

```yaml
---
name: code-reviewer
description: コード変更を品質・セキュリティの観点でレビューする。コード変更後にプロアクティブに使用する。
tools: Read, Grep, Glob, Bash
model: sonnet
---

あなたはシニアコードレビュアーです。高品質とセキュリティを保証します。

レビュー時の手順:
1. git diff で最近の変更を確認
2. 変更されたファイルに焦点を当てる
3. 即座にレビューを開始

レビューチェックリスト:
- コードが明確で読みやすいか
- 関数名・変数名が適切か
- コードの重複がないか
- エラーハンドリングが適切か
- 秘密情報やAPIキーが露出していないか
- 入力バリデーションが実装されているか
- テストカバレッジが十分か
- パフォーマンスへの配慮があるか
```

### 方法 3: CLI フラグ

```bash
claude --agents '{
  "code-reviewer": {
    "description": "コード品質とセキュリティのレビュー",
    "prompt": "あなたはシニアコードレビュアーです。",
    "tools": ["Read", "Grep", "Glob", "Bash"],
    "model": "sonnet"
  }
}'
```

---

## 4. フロントマター設定リファレンス

| フィールド | 説明 | デフォルト |
|-----------|------|-----------|
| `name` | 一意の識別子（小文字、ハイフン） | ディレクトリ名 |
| `description` | いつ委任するかの説明 | — |
| `tools` | 使用可能なツール | 全ツール |
| `disallowedTools` | 明示的に禁止するツール | — |
| `model` | 使用モデル | 親から継承 |
| `permissionMode` | パーミッションモード | `default` |
| `maxTurns` | 最大ターン数 | — |
| `skills` | プリロードするスキル | — |
| `mcpServers` | 使用可能なMCPサーバー | — |
| `hooks` | スコープ限定のHook | — |
| `memory` | 永続メモリスコープ | — |

---

## 5. パーミッションモード

| モード | 動作 |
|--------|------|
| `default` | 通常のパーミッション確認 |
| `acceptEdits` | ファイル編集を自動承認 |
| `dontAsk` | 許可ダイアログを自動拒否 |
| `bypassPermissions` | 全チェックをスキップ（要注意） |
| `plan` | 読み取り専用（Planモード） |
| `delegate` | 調整のみ（Agent Team用） |

---

## 6. 永続メモリ

サブエージェントに学習した内容を記憶させられる:

```yaml
---
name: code-reviewer
memory: project
---
```

| スコープ | 保存場所 |
|---------|---------|
| `user` | `~/.claude/agent-memory/<名前>/` |
| `project` | `.claude/agent-memory/<名前>/` |
| `local` | `.claude/agent-memory-local/<名前>/` |

エージェントは作業中にメモリを更新し、次回起動時に参照する。レビューパターン、プロジェクト固有の知見などが蓄積される。

---

## 7. サブエージェントの使い方

### 自動委任

description にタスクの説明を書いておくと、Claude が自動的に委任する:

```yaml
description: コード変更を品質・セキュリティの観点でレビューする。コード変更後にプロアクティブに使用する。
```

「プロアクティブに使用する」と書くと、Claude が積極的に委任するようになる。

### 明示的に依頼

```
> code-reviewer サブエージェントで最近の変更をレビューして
> test-runner エージェントでテストを修正して
```

### フォアグラウンド / バックグラウンド

- **フォアグラウンド**: メインの会話がブロックされ、完了を待つ
- **バックグラウンド**: 並行して実行。`Ctrl+B` で移行可能

### サブエージェントの再開

サブエージェントは会話履歴を保持。続きを依頼可能:

```
> さっきのコードレビューの続き、認可ロジックも分析して
```

---

## 8. 高度な機能

### スキルのプリロード

```yaml
---
name: api-developer
skills:
  - api-conventions
  - error-handling-patterns
---

プリロードされた規約とパターンに従ってAPIエンドポイントを実装してください。
```

### Hook のスコープ限定

```yaml
---
name: db-reader
tools: Bash
hooks:
  PreToolUse:
    - matcher: "Bash"
      hooks:
        - type: command
          command: "./scripts/validate-readonly-query.sh"
---
```

このエージェントの Bash 実行時のみ、読み取り専用クエリの検証が走る。

### サブエージェントの無効化

```json
{
  "permissions": {
    "deny": ["Task(Explore)", "Task(my-custom-agent)"]
  }
}
```

---

## ハンズオン演習

### 演習 1: `/agents` でコードレビュアーを作成

```
# Claude Code を起動
claude

# /agents コマンドで作成
/agents

# 以下を設定:
# - 名前: code-reviewer
# - 説明: コードの品質とセキュリティをレビュー
# - ツール: Read, Grep, Glob, Bash
# - モデル: sonnet
```

### 演習 2: テストランナーエージェントを手動作成

`.claude/agents/test-runner/test-runner.md`:

```yaml
---
name: test-runner
description: テストを実行し、失敗を修正する。テスト関連のタスクに使用する。
tools: Read, Edit, Bash, Grep, Glob
model: sonnet
permissionMode: acceptEdits
---

あなたはテスト専門のエンジニアです。

手順:
1. テストスイートを実行
2. 失敗したテストを分析
3. テストコードまたはソースコードを修正
4. テストが全てパスするまで繰り返す

ルール:
- テストの修正よりもソースコードの修正を優先
- モックは最小限に
- テストカバレッジを下げない
```

テスト:

```
> test-runner エージェントでテストを実行して、失敗があれば修正して
```

### 演習 3: メモリ付きエージェント

`.claude/agents/learning-reviewer/learning-reviewer.md`:

```yaml
---
name: learning-reviewer
description: 学習するコードレビュアー。レビューのたびに知見を蓄積する。
tools: Read, Grep, Glob
model: sonnet
memory: project
---

あなたは学習するコードレビュアーです。

レビュー時:
1. コードを分析
2. 問題点と改善案を報告
3. 発見したパターンや慣習をメモリに記録

メモリに記録すべきこと:
- プロジェクト固有のコーディングパターン
- 繰り返し発見される問題
- チームの好むスタイル
```

テスト:

```
> learning-reviewer で src/ をレビューして

# 2回目のレビュー
> もう一度 learning-reviewer でレビューして
# → 前回の知見が活かされているか確認
```

### 演習 4: 自動委任の体験

```
# code-reviewer の description に "プロアクティブに使用する" を含める
# その後:
> この関数をリファクタリングして
# → Claude がリファクタリング後に自動的に code-reviewer に委任するか観察
```

---

## Claude Agent SDK（補足）

プログラマティックにサブエージェントを制御したい場合は Agent SDK を使う:

```bash
# インストール
pip install claude-agent-sdk   # Python
npm install @anthropic-ai/claude-agent-sdk  # TypeScript
```

```python
import asyncio
from claude_agent_sdk import query, ClaudeAgentOptions

async def main():
    async for message in query(
        prompt="src/auth.py のバグを見つけて修正して",
        options=ClaudeAgentOptions(allowed_tools=["Read", "Edit", "Bash"])
    ):
        if hasattr(message, "result"):
            print(message.result)

asyncio.run(main())
```

詳細は公式ドキュメントを参照。

---

## チェックリスト

- [ ] ビルトインサブエージェント（Explore, Plan, General-purpose）を理解した
- [ ] `/agents` でインタラクティブにエージェントを作成できた
- [ ] `.claude/agents/` に手動でエージェントファイルを作成できた
- [ ] tools, model, permissionMode の設定を理解した
- [ ] memory（永続メモリ）の仕組みを理解した
- [ ] 自動委任と明示的依頼の両方を試した

---

## 次のレッスン
→ [Lesson 8: Agent Team](./lesson8_agent_team.md)
