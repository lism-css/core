基準日: 2026-12-31・コミット2324986a9

# lism.config.jsの実装案内

`lism.config.js`は、CSSの出力、React / Astroコンポーネントの設定、`lism-cli ui`の出力先を1つにまとめる設定ファイル。処理が`lism-css`・`@lism-css/plugin`・`lism-cli`の3パッケージに分かれるので、見る場所と変更時の注意をここにまとめる。使い方は公式ドキュメントの[config.mdx](../apps/site/src/content/ja/customize/config.mdx)にある。


## 見る場所

設定の定義と、コンポーネント側:

- `packages/lism-css/config/types.ts`の`LismConfig`: 書けるキーの一覧
- `packages/lism-css/config/defaults/`: 既定値。`full.css`用の追加分は`packages/lism-css/config/presets/props-full.ts`
- `packages/lism-css/config/index.ts`: コンポーネントが使う設定の合成

CSSと型の生成（`packages/plugin/src/builder/`）:

- `load-config.ts`の`computeBuildConfigs`: CSS用の設定の合成
- `compile.ts`: CSSのコンパイル
- `gen-types.ts`: 追加したPropなどを型に反映する`lism-env.d.ts`の生成
- `vite.ts`・`astro.ts`・`next.ts`・`webpack.ts`: ビルドツールごとの入口
- `scss-source.ts`: 利用者が自分でSCSSをビルドする構成向け

そのほか:

- `packages/plugin/bin/cli.mjs`: `lism-css build`コマンド
- `packages/plugin/src/purge/`: 未使用CSSの削除
- `packages/lism-cli/src/config.ts`: `ui`キーの読み込み


## 注意

- **合成の順番は2か所にある。** コンポーネント側（`config/index.ts`）とCSS側（`computeBuildConfigs`）で順番がずれると、コンポーネントが出すクラスとCSSが食い違う。片方を変えたらもう片方も合わせる。
- **設定ファイルを探す順番も2か所にある。** `load-config.ts`と`packages/lism-cli/src/config.ts`をそろえる。
- **`packages/plugin/src/builder/`の変更は、`lism-css`本体のCSSにも影響する。** 本体のCSSビルド（`packages/lism-css/bin/script-build-css.js`）も同じコードを使う。
- **`lism-css build`は、インストール済みの`lism-css`の`dist/css`を上書きする。** プラグイン無しの`import 'lism-css/main.css'`でも設定を反映するため。`node_modules`を入れ直すと消えるので、利用者はそのたびに実行し直す必要がある。
- **`defaultImportant`と`isFullMode`はビルド時だけの設定。** ブラウザで設定を足す`window._LISM_CSS_CONFIG_`では切り替えられない。
- **型を付ける補助関数（`defineConfig`）は用意しない。** `satisfies LismConfig`のほうが、値の型の保持・打ち間違いの検出・エラー文の分かりやすさで優れる。
- **`@lism-css/plugin/webpack`の`withLismWebpack`は、公式ドキュメントに載せない。** 載っていないのは書き漏れではなく、意図したもの。
