# Lesson 4: Skills — カスタムスラッシュコマンドを作る

## 概要

Skills は Claude Code の**カスタムスラッシュコマンド**。SKILL.md ファイルを書くだけで、自分専用のコマンドを作成できる。コード規約の適用、定型作業の自動化、チーム共通のワークフロー定義など、幅広く活用できる。

---

## 1. Skill の基本構造

### ディレクトリ構成

```
<skill-name>/
  SKILL.md          ← メインファイル（必須）
  reference.md      ← 補足資料（任意）
  examples.md       ← 使用例（任意）
  scripts/
    validate.sh     ← スクリプト（任意）
```

### SKILL.md の形式

```yaml
---
name: skill-name
description: このスキルの説明（Claudeが自動起動の判断に使う）
---

ここにClaudeへの指示を書く。
マークダウン形式で自由に記述できる。
```

---

## 2. 保存場所とスコープ

| 場所 | スコープ | 優先度 |
|------|---------|--------|
| `~/.claude/skills/<name>/SKILL.md` | 全プロジェクト共通（個人） | 1（最高） |
| `.claude/skills/<name>/SKILL.md` | 現在のプロジェクトのみ | 2 |
| プラグイン内 | プラグイン有効時 | 3 |

子ディレクトリの `.claude/skills/` も自動検出される（モノレポ向け）。

---

## 3. フロントマター設定

| フィールド | 説明 | 例 |
|-----------|------|-----|
| `name` | スキル識別子（小文字、ハイフン区切り） | `api-review` |
| `description` | いつ使うか（Claudeの自動判断に利用） | `APIエンドポイントのレビュー` |
| `argument-hint` | 補完時のヒント | `[ファイルパス]` |
| `disable-model-invocation` | Claudeの自動起動を禁止 | `true` |
| `user-invocable` | ユーザーメニューに表示するか | `false` |
| `allowed-tools` | 使用可能なツール | `Read, Grep, Glob` |
| `model` | 使用モデル | `sonnet`, `opus`, `haiku`, `inherit` |
| `context` | `fork` でサブエージェント実行 | `fork` |
| `agent` | サブエージェントタイプ | `Explore` |

---

## 4. 引数の受け渡し

### `$ARGUMENTS` 変数

```yaml
---
name: fix-issue
description: GitHub issueを修正する
disable-model-invocation: true
argument-hint: [issue番号]
---

GitHub issue #$ARGUMENTS を修正してください。
以下の手順で進めてください:
1. issueの内容を確認
2. 関連するコードを特定
3. 修正を実装
4. テストを追加
```

使い方: `/fix-issue 123` → Claude は「GitHub issue #123 を修正してください...」と受け取る

### インデックス指定

```markdown
$ARGUMENTS    → 全引数
$ARGUMENTS[0] → 1番目の引数
$ARGUMENTS[1] → 2番目の引数
$1            → $ARGUMENTS[0] の省略形
$2            → $ARGUMENTS[1] の省略形
```

---

## 5. 動的コンテキスト注入

バッククォートで囲んだシェルコマンドの出力をスキル内容に埋め込める:

```yaml
---
name: pr-review
description: 現在のPRをレビューする
context: fork
---

## PRのコンテキスト
- 差分: !`gh pr diff`
- コメント: !`gh pr view --comments`
- ステータス: !`gh pr status`

## レビュー指示
上記の情報をもとに、以下の観点でレビューしてください:
1. コードの品質
2. セキュリティ
3. テストカバレッジ
```

`!`バッククォート内のコマンドは即座に実行され、出力で置換される。

---

## 6. 起動の制御

### ユーザーのみ起動（手動トリガー）

```yaml
---
name: deploy
description: 本番環境にデプロイする
disable-model-invocation: true
---
```

`/deploy` で明示的に呼び出したときだけ実行。

### Claudeのみ起動（バックグラウンド知識）

```yaml
---
name: coding-standards
description: コーディング規約の参照情報
user-invocable: false
---
```

