基準日: 2026-12-31・コミット2324986a9

# テンプレートの撮影手順

`templates/`の各テンプレートのサムネイルを撮影し、見た目の差分を確かめる手順。撮った画像はサイトのテンプレート一覧に使う。パターンの撮影は[pattern-screenshots.md](./pattern-screenshots.md)で、ビルドの要否やポートが違う。

撮影処理は`apps/site/scripts/template-screenshots.ts`。各テンプレート直下の`screenshots.config.json`に撮影するページを書く。このファイルがあるテンプレートが自動で対象になる。設定項目は同スクリプトの`TemplateConfig`を見る。


## コマンド

リポジトリルートで実行する。

| コマンド | 処理 |
| --- | --- |
| `pnpm screenshot:templates` | まだ画像が無いページだけ撮影する（公開用のみ） |
| `pnpm screenshot:templates:compare` | 比較用の画像と見比べる。比較用が無ければ作る |
| `pnpm screenshot:templates:update` | 直前の`compare`で差分が出た画像だけ、比較用と公開用を撮り直す |
| `pnpm screenshot:templates:force` | 全テンプレートを撮り直し、比較用と公開用の両方を上書きする |

どれもテンプレートをビルドしてから撮る。オプションは次の形で渡す。

```bash
pnpm --filter lism-site screenshot:templates -- --compare --target=lp-astro
```

- `--target=`: 対象を絞る。`package.json`の`name`（`lp-astro`）か、`templates/`からのパス（`lp/astro`）で指定する。`lism-cli create`で選ぶ名前（`lp-astro-corporate`など）は使えない。
- `--port=`: 設定ファイルのポートを別のプロセスが使っているときに変える。
- `--no-build`: 既存の`dist/`を使う。ブログでは使わない。`dist/`に英語版が残っていると、日本語版として撮影される。


## 画像の置き場所

各テンプレートの`screenshots/`に保存する。英語版は`en/`に入る。

- `screenshots/*.png`: 公開用。コミットする。
- `screenshots/_baseline/`: 比較用。コミットする。CDNのランダム画像をグレーに差し替えて撮るので、公開用とは見た目が違う。
- `screenshots/_diff/`: `compare`で出た差分。コミットしない。


## 運用フロー

1. テンプレートを変更した: `compare`で意図しない崩れがないか確かめる。
2. 差分が意図どおり: `update`で撮り直してコミットする。
3. テンプレートを追加した: [CLIガイド](./cli-guide.md#テンプレ運用)に従って`templates/manifest.ts`へ登録し、`screenshots.config.json`を作る。`shots`の名前には`top`、LPは各variant名が必要で、画像が無いとサイトのビルドが失敗する。`pnpm screenshot:templates`で撮ってコミットする。
4. 英語版を追加した: 下の「英語版」のとおり設定に足し、`pnpm screenshot:templates`で撮ってコミットする。サイトの英語ページとLPの英語一覧は、英語の画像があれば自動でそちらを使う。

LPの一覧ページ（`top`・`en/top`）には各variantのサムネイルが並ぶ。variantの画像を撮り直したときは、もう一度`compare`→`update`を実行して一覧ページも撮り直す。


## 英語版

テンプレートの方式で書き方が違う（方式の違いは[CLIガイド](./cli-guide.md#英語版)）。

- **LP**: `shots`に`{ "name": "en/corporate", "path": "/en/corporate/" }`のように足す。
- **ブログ**: `langShots.en`に`shots`と同じ形で書く。`name`に`en/`は付けない。撮影時に英語の差分ファイルを一時的に重ねてビルドし直すので時間がかかり、`--no-build`を付けてもこのビルドは省かれない。


## 困ったとき

- 撮影後にサーバーが残っていたら、そのテンプレートのディレクトリで`pnpm exec astro preview stop`を実行する。
- 入場アニメーションの途中が写るときは、設定の`reducedMotion`を使う。テンプレート側に`prefers-reduced-motion`用のスタイルが要る。
- Next.jsのテンプレートは`portViaEnv`を`true`にしないと起動に失敗する。
