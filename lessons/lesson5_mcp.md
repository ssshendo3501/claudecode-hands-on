# Lesson 5: MCP (Model Context Protocol) — 外部ツールと連携する

## 概要

MCP（Model Context Protocol）はAIツール連携のオープン標準。MCPサーバーを追加することで、Claude Code から GitHub、データベース、Notion、Figma、Slack など**数百の外部サービス**にアクセスできるようになる。

---

## 1. MCP の仕組み

```
Claude Code  ←→  MCP サーバー  ←→  外部サービス
(クライアント)     (橋渡し)          (GitHub, DB, etc.)
```

MCPサーバーは3つの要素を提供する:
- **Tools（ツール）**: Claude が呼び出せるアクション（例: issue作成、DB検索）
- **Resources（リソース）**: `@` メンションで参照できるデータ
- **Prompts（プロンプト）**: スラッシュコマンドとして使える定型操作

---

## 2. トランスポートの種類

### HTTP（リモート、推奨）

クラウドサービスとの接続に最適:

```bash
claude mcp add --transport http <名前> <URL>

# 例: Notion と接続
claude mcp add --transport http notion https://mcp.notion.com/mcp

# 認証ヘッダー付き
claude mcp add --transport http secure-api https://api.example.com/mcp \
  --header "Authorization: Bearer your-token"
```

### SSE（Server-Sent Events、非推奨）

```bash
claude mcp add --transport sse <名前> <URL>
```

### stdio（ローカル）

ローカルプロセスとして実行:

```bash
claude mcp add --transport stdio <名前> -- <コマンド>

# 例: filesystem サーバー
claude mcp add --transport stdio filesystem -- \
  npx -y @modelcontextprotocol/server-filesystem /path/to/dir
```

**重要**: `--transport`, `--env`, `--scope` などのオプションは名前の**前**に、`--` はコマンドの**前**に置く。

---

## 3. スコープ（保存場所）

| スコープ | 保存先 | チーム共有 | 用途 |
|---------|--------|-----------|------|
| `local` | `~/.claude.json` | しない | 個人のAPI キー付きサーバー |
| `project` | `.mcp.json`（Git管理） | する | チーム共通のツール |
| `user` | `~/.claude.json` | しない | 個人のクロスプロジェクトツール |

```bash
# スコープを指定して追加
claude mcp add --transport http --scope project github https://mcp.github.com/mcp
claude mcp add --transport http --scope local my-api https://my-api.com/mcp
```

---

## 4. 管理コマンド

```bash
# 一覧表示
claude mcp list

# 詳細確認
claude mcp get github

# 削除
claude mcp remove github

# セッション内でステータス確認・認証
/mcp
```

---

## 5. `.mcp.json` によるプロジェクト共有

プロジェクトルートに `.mcp.json` を置くとチームで設定を共有できる:

```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://mcp.github.com/mcp"
    },
    "database": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@bytebase/dbhub", "--dsn", "${DB_DSN}"]
    },
    "custom-api": {
      "type": "http",
      "url": "${API_BASE_URL:-https://api.example.com}/mcp",
      "headers": {
        "Authorization": "Bearer ${API_KEY}"
      }
    }
  }
}
```

### 環境変数の展開

- `${VAR}` — 環境変数を展開
- `${VAR:-default}` — デフォルト値付き
- チームメンバーは各自の `.env` で値を設定

---

## 6. OAuth 認証

多くのクラウドMCPサーバーはOAuth 2.0を使う:

```bash
# 1. サーバーを追加
claude mcp add --transport http notion https://mcp.notion.com/mcp

# 2. Claude Code 内で認証
/mcp
# → ブラウザが開いてログイン画面が表示される
# → 認証後、トークンが自動保存・自動更新される
```

---

## 7. MCP の活用例

### GitHub との連携

```bash
# 追加
claude mcp add --transport http github https://mcp.github.com/mcp

# 使用例
> issue #42 の内容を確認して
> 新しいPRを作成して
> 最近のコミット履歴を見せて
```

### データベースクエリ

```bash
# PostgreSQL
claude mcp add --transport stdio db -- \
  npx -y @bytebase/dbhub --dsn "postgresql://user:pass@localhost:5432/mydb"

# 使用例
> 今月の売上合計を計算して
> ユーザーテーブルの構造を見せて
```

### ブラウザ操作（Playwright）

```bash
# Playwright MCP
claude mcp add --transport stdio playwright -- \
  npx -y @playwright/mcp@latest

# 使用例
> example.com を開いてスクリーンショットを撮って
> ログインフォームに入力してテストして
```

### MCP リソースの参照

```
> @github:issue://123 を分析して修正案を考えて
```

### MCP プロンプトをコマンドとして使用

```
/mcp__github__list_prs
/mcp__github__pr_review 456
```

---

## 8. MCP Tool Search

MCPツールが増えすぎるとコンテキストを圧迫する。Tool Search 機能が自動的にツール定義の読み込みを遅延させる:

```bash
# 閾値をカスタマイズ（デフォルトは10%）
ENABLE_TOOL_SEARCH=auto:5 claude

# 無効化
ENABLE_TOOL_SEARCH=false claude
```

---

## ハンズオン演習

### 演習 1: filesystem MCP サーバーを追加する

```bash
# 1. filesystem サーバーを追加
claude mcp add --transport stdio filesystem -- \
  npx -y @modelcontextprotocol/server-filesystem ~/Desktop

# 2. 確認
claude mcp list

# 3. Claude Code で使ってみる
claude
> デスクトップにあるファイルを一覧して（MCPのfilesystemツールを使って）
```

### 演習 2: GitHub MCP を設定する

```bash
# 1. GitHub MCP サーバーを追加
claude mcp add --transport http github https://mcp.github.com/mcp

# 2. 認証
claude
/mcp
# → ブラウザで GitHub にログイン

# 3. 使ってみる
> 自分のリポジトリ一覧を見せて
> [リポジトリ名] の最近のissueを確認して
```

### 演習 3: `.mcp.json` でチーム設定を作成

プロジェクトルートに `.mcp.json` を作成:

```json
{
  "mcpServers": {
    "filesystem": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "."]
    }
  }
}
```

```bash
# Git にコミット
git add .mcp.json
git commit -m "Add MCP server configuration"

# チームメンバーが clone すると自動的に使える
```

### 演習 4: MCP サーバーの状態確認

```bash
# Claude Code 内で
/mcp

# 各サーバーの接続状態を確認
# 認証が必要なサーバーは再認証
# 問題があるサーバーのトラブルシュート
```

---

## トラブルシューティング

| 問題 | 対処法 |
|------|--------|
| サーバーが接続されない | `claude mcp list` で設定確認 → `claude mcp remove` → 再追加 |
| 認証エラー | `/mcp` で再認証 |
| ツールが見つからない | `claude mcp get <名前>` で詳細確認 |
| コマンドが失敗する | `--transport` と `--` の位置を確認 |

---

## チェックリスト

- [ ] MCPの概念（クライアント-サーバーモデル）を理解した
- [ ] `claude mcp add` で HTTP / stdio サーバーを追加できた
- [ ] `claude mcp list` / `claude mcp get` / `claude mcp remove` を使える
- [ ] `.mcp.json` でプロジェクト設定を共有する方法を理解した
- [ ] OAuth認証フローを体験した
- [ ] `/mcp` でサーバー状態を確認できた

---

## 次のレッスン
→ [Lesson 6: Hooks](./lesson6_hooks.md)
