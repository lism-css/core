# Lism CSS ドキュメントサイト

`lism-css`と`@lism-css/ui`の公式ドキュメントサイト（`https://lism-css.com/`）。AstroとMDXで作り、静的ファイルとしてCloudflare Workersで配信する。

この文書は、コードを読む前に見る案内板。作業ルールと開発コマンドは[CLAUDE.md](./CLAUDE.md)、更新・翻訳・公開の手順は[site-update.md](../../docs/site-update.md)にある。


## ページと元データ

日本語がroot言語でURLに接頭辞が付かず、英語は`/en/`配下になる。英語のページは`src/pages/[lang]/`にまとめてある。

| セクション | 元データ | ページ |
| --- | --- | --- |
| `/docs/` | `src/content/{lang}/`のMDX | `src/pages/docs/` |
| `/docs/layout-demos/` | `src/config/layout-demos.ts` | `src/pages/docs/layout-demos/` |
| `/ui/` | `src/content/{lang}/ui/`のMDX | `src/pages/ui/` |
| `/patterns/` | `src/config/patterns.ts` | `src/pages/patterns/` |
| `/templates/` | `src/config/templates.ts` | `src/pages/templates/` |
| `/demo/` | 各ページに直接書く（日本語だけ） | `src/pages/demo/` |
| `/preview/` | パターンとlayout-demosの中身。iframeで埋め込む | `src/pages/preview/` |


## 機能ごとに最初に見る場所

| 機能 | 場所 |
| --- | --- |
| サイト全体の設定（言語・テーマの既定値など） | `src/config/site.ts` |
| 記事のfrontmatter | `src/content.config.ts` |
| 記事の取得と、未翻訳ページの日本語での代替 | `src/lib/content.ts` |
| MDXで`import`なしに使える部品 | `src/components/mdx/index.ts` |
| Markdownの独自記法（`:::type`、引用の出典など） | `astro.config.ts`の`markdown`と`src/lib/satteri/` |
| サイドバー | `src/config/sidebar.ts` |
| 目次 | `src/lib/generateToc.ts` |
| 画面の文言の翻訳 | `src/config/translations.ts`と`src/lib/i18n.ts` |
| テーマ切り替え | `src/components/Head.astro`（初期化）と`src/components/ThemeSwitch.astro` |
| 検索（Pagefind） | `src/components/SearchModal.astro` |
| コードブロック | `src/lib/expressive-code.config.ts` |
| OG画像 | `src/lib/ogImage.tsx`と`src/lib/pageHelpers.ts`の`generateOgImage` |
| 旧URLのリダイレクト | `src/config/redirects.ts` |
| AI向けの`.md`と`llms.txt`の生成 | `src/integrations/docs-md/index.ts` |
| 配信設定と応答ヘッダー | `wrangler.jsonc`・`public/_headers`・`worker/index.ts` |
| トップページの編集デモ | [`src/components/KvEditor/`](./src/components/KvEditor/README.md) |


## 注意

- 検索の索引はビルド後に作るので、開発サーバーでは検索が動かない。
- `article`の`data-pagefind-body`は、検索の対象と、`.md`へ変換する記事ページの目印を兼ねる。外すと、検索と`.md`の両方からそのページが消える。
- `.md`への変換は、`Callout`・`DocsLink`・`Preview`などの部品が出すclass名と色を手がかりにする。部品のclass名や色を変えたら、`src/integrations/docs-md/`の`rehype-*.ts`も合わせる。
- 記事の`title`・`description`にOG画像用フォントに無い文字が入ると、ビルドが失敗する。`pyftsubset`（`pip install fonttools`）を入れて`pnpm og:font`を実行し、`src/assets/og/`の変更をコミットする。

設計判断の理由は[decisions.md](../../docs/decisions.md)の「ドキュメントサイト」にある。
