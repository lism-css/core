# CLAUDE.md

`lism-css`は、CSSフレームワーク本体とReact / Astroのレイアウトコンポーネントのパッケージ。クラスやPropsの使い方は`skills/lism-css-guide/`と公式ドキュメント（`apps/site/src/content/ja/`）にある。


## 開発コマンド

```bash
pnpm dev         # 開発サーバー
pnpm build       # フルビルド（React + CSS）
pnpm build:js    # React のみ（Vite + tsc）
pnpm build:css   # CSS のみ（dist/ に JS のビルド結果が必要）
pnpm lint:style  # SCSS/CSS リント
```


## 見る場所

| 場所 | 内容 |
| --- | --- |
| `src/lib/getLismProps.ts` | Propsをクラスとスタイルに変換する処理の中心 |
| `src/components/index.ts` | 公開しているReactコンポーネントの一覧。ほとんどが`Lism`を土台にする |
| `astro/index.ts` | 公開しているAstroコンポーネントの一覧。ビルドせずそのまま配布する |
| `config/defaults/` | トークン・Props・ブレークポイントなどの既定値 |
| `src/scss/_with_layer.scss` | CSSレイヤーの順番と各層の役割 |
| `src/scss/_mixin.scss` | `@layer`あり版（`main.css`）となし版（`main_no_layer.css`）の出し分け |
| `bin/script-build-css.js` | CSSのビルド。生成処理は`packages/plugin/src/builder/`と共用 |


## 注意

- `dist/`と`*.gen.scss`は生成物なので手で編集しない。トークンやPropsを変えるときは`config/defaults/`を直して`pnpm build`し、更新された`*.gen.scss`もコミットする。`config/defaults/tokens.ts`で値が`'-'`のトークンだけは、ここから値が出力されず、必要な値は`src/scss/`側に手で書く（例: `base/tokens/_tokens.scss`の`--flow--s`）。
- ReactとAstroの両方に同じコンポーネントがある。片方を変えたらもう片方も合わせる。
- CSSレイヤーの名前と順番は利用者のCSSの優先度を左右するので、変えると破壊的変更になる（理由は[decisions.md](../../docs/decisions.md#css-layers)）。
- 設定の合成やCSS生成を変えるときは、先に[lism-config.md](../../docs/lism-config.md)を読む。

### Astroコンポーネントの空白

`astro/`の`.astro`では、タグと`<slot />`の間に改行やスペースを入れない。空白がそのままHTMLに出て、`<span>`などのインライン要素に余計なすき間ができる。

```astro
<!-- NG: スペースが入る -->
<Tag {...attrs}>
  <slot />
</Tag>

<!-- OK -->
<Tag {...attrs}><slot /></Tag>
```

### 深いパスの互換

`lism-css/lib/*`・`react/*`・`astro/*`の深いパスのうち、公開APIは`getLismProps`だけ。ただし`@lism-css/ui`のソースが一度でもimportしたものは、1.xの間はできれば互換を保つ。一覧は`packages/lism-ui/src/components/lismCssDeepImports.test.ts`、理由は[decisions.md](../../docs/decisions.md#deep-imports)。
