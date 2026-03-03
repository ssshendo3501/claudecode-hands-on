# Lesson 2: コマンド & CLI操作 — 基本を固める

## 概要

Claude Code には豊富なスラッシュコマンド、CLIフラグ、キーボードショートカットがある。これらを使いこなすことで、コンテキスト管理・セッション操作・自動化の効率が大幅に向上する。

---

## 1. 主要スラッシュコマンド

セッション中に `/` を入力するとコマンド一覧が表示される。

### セッション管理

| コマンド | 説明 | 使用例 |
|---------|------|--------|
| `/clear` | 会話履歴をクリア（ファイル変更は保持） | タスク切替時に |
| `/compact [指示]` | 会話を圧縮（オプションで焦点を指定） | `/compact API変更に集中` |
| `/resume [セッション]` | 以前のセッションを再開 | `/resume auth-refactor` |
| `/rename <名前>` | セッションに名前をつける | `/rename oauth実装` |
| `/rewind` | コード/会話を以前の状態に巻き戻し | `/rewind` または `Esc+Esc` |

### 情報確認

| コマンド | 説明 |
|---------|------|
| `/cost` | トークン使用量とコストを表示 |
| `/context` | コンテキスト使用量をカラーグリッドで可視化 |
| `/status` | バージョン、モデル、アカウント情報を表示 |
| `/usage` | プランの使用制限とレート制限を表示 |
| `/stats` | 日別使用量、連続使用日数、履歴を可視化 |
| `/model` | モデルを選択・変更 |

### 開発ワークフロー

| コマンド | 説明 |
|---------|------|
| `/plan` | Planモード（読み取り専用の調査モード）に入る |
| `/init` | プロジェクトの CLAUDE.md を初期化 |
| `/memory` | CLAUDE.md とメモリファイルを編集 |
| `/permissions` | パーミッション設定を表示・更新 |
| `/config` | 設定画面を開く |
| `/doctor` | インストール状態のヘルスチェック |
| `/mcp` | MCPサーバー接続を管理 |
| `/hooks` | ライフサイクルフックを設定 |

### その他

| コマンド | 説明 |
|---------|------|
| `/copy` | 最後のアシスタント応答をクリップボードにコピー |
| `/export [ファイル名]` | 会話をファイルにエクスポート |
| `/theme` | カラーテーマを変更 |
| `/vim` | Vimモードの有効/無効切替 |
| `/tasks` | バックグラウンドタスクの一覧・管理 |

---

## 2. CLIフラグ（コマンドラインオプション）

ターミナルから `claude` コマンドに付けるオプション。自動化やスクリプトで威力を発揮。

### 実行モード

```bash
# ヘッドレスモード: 対話なしで応答を出力
claude -p "このファイルを説明して"

# 前回のセッションを再開
claude --continue    # 最新のセッション
claude --resume "セッション名"  # 名前指定

# Planモードで起動
claude --permission-mode plan
```

### モデル・設定

```bash
# モデル指定
claude --model opus
claude --model sonnet

# システムプロンプトの追加
claude --append-system-prompt "TypeScriptを常に使うこと"

# システムプロンプトの完全置換（上級者向け）
claude --system-prompt "あなたはセキュリティ監査人です"
```

### パーミッション・セキュリティ

```bash
# 許可するツールを指定
claude --allowedTools "Bash(npm run lint)" "Read"

# 禁止するツールを指定
claude --disallowedTools "Bash(curl *)" "Edit"

# 全パーミッションをスキップ（危険！サンドボックス環境のみ）
claude --dangerously-skip-permissions
```

### 出力フォーマット

```bash
# JSON出力（スクリプト向け）
claude -p "APIエンドポイントを一覧して" --output-format json

# ストリーミングJSON
claude -p "分析して" --output-format stream-json

# JSONスキーマで出力形式を強制
claude -p "ユーザー一覧" --json-schema '{"type":"array","items":{"type":"object","properties":{"name":{"type":"string"}}}}'
```

### コスト・制限

```bash
# 最大ターン数を制限（ヘッドレスモード）
claude -p "タスク" --max-turns 3

# 予算上限を設定（ヘッドレスモード）
claude -p "タスク" --max-budget-usd 5.00
```

### よく使う組み合わせ

```bash
# CI/CDでのコードレビュー
claude -p "このPRをレビューして" --output-format json --max-turns 5

# バッチ処理（ファイルごとに処理）
for file in src/**/*.js; do
  claude -p "$file をTypeScriptに変換して" \
    --allowedTools "Edit" \
    --output-format json
done

# 安全な調査モード
claude --permission-mode plan "認証システムを調査して"

# コスト制限付きの高品質タスク
claude -p "このコードをリファクタリングして" \
  --model opus \
  --max-budget-usd 10.00
```

---

## 3. キーボードショートカット

### 基本操作

| ショートカット | 動作 |
|--------------|------|
| `Ctrl+C` | 現在の入力/生成をキャンセル |
| `Ctrl+D` | セッションを終了 |
| `Ctrl+L` | ターミナル画面をクリア |
| `Ctrl+O` | Verboseモード切替（ツール使用の詳細を表示） |
| `Ctrl+R` | コマンド履歴の逆引き検索 |
| `Ctrl+G` | 外部テキストエディタでプロンプトを編集 |

