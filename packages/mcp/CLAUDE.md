# CLAUDE.md

`@lism-css/mcp`は、AIコーディングツールにLism CSSの資料を返すMCPサーバー。利用者向けの設定方法とツール一覧は[README.ja.md](./README.ja.md)にある。


## 見る場所

- `src/index.ts`: 起動とツールの登録
- `src/tools/`: ツールごとの実装。`get_guide`で返す資料は`get-guide.ts`の`GUIDE_TOPICS`
- `src/lib/load-markdown.ts`: 資料の読み込み
- `src/lib/search.ts`: `search_docs`の検索
- `src/data/docs-index.json`: `search_docs`の索引


## 返す資料の正本

- 索引以外の資料の正本は`skills/lism-css-guide/`。リポジトリ内では直接読み、npmにはビルド時に`dist/data/guides/`へコピーしたものが入る。資料を直しただけでは利用者に届かず、ビルドとpublishが要る。
- `docs-index.json`は手で直さず、`/mcp-update`（内容も照合）か`/mcp-update-urls`（ファイルの移動・増減だけ）で更新する。同じ`sourcePath`の項目が複数あるのは、長いページを節ごとに検索できるようにするためで、重複ではない。


## 変えるときの注意

- **スキルの見出しを変えるとき**: `get_overview`は`SKILL.md`・`css-rules.md`・`responsive.md`の節を見出しの文字で抜き出し、見つからない節は黙って省く。`src/tools/get-overview.ts`も合わせる。`SKILL.md`冒頭の説明文も決まった文字列を探して書き換えているので、文言を変えたら同じファイルを確認する。
- **`primitives/`・`trait-class/`の1行目を変えるとき**: `get_component`は`` # l--flex / `<Flex>` ``の形から名前を読む。形を崩すと引けなくなる。
- **`components-core.md`・`components-ui.md`を変えるとき**: 同じく`get_component`が、コンポーネント名の見出しと、`components-core.md`の表の`` `<Name>` ``を手がかりに節を取り出す。
- **`property-class.md`・`property-class/all-props.md`の表を変えるとき**: Propの検索とCSSの変換は、この表を解析して使う。見出し行の「Prop」「CSS プロパティ」という文字で表を見つけるので、見出し行や列の順番を変えたら`src/lib/markdown-utils.ts`の`parsePropRows`も合わせる。
- **スキルのファイルを足す・改名するとき**: `get_guide`で返すものは`GUIDE_TOPICS`に書く。`property-class/`の分冊も自動では入らない。`get-overview.ts`の`TOOL_ROUTING`にもファイル名とツールの対応がある。
- **公開しない資料**: `references/authoring.md`と`references/verification.md`はスキル用の作業手順なので、ツールから返さない。`get_overview`にも、実装フローや判定記号などスキル専用の手順を入れない。
- **URLの作り方を変えるとき**: `src/lib/search.ts`の`sourcePathToUrlSlug`は、`apps/site/src/lib/contentSlug.ts`の`toContentSlug`と同じ処理の写し。両方をそろえる。

変更後は`nr -C packages/mcp test`を実行する。
