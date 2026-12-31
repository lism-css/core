# Lism CSS Documents

Astro + TypeScript + MDX で構築された、Lism CSS (`packages/lism-css`) & Lism UI (`packages/lism-ui`) 用のドキュメントサイト。

| 機能 | 技術 |
|------|------|
| フレームワーク | Astro 7.x |
| コンテンツ | MDX（コンテンツコレクション） |
| CSS | lism-css |
| 検索 | Pagefind（静的検索ライブラリ） |
| コードハイライト | Expressive Code（Shiki ベース） |
| OG 画像生成 | satori + sharp |
| 目次生成 | Starlight の generateToC 移植 |


## ディレクトリ構造

```
src/
├── components/     # サイト共通の部品（ヘッダー・サイドバー・目次・検索など）
│   ├── mdx/            # MDX にグローバル注入する部品
│   ├── parts/          # ページネーション・パンくずなどの汎用部品
│   ├── Preview/        # コードプレビュー UI
│   ├── ex/             # MDX 内のサンプル用部品
│   ├── KvEditor/       # トップページの編集デモ（同ディレクトリの README を参照）
│   ├── patterns/       # パターン一覧用 UI
│   ├── templates/      # テンプレート一覧・詳細用 UI
│   └── ui/             # UI 一覧用
├── config/         # サイト設定・サイドバー・パターン・テンプレート・リダイレクト・UI 翻訳
├── content.config.ts   # コンテンツコレクションのスキーマ
├── content/        # 記事（ja/ が root 言語、en/ が英語）
├── integrations/docs-md/ # ビルド時の Markdown・llms.txt 生成
├── layouts/        # ページレイアウト
├── lib/            # 記事取得・多言語・OG 画像・目次などの処理
│   └── satteri/        # Markdown / MDX 用の Sätteri プラグイン
├── pages/          # ルーティング（下の「セクション構造」を参照）
│   ├── preview/        # パターン・レイアウトデモのプレビュー
│   └── [lang]/         # 非 root 言語用のページ
├── styles/         # サイト独自の SCSS（入口は main.scss）
├── assets/         # OG 画像生成用のフォント・文字一覧・ロゴ
├── img/            # 画像
├── utils/          # 汎用ユーティリティ
└── types/          # 型定義
```


## セクション構造

サイトは `docs` / `ui` / `patterns` / `templates` / `demo` の複数セクションで構成されています。`docs` と `ui` はコンテンツコレクション（MDX）を、それ以外は `src/config/` の設定データをコンテンツソースとします。例外として `docs` 配下の `layout-demos` は設定データ駆動です。日本語（root言語）はプレフィックス無し、英語は `/en/` 配下で提供されます。

| セクション | URL（ja） | コンテンツソース | ページファイル |
|------------|-----------|-------------------|----------------|
| docs | `/docs/xxx/` | `content/{lang}/xxx.mdx` | `src/pages/docs/[...slug].astro` |
| docs（layout-demos） | `/docs/layout-demos/{category}/{id}/` | `src/config/layout-demos.ts` | `src/pages/docs/layout-demos/` |
| ui | `/ui/xxx/` | `content/{lang}/ui/xxx.mdx` | `src/pages/ui/[...slug].astro` |
| patterns | `/patterns/{category}/` | `src/config/patterns.ts` | `src/pages/patterns/` |
| templates | `/templates/` | `src/config/templates.ts` | `src/pages/templates/` |
| demo | `/demo/xxx/` | 各ページ内に直接記述 | `src/pages/demo/` |

英語版（`docs` / `ui` / `patterns` / `templates`）は `src/pages/[lang]/` 配下にまとめて実装されています。


## docs-md integration

`src/integrations/docs-md/` は、ビルド後の HTML を AI エージェント向けの Markdown に変換する Astro integration です。`docs` / `ui` セクションの各ページを `dist/{path}.md` として出力するほか、`/ui/` 一覧ページ用の `dist/ui.md` と、サイト全体のインデックスとなる `dist/llms.txt` を生成します。詳細な処理フローは [`docs/docs-md.md`](../../docs/docs-md.md) を参照してください。
