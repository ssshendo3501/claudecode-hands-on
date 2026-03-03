# Lesson 1: CLAUDE.md — プロジェクトの「記憶」を設計する

## 概要

CLAUDE.md は Claude Code の**最も重要な機能の1つ**。プロジェクトのルール、コードスタイル、ビルドコマンドなどを記述しておくと、Claude Code がセッション開始時に自動的に読み込み、すべてのやりとりに反映する。

人間の開発者に「このプロジェクトではこうやって開発してね」と伝えるオンボーディングドキュメントのようなもの。

---

## 1. CLAUDE.md の階層構造

CLAUDE.md は**複数の場所**に配置でき、それぞれスコープが異なる:

| 場所 | スコープ | Git共有 | 用途 |
|------|---------|---------|------|
| `./CLAUDE.md` | プロジェクト全体 | する | チーム共通のルール |
| `./.claude/CLAUDE.md` | プロジェクト全体 | する | 上と同じ（代替場所） |
| `./.claude/CLAUDE.local.md` | 自分だけ（プロジェクト内） | しない（自動gitignore） | 個人のローカル設定 |
| `~/.claude/CLAUDE.md` | 全プロジェクト共通 | しない | 個人の好み・スタイル |
| `./.claude/rules/*.md` | プロジェクト全体 | する | ルールのモジュール分割 |
| `~/.claude/rules/*.md` | 全プロジェクト共通 | しない | 個人のグローバルルール |

### 優先順位（高い順）
1. マネージド設定（組織レベル、上書き不可）
2. ローカルプロジェクト設定（`.claude/CLAUDE.local.md`）
3. プロジェクト設定（`./CLAUDE.md`）
4. ユーザー設定（`~/.claude/CLAUDE.md`）

### ファイル探索の仕組み
- 作業ディレクトリ**より上**の CLAUDE.md → セッション開始時にすべて読み込み
- **子ディレクトリ**の CLAUDE.md → そのディレクトリ内のファイルを読んだときにオンデマンドで読み込み
- モノレポで便利: `root/CLAUDE.md` と `root/frontend/CLAUDE.md` を使い分けられる

---

## 2. `/init` コマンドによる自動生成

```
/init
```

このコマンドを実行すると、Claude Code がプロジェクトを分析して CLAUDE.md を自動生成する:
- ビルドシステムの検出
- テストフレームワークの検出
- コードパターンの分析
- パッケージマネージャーの検出
- 言語固有の慣習の把握

**ポイント**: 自動生成後に内容をレビューし、不要な部分を削除・必要な部分を追加すること。

---

## 3. 効果的な CLAUDE.md の書き方

### 書くべきこと

```markdown
# コードスタイル
- ES modules (import/export) を使用、CommonJS (require) は使わない
- インポートは可能な限り分割代入する（例: import { foo } from 'bar'）
- インデントは2スペース

# ビルド & テスト
- ビルド: `npm run build`
- テスト: `npm test`
- 単一テスト実行: `npm test -- path/to/test.js`（パフォーマンスのため推奨）
- 型チェック: `npm run typecheck`（コミット前に必ず実行）

# Git ルール
- セマンティックコミットメッセージを使用（feat:, fix:, refactor:, etc.）
- ブランチ名: `feature/機能名`
- main への直接コミット禁止、必ずPRを作成

# アーキテクチャ
- APIレイヤーは `src/api/` — ビジネスロジックとHTTPを分離
- DB マイグレーションは `migrations/` — 適用済みマイグレーションは変更禁止
- 環境変数は `.env.example` に定義

# よくある落とし穴
- Node バージョンは >= 18.x (.nvmrc を確認)
- 認証テストにはローカルの Redis が必要
- API キーは `.env.local` に保存、絶対にコミットしない
```

### 書かないほうがいいこと
- Claude が既に知っている標準的な言語の慣習
- 詳細なAPIドキュメント（リンクを貼るだけでOK）
- 頻繁に変わる情報
- 「きれいなコードを書く」のような自明なこと
- ファイルごとの詳細な説明