ユーザーのメニューには表示されないが、Claude が必要と判断したら自動的に参照する。

### ツール制限

```yaml
---
name: safe-reader
description: コードを安全に読むだけのスキル
allowed-tools: Read, Grep, Glob
---
```

このスキル実行中は Read, Grep, Glob しか使えない。

---

## 7. サブエージェント実行

`context: fork` を使うと、メインのコンテキストを汚さずに独立したサブエージェントとして実行できる:

```yaml
---
name: deep-research
description: トピックを徹底的にリサーチする
context: fork
agent: Explore
model: sonnet
---

$ARGUMENTS について徹底的にリサーチしてください:

1. Glob と Grep で関連ファイルを発見
2. コードを読んで分析
3. 具体的なファイルパスとともに結果を報告
```

**メリット**: リサーチの途中経過でメインセッションのコンテキストが消費されない。

---

## ハンズオン演習

### 演習 1: コード解説スキルを作る

```bash
# ディレクトリを作成
mkdir -p ~/.claude/skills/explain-code
```

`~/.claude/skills/explain-code/SKILL.md` を作成:

```yaml
---
name: explain-code
description: コードをわかりやすく解説する。コードの仕組みを知りたいときに使う。
argument-hint: [ファイルパスや関数名]
---

$ARGUMENTS のコードを以下の構成で解説してください:

## 1. 一言で言うと
このコードが何をするか、日常生活の例えで1文で説明

## 2. 処理フロー図
ASCII アートで処理の流れを図示

## 3. ステップバイステップ解説
コードを上から順に、各ステップで何が起きているか説明

## 4. 注意点
よくある間違いや誤解されやすいポイント
```

テスト: `/explain-code @src/index.ts`

### 演習 2: GitHub issue 対応スキルを作る

```bash
mkdir -p .claude/skills/fix-issue
```

`.claude/skills/fix-issue/SKILL.md` を作成:

```yaml
---
name: fix-issue
description: GitHub issue を解決する
disable-model-invocation: true
argument-hint: [issue番号]
allowed-tools: Read, Edit, Bash, Grep, Glob
---

GitHub issue #$1 を解決してください。

手順:
1. `gh issue view $1` で issue の内容を確認
2. 関連するコードを Grep/Glob で特定
3. 修正を実装
4. テストを追加・実行
5. 変更内容をまとめて報告
```

テスト: `/fix-issue 42`

### 演習 3: リサーチスキル（サブエージェント実行）

```bash
mkdir -p .claude/skills/research
```

`.claude/skills/research/SKILL.md` を作成:

```yaml
---
name: research
description: コードベースを深くリサーチする
context: fork
agent: Explore
model: haiku
argument-hint: [調査テーマ]
---

以下のテーマについてコードベースを徹底的に調査してください: $ARGUMENTS

調査手順:
1. Glob でプロジェクト構造を把握
2. Grep でキーワード検索
3. 関連ファイルを Read で詳細確認
4. 調査結果を以下の形式で報告:
   - 関連ファイル一覧（パスと役割）
   - コードの依存関係
   - 重要な設計判断
   - 改善の余地
```

テスト: `/research 認証フロー`

### 演習 4: スキルの動作確認

```bash
# Claude Code を起動
claude

# スキル一覧を確認
> どんなスキルが利用可能？

# 各スキルを呼び出し
/explain-code @index.js
/fix-issue 1
/research エラーハンドリング
```

---

## チェックリスト

- [ ] SKILL.md の基本構造（フロントマター + 本文）を理解した
- [ ] ユーザーレベル・プロジェクトレベルの使い分けを理解した
- [ ] `$ARGUMENTS` で引数を受け渡せる
- [ ] `context: fork` でサブエージェント実行できる
- [ ] `allowed-tools` でツールを制限できる
- [ ] `disable-model-invocation` で手動起動のみに設定できる
- [ ] 実際にスキルを作成して呼び出せた

---

## 次のレッスン
→ [Lesson 5: MCP](./lesson5_mcp.md)
