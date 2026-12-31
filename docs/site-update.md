基準日: 2026-12-31・コミット2324986a9

# ドキュメントサイトの更新と公開

ドキュメントサイト（`apps/site`）を更新・翻訳・公開するときの手順と、使うコマンドの入口。サイトのコードの案内は[apps/site/README.md](../apps/site/README.md)、`/docs-update`などのコマンドの中身は`.claude/commands/`にある。


## package更新を反映する

`packages/lism-css` / `packages/lism-ui`の実装（Props・CSS・コンポーネント）が変わったら`/docs-update`を使う。記事をソースと照合して直し、英語版への同期とビルドの確認まで行うので、`/docs-translation`を別に実行する必要はない。

### CDN URLのバージョン番号

`packages/lism-css`のバージョンを上げても、MDXやREADMEのCDN URL（`cdn.jsdelivr.net/npm/lism-css@x.y.z/...`）は自動では変わらない。`nr sync:cdn-versions`が`packages/lism-css/package.json`の`version`を正として一括で書き換える。対象は`scripts/sync-cdn-versions.mjs`の`targets`。


## 翻訳する

`apps/site/src/content/`の`ja/`を正として`en/`へ同期するには`/docs-translation`を使う。


## AI向けの`.md`と`llms.txt`

個別に更新するコマンドは無い。`nr build:site`のたびに`docs-md` integrationが作り直す。

記事ページの`.md`が欠けていないかは、ビルドログの`skipped`の警告で確かめる。想定内なのは、`/ui/`・`/en/ui/`の一覧ページ（別の処理で`.md`を作る）と、未翻訳で日本語を表示している英語ページだけ。ほかのページが出たら原因を調べる。


## sitemapのlastmod

`apps/site/lastmod-map.json`（コミット対象）を`apps/site/src/lib/sitemap-lastmod.ts`が読む。CI環境はgit履歴が浅く正確な日時を取れないため、全履歴のあるローカルのリポジトリルートから`pnpm --filter lism-site generate:lastmod`を実行してコミットする。[公開手順](#公開する)でmainへのマージ前にこれを行うので、通常は任せる。手でmainへマージする場合は再生成を忘れない。


## 公開する

通常は公開する変更を`dev`へコミットし、`dev`をチェックアウトした状態で、リポジトリルートから`nr deploy`を実行する。未コミット・ステージ済みの変更は残さない。lastmodはコミット履歴から生成され、スクリプト内のコミットにはステージ済みの変更も含まれるため。

確認に`yes`と答えると、lastmodの更新・必要なコミット→`dev`を`main`へマージ→`main`をpush→`dev`へ戻ってpushする。コマンドの完了後、下記の除外条件に該当しなければ、GitHub Actionsの`Deploy site`が成功したことを確認する。

- 本番のビルドと配信は[deploy.yml](../.github/workflows/deploy.yml)が担当する。`main`へのpushで`build:site`→`apps/site`からWranglerでCloudflare Workersへデプロイする。手動で`main`へpushした場合も同じ経路になる。
- 変更がワークフローの`paths-ignore`に列挙されたパスだけなら実行されない。除外対象の正本は同ファイル。`docs/`や`skills/`だけの変更は除外される。`apps/site/`は、公開記事だけでなく`README.md`などの内部文書の変更でも実行される。
- 認証にはGitHub secretsの`CLOUDFLARE_API_TOKEN`と`CLOUDFLARE_ACCOUNT_ID`を使う。値は文書やリポジトリへ保存しない。
- 配信設定は[wrangler.jsonc](../apps/site/wrangler.jsonc)を参照する。Workers BuildsのGit連携は解除済みで、Cloudflare側ではビルドしない。移行理由は[設計判断の記録](./decisions.md#site-deploy)にある。secretsの設定状況はコードだけでは確認できないため、環境を引き継ぐ際に確認する。
