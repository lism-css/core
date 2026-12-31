# CLAUDE.md

`@lism-css/ui`は、`lism-css`の上に作ったUIコンポーネント（Accordion・Modal・Tabsなど）のパッケージ。ReactとAstroの両方に提供する。使い方は[README.ja.md](./README.ja.md)と公式ドキュメント（`apps/site/src/content/ja/ui/`）にある。


## 開発コマンド

```bash
pnpm dev           # 開発サーバー
pnpm build         # フルビルド（registry-index + React + exports + CSS）
pnpm build:css     # CSS のみ
pnpm gen:registry  # registry-index.json を再生成
```


## 見る場所

| 場所 | 内容 |
| --- | --- |
| `src/components/{名前}/` | コンポーネント本体。`react/`と`astro/`に分かれ、共通の処理とスタイル（`_style.css`）は直下に置く。動きのある部品の構成は`Accordion/`が見本になる |
| `src/components/react.ts`・`astro.ts` | 一括importで公開するコンポーネントの一覧 |
| `src/style.scss` | 全部品のCSSをまとめた`style.css`の元 |
| `src/helper/` | 共通の関数と既定アイコン |
| `scripts/generate-exports.ts` | `package.json`の`exports`の生成 |
| `scripts/generate-registry-index.ts` | `lism-cli ui`が読む部品一覧（`registry-index.json`）の生成 |


## 注意

- `dist/`・`registry-index.json`・`package.json`の`exports`は生成物なので手で編集しない。`registry-index.json`と`package.json`は、`pnpm build`で更新されたらコミットする。
- ReactとAstroの両方に同じコンポーネントがある。片方を変えたらもう片方も合わせる。
- `index`は必ず`.ts`で作る。`react/index.ts`と`astro/index.ts`の両方がそろった部品だけが`exports`に載り、`.js`だと漏れる。
- docsやサンプルコードでは、`@lism-css/ui/react/Accordion`のようなコンポーネント単位のimportを使う。`@lism-css/ui/react`・`@lism-css/ui/astro`からの一括importは、互換のために残しているだけ（[deprecations.md](../../docs/deprecations.md)）。
- `_style.css`の先頭には`@layer lism-base, lism-block;`を置く。理由は[decisions.md](../../docs/decisions.md#ui-css-layer-order)。

### コンポーネントを足すとき

次の3つは自動で更新されないので、手で足す。

- `src/components/react.ts`と`src/components/astro.ts`
- `src/style.scss`（`_style.css`がある場合）
- `vite.config.js`の`entries`（ブラウザーで動く`script.ts`がある場合）

パッケージに置くかどうかの線引きは[decisions.md](../../docs/decisions.md#ui-package-scope)にある。