### 書き方のコツ
- **具体的・実行可能に**: 「コードをきれいに」ではなく「2スペースインデント」
- **構造化**: 見出しと箇条書きで整理
- **簡潔に**: 各行について「これを削除したらClaudeが間違えるか？」と自問。NOなら削除
- **定期的に見直す**: プロジェクトの進化に合わせて更新
- **強調が必要な場合**: 「IMPORTANT」や「YOU MUST」を使うと遵守率が上がる

---

## 4. `@path/to/file` インポート構文

CLAUDE.md から他のファイルを参照できる:

```markdown
# プロジェクト概要
プロジェクトの概要は @README.md を参照。
利用可能な npm コマンドは @package.json を参照。

# 追加のルール
- Git ワークフロー: @docs/git-instructions.md
- API 規約: @docs/api-conventions.md
```

**仕組み:**
- 相対パスはインポート元のファイルからの相対
- 絶対パスも対応（`@~/.claude/shared-rules.md`）
- 最大インポート深度: 5階層
- コードブロック内の `@` はインポートとして評価されない

**注意**: 初回は承認ダイアログが表示される。

---

## 5. `.claude/rules/*.md` によるモジュール化

大きなプロジェクトではルールをファイル分割できる:

```
.claude/
  rules/
    code-style.md      # コードスタイルルール
    testing.md          # テストに関するルール
    git-workflow.md     # Git のワークフロー
    security.md         # セキュリティに関するルール
```

各ファイルは自動的に読み込まれる。チームで分担してルールを管理するのに便利。

---

## ハンズオン演習

### 演習 1: `/init` で CLAUDE.md を自動生成する

```bash
# 1. サンプルプロジェクトを作成
mkdir ~/Desktop/claudecode_study/hands-on/lesson1-project
cd ~/Desktop/claudecode_study/hands-on/lesson1-project
npm init -y
npm install typescript jest @types/jest ts-jest --save-dev

# 2. tsconfig.json を作成
# 3. Claude Code を起動して /init を実行
claude
# > /init
```

Claude が自動分析して CLAUDE.md を生成する。内容を確認しよう。

### 演習 2: ユーザーレベル CLAUDE.md を作成する

`~/.claude/CLAUDE.md` に個人の好みを記述:

```markdown
# 個人の好み
- async/await を Promise.then() より優先する
- 変数名は説明的にする（1文字変数禁止、ループカウンタを除く）
- エラーメッセージは具体的に書く
- 日本語でコメントを書く
```

### 演習 3: プロジェクトレベル CLAUDE.md を記述する

`./CLAUDE.md` にプロジェクトルールを記述:

```markdown
# lesson1-project

## ビルド & テスト
- ビルド: `npx tsc`
- テスト: `npx jest`
- リント: `npx eslint .`

## コードスタイル
- TypeScript strict モードを使用
- インデント: 2スペース
- セミコロン: あり
- 文字列: シングルクォート

## アーキテクチャ
- src/ 配下にソースコード
- tests/ 配下にテスト
- ユーティリティ関数は src/utils/ に配置
```

### 演習 4: ローカル設定を作成する

`.claude/CLAUDE.local.md` に自分だけの設定を記述:

```markdown
# ローカル設定（Git にコミットされない）
- ローカル API エンドポイント: http://localhost:3000
- テストデータ: ./test-data/
- デバッグモード: 有効
```

### 演習 5: CLAUDE.md の効果を確認する

Claude Code で以下を試す:
1. 「シンプルな足し算関数を作って」と依頼 → CLAUDE.md のスタイルルールに従っているか確認
2. 「テストを書いて」と依頼 → 指定したテストフレームワークを使っているか確認
3. CLAUDE.md のルールに反する依頼をして、Claude がルールを守るか確認

---

## チェックリスト

- [ ] `/init` で CLAUDE.md を自動生成できた
- [ ] ユーザーレベル、プロジェクトレベル、ローカルレベルの違いを理解した
- [ ] 効果的な CLAUDE.md の書き方を理解した
- [ ] `@` インポート構文を理解した
- [ ] CLAUDE.md のルールが実際にコード生成に反映されることを確認した

---

## 次のレッスン
→ [Lesson 2: コマンド & CLI操作](./lesson2_commands_cli.md)
