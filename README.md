# Claude Code マスター学習カリキュラム

Claude Code の中級〜上級機能を体系的に学ぶための教材集です。

## 対象者

- Claude Code の基本操作（コード生成、GitHub へのプッシュ）は経験済み
- CLAUDE.md、MCP、Hooks、Skills、Sub-agent などの高度な機能を学びたい方

## カリキュラム構成

| レッスン | テーマ | 概要 |
|---------|--------|------|
| [Lesson 1](lessons/lesson1_claude_md.md) | CLAUDE.md | プロジェクトの「記憶」設計。ルール・コードスタイル・ビルドコマンドをClaude Codeに伝える |
| [Lesson 2](lessons/lesson2_commands_cli.md) | コマンド & CLI操作 | スラッシュコマンド、CLIフラグ、キーボードショートカット、パーミッションモード |
| [Lesson 3](lessons/lesson3_git_worktree.md) | Git Worktree | 複数ブランチの並列作業とWriter/Reviewerパターン |
| [Lesson 4](lessons/lesson4_skills.md) | Skills | カスタムスラッシュコマンドの作成と活用 |
| [Lesson 5](lessons/lesson5_mcp.md) | MCP | GitHub・DB・ブラウザなど外部ツールとの連携 |
| [Lesson 6](lessons/lesson6_hooks.md) | Hooks | 自動フォーマット・ファイル保護・通知などのライフサイクル自動化 |
| [Lesson 7](lessons/lesson7_subagent.md) | Sub-agent | 専門エージェントへの委任とカスタムエージェント作成 |
| [Lesson 8](lessons/lesson8_agent_team.md) | Agent Team | 複数エージェントによるチーム協調作業（実験的機能） |

## ディレクトリ構成

```
claudecode_study/
├── lessons/          # 各レッスンの解説教材
└── hands-on/         # ハンズオン演習用プロジェクト
    └── lesson1-project/  # Lesson 1 の練習プロジェクト
```

## 各レッスンの構成

各レッスンは以下の形式で構成されています:

1. **概要** — その機能の価値と使いどころ
2. **解説** — 設定方法・オプション・仕組みの詳細
3. **ハンズオン演習** — 実際に手を動かす4〜5個の演習
4. **チェックリスト** — 理解度の自己確認

## 進め方

Lesson 1 から順番に進めることを推奨します。各レッスンのハンズオン演習を実際に Claude Code で試しながら学ぶと効果的です。

## 参考リンク

- [Claude Code 公式ドキュメント](https://docs.anthropic.com/ja/docs/claude-code/overview)
- [Claude Code GitHub](https://github.com/anthropics/claude-code)
