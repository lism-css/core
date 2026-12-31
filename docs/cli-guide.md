基準日: 2026-12-31・コミット2324986a9

# CLIと配信物の運営ガイド

`lism-cli`・`create-lism`の公開手順と、CLIが配るテンプレート（`templates/`）・スキル（`skills/`）の運営上の注意をまとめる。利用者向けの使い方は[packages/lism-cli/README.md](../packages/lism-cli/README.md)、テンプレートの撮影は[template-screenshots.md](./template-screenshots.md)にある。


## 見る場所

- `packages/lism-cli/src/createProgram.ts`: 全コマンドとオプションの定義
- `packages/lism-cli/src/constants.ts`: 配信元のリポジトリ・ref・パスと、配布するスキルの一覧（`SKILL_NAMES`）
- `packages/lism-cli/src/commands/`: 各コマンドの実装。テンプレートの展開は`create.ts`、スキルは`skill/`
- `packages/lism-cli/src/i18n.ts`の`detectLang`: 表示言語の決め方。`create`で生成する言語は`create.ts`の`resolveLang`
- `templates/manifest.ts`の`TEMPLATES`: 配信するテンプレートの一覧。CLIとサイトの両方が読む
- `packages/create-lism/`: `pnpm create lism`用のラッパー。`lism-cli`を取り込んでビルドするので、実行時の依存は無い


## 🚨 既定ref（最重要）

`packages/lism-cli/src/constants.ts`の`DEFAULT_UI_REF` / `DEFAULT_SKILL_REF` / `DEFAULT_TEMPLATES_REF`は、ブランチに関係なく常に`'main'`。dev / mainのマージで切り替えない。検証目的のbeta publishでもPRブランチに変えない（ブランチ削除で公開済みCLIが壊れる）。

- UI部品・スキル・テンプレートの中身は、公開済みのCLIも`main`から取得する。`main`へマージした時点で利用者に届く。
- dev側を試すときは、コマンドの`--ref dev`で都度指定する。
- `--ref`が変えるのは取得元だけ。スキルとテンプレートの一覧はCLI本体に焼き込まれているので、dev側で追加したものを試すにはdevのCLIをローカルビルドする。


## build / publish

```bash
nr build:cli    # cli → create-lism の順（^build依存で順序保証）
nr publish:cli  # build → lism-cli publish → create-lism publish
```

- `lism-cli`と`create-lism`は同じバージョンで一緒にpublishする。
- `lism-css`・`@lism-css/ui`・`@lism-css/plugin`を公開しただけなら、CLIの再公開は要らない。`create`が実行時にnpmの最新版を調べる。
- `packages/lism-ui/registry-index.json`はcommit対象。コンポーネント増減時は`pnpm --filter @lism-css/ui build`で再生成してcommitする。

### publish前チェック

- [ ] `constants.ts`の3つのrefが`'main'`
- [ ] `registry-index.json`が最新
- [ ] `nr lint` / `nr typecheck` / `nr test`
- [ ] `node packages/lism-cli/bin/lism-cli.mjs --help`でコマンド体系を目視確認


## スキルの配布

配布元は`skills/`で、`lism-cli skill`と[skills.sh](https://skills.sh/)の`npx skills add lism-css/core`の両方がここから取得する。スキルを足したら`SKILL_NAMES`にも足す。

- 知識の正本は`lism-css-guide`に置く。`lism-css-refactor`と`lism-mockup-guide`は一般的な知識を持たず、同じ階層に`lism-css-guide`がある前提で参照する。
- `lism-mockup-guide`が扱うデータの決まりの正本は`packages/mockup/templates/README.md`。スキル側は要約だけを持つ。
- 判定記号（✅・⏸など）は`lism-css-guide`と`lism-css-refactor`で意味が違う。片方を直すときに、もう片方の決まりを当てはめない。
- `lism-css-guide`はMCPサーバーの返答にも使う。見出しやファイル構成を変えるときは[packages/mcp/CLAUDE.md](../packages/mcp/CLAUDE.md)を確認する。
- `skill update`と`skill add --overwrite`は、配置先のディレクトリを確認なしで丸ごと消してからコピーする。利用者が足したファイルも残らないので、利用者向けの案内からこの警告を外さない。


## テンプレ運用

`templates/`配下が`lism-cli create`の配信元。言語別ページの方針と意図的な言語差は[templates/README.md](../templates/README.md)にある。

### 追加するとき

1. `templates/`にプロジェクトを作り、`package.json`に`"private": true`を付ける（npmへの誤公開防止）。LPのvariantなら`templates/lp/astro/src/pages/{variant}/index.astro`を作る。
2. `templates/manifest.ts`の`TEMPLATES`に登録する。
3. サムネイルを撮影してコミットする（[撮影手順](./template-screenshots.md#運用フロー)）。無いとサイトのビルドが失敗する。LPのvariantは、撮影後にプレビューの一覧ページへの登録も要る（手順は同じリンク先）。

`TEMPLATES`はCLI本体に焼き込まれるので、利用者が`create`で選べるようになるのは次にCLIを公開してから。

### 英語版

方式は2つあり、`manifest.ts`の`kind`で決まる。CLIがどう重ねるかは`manifest.ts`の型のコメントにある。

- **差分ファイル方式**（コード中の呼び名はoverlay。`project`型。ブログ）: `.lang/en/`に差分ファイルだけを置き、`langOverlays`に登録する。画面の文言を`siteConfig.uiText`などへまとめておくと差分が小さく済む。
  - 確認: `nr build:template:en <pkg>`→`nr preview:template <pkg>`
- **別ページ方式**（`single-project-variant`型。LP）: `src/pages/en/{variant}/`に、日本語版と違うファイルだけを置く。必要なら`src/components/en/{variant}/`も使う。`manifest.ts`への追加は要らない。
  - 日本語版のファイルは`@/pages/{variant}/_style.css`のように`@/`で参照する。`../../{variant}/`のような相対パスは、CLIが展開時に書き換えないので生成先で壊れる。
  - ページ全体だけに当てる言語別CSSは`:root[lang='ja']`で絞る。英語版にも`lang="ja"`の要素があり、素の`[lang='ja']`はそこにも当たる。
  - 確認: `nr build:template lp-astro`→`nr preview:template lp-astro`

CLIの展開処理も変える場合は、CLIを先に公開してからテンプレートの変更を`main`へマージする。公開済みの古いCLIも`main`のテンプレートを取得するため。

### プレビューデプロイ（`templates.lism-css.com`）

Cloudflare Pagesへwranglerで配信する。

- `nr deploy:templates`: 全テンプレートをビルドして1つにまとめ、Pagesプロジェクト`lism-templates`へ配信する。
- `nr deploy:template <pkg>`: 1つだけビルドし、Pagesプロジェクト`lism-<pkg>`へ配信する。
