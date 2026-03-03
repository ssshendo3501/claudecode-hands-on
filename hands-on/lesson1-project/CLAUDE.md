# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ルール
- async/await を Promise.then() より優先する
- 変数名は説明的にする（1文字変数禁止、ループカウンタを除く）
- エラーメッセージは具体的に書く
- 日本語でコメントを書く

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
