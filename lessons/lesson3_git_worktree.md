# Lesson 3: Git Worktree — 並列開発を実現する

## 概要

Git worktree を使うと、1つのリポジトリから**複数のブランチを別々のディレクトリに同時展開**できる。Claude Code と組み合わせることで、複数のタスクを完全に独立した環境で並列に進められる。

---

## 1. Git Worktree とは

### 通常のGit開発の問題

通常の開発では、ブランチを切り替えるたびに:
- ファイルが全て書き換わる
- `node_modules` の再インストールが必要になることがある
- 作業中のファイルを stash しなければならない
- 1つのブランチしか同時に作業できない

### Worktree が解決すること

```
my-project/          ← メインの作業ディレクトリ (main ブランチ)
my-project-feature/  ← worktree (feature ブランチ)
my-project-bugfix/   ← worktree (bugfix ブランチ)
```

- 各ディレクトリは**完全に独立**したファイル群を持つ
- Git履歴とリモート接続は**共有**
- stash 不要、ブランチ切替不要
- 各ディレクトリで別々のClaude Codeセッションを起動できる

### 基本コマンド

```bash
# worktree を作成（新しいブランチ）
git worktree add ../project-feature -b feature-branch

# worktree を作成（既存のブランチ）
git worktree add ../project-bugfix bugfix-branch

# worktree の一覧
git worktree list

# worktree を削除
git worktree remove ../project-feature

# 不要になったworktree情報をクリーンアップ
git worktree prune
```

---

## 2. Claude Code との組み合わせ

### 基本パターン: 並列作業

```bash
# ターミナル1: メイン作業
cd my-project
claude
# → /rename main-work

# ターミナル2: 機能開発
cd ../my-project-feature
claude
# → /rename feature-auth

# ターミナル3: バグ修正
cd ../my-project-bugfix
claude
# → /rename bugfix-login
```

各Claude Codeセッションは:
- 独立したコンテキストウィンドウを持つ
- 互いの変更に干渉しない
- それぞれのブランチのファイルだけを見る

### 重要: 環境の初期化

新しいworktreeを作成したら、プロジェクトの依存関係をインストールする必要がある:

| プロジェクトタイプ | 必要な作業 |
|---|---|
| JavaScript/TypeScript | `npm install` または `yarn` |
| Python | 仮想環境の作成 + `pip install` |
| Go | `go mod download` |
| その他 | プロジェクト固有のセットアップ手順に従う |

---

## 3. セッション管理

### セッション命名と復帰

```bash
# セッション中に名前をつける
/rename oauth-implementation

# 後日、名前でセッションを復帰
claude --resume oauth-implementation

# または対話的に選択
claude --resume
# → セッション一覧から選択
```

セッション一覧には以下が表示される:
- セッション名 or 最初のプロンプト
- 最終アクティビティからの経過時間
- メッセージ数
- Gitブランチ名

### セッションのフォーク

```bash
# 既存セッションから分岐して新セッション
claude --resume auth-session --fork-session
```

---

## 4. 実践パターン

### パターン1: Writer/Reviewer（実装者/レビュアー）

最も実用的なパターン。一方で実装し、もう一方でレビューする。

```
[ターミナル1 - Writer]
> レート制限ミドルウェアを実装して

[ターミナル2 - Reviewer]
> @src/middleware/rateLimiter.ts をレビューして。
> エッジケース、競合状態、既存ミドルウェアとの一貫性を確認して。

[ターミナル1 - Writer]
> レビューフィードバック: [ターミナル2の出力をペースト]
> これらの問題を修正して。
```

### パターン2: 並列機能開発

複数の独立した機能を同時に進める:

```bash
# worktree を作成
git worktree add ../project-auth -b feature/auth
git worktree add ../project-payments -b feature/payments

# それぞれでClaude Codeを起動
# ターミナル1: cd ../project-auth && claude
# ターミナル2: cd ../project-payments && claude
```

### パターン3: 本番環境の調査 + 修正