### 重要なショートカット

| ショートカット | 動作 | 解説 |
|--------------|------|------|
| `Esc` + `Esc` | Rewindメニューを開く | コード/会話を以前の状態に復元 |
| `Shift+Tab` | パーミッションモード切替 | Auto/Plan/Normal を切替 |
| `Option+P` (Mac) | モデル切替 | プロンプトをクリアせずにモデル変更 |
| `Option+T` (Mac) | Extended Thinking切替 | 深い推論モードのON/OFF |
| `Ctrl+B` | バックグラウンド実行 | タスクをバックグラウンドに移行 |

### 複数行入力

| 方法 | ショートカット |
|------|--------------|
| バックスラッシュ | `\` + `Enter` （全ターミナル対応） |
| macOS標準 | `Option+Enter` |
| iTerm2等 | `Shift+Enter` |
| 改行コード | `Ctrl+J` |

### クイック入力

| 入力 | 動作 |
|------|------|
| `/` | コマンドメニューを開く |
| `!` | Bashモード（コマンドを直接実行） |
| `@` | ファイルパスの補完 |

---

## 4. パーミッションモード

Claude Code の安全性を制御する4つのモード:

| モード | 説明 | 使い分け |
|--------|------|---------|
| **default** | ツール使用時に毎回確認 | 通常の開発 |
| **plan** | 読み取り専用、変更不可 | コードベースの調査・計画 |
| **acceptEdits** | ファイル編集を自動承認 | 信頼できるタスク |
| **bypassPermissions** | 全チェックをスキップ | サンドボックス環境のみ |

### 切替方法
- セッション中: `Shift+Tab` で順番に切替
- 起動時: `claude --permission-mode plan`
- `/permissions` コマンドで詳細設定

### パーミッション設定の例

```json
{
  "permissions": {
    "allow": [
      "Bash(npm run test *)",
      "Bash(npm run lint)",
      "Bash(git commit *)",
      "Read(src/**)"
    ],
    "deny": [
      "Bash(rm -rf *)",
      "Read(.env*)",
      "Bash(git push *)"
    ]
  }
}
```

---

## ハンズオン演習

### 演習 1: Planモードで調査 → Normalモードで実装

```
# 1. Claude Code を起動
claude

# 2. /plan でPlanモードに入る
/plan

# 3. コードベースを調査
> このプロジェクトの構造を教えて
> テストはどう書かれている？

# 4. Shift+Tab でNormalモードに切替
# 5. 実装する
> 新しいユーティリティ関数を追加して
```

### 演習 2: コンテキスト管理

```
# 1. 長い会話をした後に
/context     # コンテキスト使用量を確認

# 2. コンテキストを圧縮
/compact API変更に焦点を当てて

# 3. 別のタスクに切り替える時
/clear       # 会話をリセット

# 4. コストを確認
/cost
```

### 演習 3: ヘッドレスモード

```bash
# JSON出力で情報取得
claude -p "package.json の依存関係を一覧して" --output-format json

# 特定のツールだけ許可して実行
claude -p "src/内のTypeScriptファイルを整理して" \
  --allowedTools "Read" "Edit" \
  --max-turns 5

# モデルを指定して実行
claude -p "このコードのバグを見つけて" --model opus
```

### 演習 4: ツール制限付き実行

```bash
# 読み取りのみ許可（安全な調査）
claude -p "セキュリティ上の問題を指摘して" \
  --allowedTools "Read" "Grep" "Glob"

# 編集のみ許可（コマンド実行なし）
claude -p "コードスタイルを統一して" \
  --allowedTools "Read" "Edit"
```

### 演習 5: Rewind（巻き戻し）

```
# 1. Claude にコードを変更させる
> この関数をリファクタリングして

# 2. 結果が気に入らない場合
# Esc+Esc を押す → Rewindメニューが開く
# → 復元したいチェックポイントを選択

# または
/rewind
```

---

## 知っておくと便利なTips

### 1. `@` でファイルを参照
```
> @src/auth.ts の認証フローを説明して
> @src/auth.ts#5-20 の部分だけ見て
```

### 2. `!` でBashコマンドを直接実行
```
> !git status
> !npm test
```

### 3. パイプで入力を渡す
```bash
cat error.log | claude -p "このエラーを説明して"
git diff | claude -p "この変更をレビューして"
```

### 4. 画像を貼り付け
- `Ctrl+V` / `Cmd+V` でクリップボードの画像を貼り付け
- スクリーンショットやUIモックを共有して「このデザインを実装して」と依頼できる

---

## チェックリスト

- [ ] `/plan`, `/clear`, `/compact`, `/context`, `/cost` を使いこなせる
- [ ] `Esc+Esc` で Rewind できる
- [ ] `Shift+Tab` でパーミッションモードを切替できる
- [ ] `claude -p` でヘッドレスモードを使える
- [ ] `--allowedTools` でツールを制限できる
- [ ] `--output-format json` でJSON出力ができる

---

## 次のレッスン
→ [Lesson 3: Git Worktree](./lesson3_git_worktree.md)
