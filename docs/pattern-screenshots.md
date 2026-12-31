基準日: 2026-12-31・コミット2324986a9

# パターンの撮影手順

ドキュメントサイト（`apps/site`）のパターン一覧に使うサムネイルを撮影し、見た目の差分を確かめる手順。layout-demosの撮影は末尾にある。テンプレートの撮影は[template-screenshots.md](./template-screenshots.md)で、ビルドの要否やポートが違う。

撮影処理は`apps/site/scripts/`の`generate-screenshots.ts`・`compare-screenshots.ts`・`update-screenshots.ts`。画面サイズなどは各スクリプトの`CONFIG`、撮る範囲の決め方は`capture-pattern-screenshot.ts`を見る。


## コマンド

リポジトリルートか`apps/site`で実行する。撮影用のサーバーはポート4002に固定で、変えるオプションは無い。先に4002番を空けておく。

| コマンド | 処理 |
| --- | --- |
| `pnpm screenshot:patterns:new` | ビルドし、まだ画像が無いパターンだけ撮影する（公開用のみ） |
| `pnpm screenshot:patterns:compare` | ビルドし、比較用の画像と見比べる。比較用が無ければ作る |
| `pnpm screenshot:patterns:update` | 直前の`compare`で差分が出たパターンだけ、比較用と公開用を撮り直す。**ビルドはしない** |
| `pnpm screenshot:patterns:force` | ビルドし、全パターンの比較用と公開用を撮り直す |

- `compare`の後にコードを直したら、`update`の前に`compare`をやり直す。`update`は残っている`dist/`をそのまま撮る。
- `new`・`compare`・`force`は、末尾にカテゴリやパターンを並べて対象を絞れる（`pnpm screenshot:patterns:compare feature cta/cta01`）。言語は`--lang=ja`・`--lang=en`で絞る。
- `apps/site/src/config/patterns.ts`で`draft: true`にしたパターンと、`languages`から外した言語は撮影しない。


## 画像の置き場所

どれも日本語版はそのまま、英語版は`en/`に入る。

- `apps/site/public/screenshots/patterns/`: 公開用（WebP）。コミットする。
- `apps/site/_screenshots/baseline/`: 比較用（PNG）。コミットする。CDNのランダム画像を1×1pxのグレー画像に差し替えて撮るので、画像の比率で高さが決まるパターンでは公開用と高さが違うことがある。
- `apps/site/_screenshots/diff/`: `compare`で出た差分。コミットしない。


## 運用フロー

1. CSSやパターンを変更した: `compare`で意図しない崩れがないか確かめる。
2. 差分が意図どおり: `update`で撮り直してコミットする。
3. パターンを追加した: `new`で公開用を撮り、`compare`で比較用を作ってコミットする。
4. 全部撮り直す: `force`してコミットする。比較用も上書きするので、変更前との差分を見たいなら先に`compare`する。


## layout-demosのサムネイル

`/docs/layout-demos/`の一覧に使う。処理は`apps/site/scripts/layout-demo-screenshots.ts`。

| コマンド | 処理 |
| --- | --- |
| `pnpm --filter lism-site screenshot:layout-demos` | ビルドし、まだ画像が無いものだけ撮影する |
| `pnpm --filter lism-site screenshot:layout-demos:force` | ビルドし、全部撮り直す |

- `apps/site/public/screenshots/layout-demos/`に保存してコミットする。日英で同じ画像を使う。
- 比較の仕組みは無い。見た目を変えたら`force`で撮り直す。
- ポートは4001に固定。