```bash
# worktree 1: main ブランチで原因調査（Planモード）
cd my-project
claude --permission-mode plan
# > ログインが失敗する原因を調査して

# worktree 2: 修正ブランチで実装
git worktree add ../project-hotfix -b hotfix/login-fix
cd ../project-hotfix
claude
# > [調査結果をペースト] この問題を修正して
```

### パターン4: Fan-Out（大規模バッチ処理）

```bash
# ファイルリストを生成
claude -p "React から Vue に移行が必要なファイルを一覧して" \
  --output-format json > files.json

# 各ファイルを並列処理
for file in $(cat files.json | jq -r '.[]'); do
  claude -p "$file を React から Vue に変換して" \
    --allowedTools "Edit" \
    --output-format json &
done
wait
```

---

## 5. 注意点

### 同じブランチの重複チェックアウト
- 1つのブランチは1つのworktreeにしかチェックアウトできない
- `git worktree add` で同じブランチを指定するとエラーになる

### ファイルの競合を避ける
- 各worktreeで異なるファイルを編集するのがベスト
- 同じファイルを複数のworktreeで編集するとマージ時に競合が発生する

### worktreeの後始末
```bash
# 不要になったら削除
git worktree remove ../project-feature

# すべてのworktreeを確認
git worktree list

# 壊れた参照をクリーンアップ
git worktree prune
```

---

## ハンズオン演習

### 演習 1: Worktreeの基本操作

```bash
# 1. サンプルリポジトリを作成
mkdir ~/Desktop/claudecode_study/hands-on/lesson3-repo
cd ~/Desktop/claudecode_study/hands-on/lesson3-repo
git init
echo '{"name": "lesson3", "version": "1.0.0"}' > package.json
echo "console.log('hello');" > index.js
git add . && git commit -m "initial commit"

# 2. worktree を作成
git worktree add ../lesson3-feature -b feature/add-utils
git worktree add ../lesson3-bugfix -b bugfix/fix-output

# 3. 一覧を確認
git worktree list

# 4. 各worktreeで別々のファイルを編集
echo "// feature branch" >> ../lesson3-feature/index.js
echo "// bugfix branch" >> ../lesson3-bugfix/index.js

# 5. 後始末
git worktree remove ../lesson3-feature
git worktree remove ../lesson3-bugfix
```

### 演習 2: Claude Code で並列セッション

```bash
# 1. worktree を作成
cd ~/Desktop/claudecode_study/hands-on/lesson3-repo
git worktree add ../lesson3-feature -b feature/calculator

# 2. ターミナル1: メインで Claude Code 起動
cd ~/Desktop/claudecode_study/hands-on/lesson3-repo
claude
# > /rename main-session
# > README.md を作成して

# 3. ターミナル2: feature worktree で Claude Code 起動
cd ~/Desktop/claudecode_study/hands-on/lesson3-feature
claude
# > /rename feature-calculator
# > 電卓モジュールを calculator.js として作成して
```

### 演習 3: Writer/Reviewer パターン

```bash
# ターミナル1 (Writer):
# > シンプルなTODOリストのCLIアプリを作成して

# ターミナル2 (Reviewer):
# > @todo.js をレビューして。エラーハンドリング、
# > エッジケース、コードの読みやすさを確認して。

# ターミナル1 に戻って:
# > [レビュー結果をペースト] フィードバックを反映して
```

### 演習 4: セッションの命名と復帰

```bash
# セッション中
/rename my-feature-work

# セッションを終了（Ctrl+D）

# 後で復帰
claude --resume my-feature-work
# → 以前の会話コンテキストが復元される
```

---

## チェックリスト

- [ ] `git worktree add/list/remove` を使える
- [ ] 複数のworktreeで別々のClaude Codeセッションを起動できた
- [ ] `/rename` と `/resume` でセッション管理ができる
- [ ] Writer/Reviewer パターンを試した
- [ ] worktree の後始末ができる

---

## 次のレッスン
→ [Lesson 4: Skills](./lesson4_skills.md)
