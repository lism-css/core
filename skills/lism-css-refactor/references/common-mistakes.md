# リファクタで壊しやすいポイント（Pass10のチェック項目）

修正案を作った後、**ユーザーへ提示する前**に確認する項目です（[`checklist.md`](./checklist.md)のPass10）。自分の修正案を他人のPRだと思って読み直し、リファクタによって元の見た目や動きを壊していないかを確認します。

ここで見るのは、**元は正しく動いていたものを、自分の変更で壊していないか**です。token typo・px直書き・`is--`誤用など、新規実装時にも起きる一般的なミスは、`lism-css-guide`の[`antipatterns.md`](../../lism-css-guide/antipatterns.md)と[`antipatterns-layout.md`](../../lism-css-guide/antipatterns-layout.md)を参照します。

各項目をOK/NGで判定します。

## 最初に必ず見ること

次の3つは、複数のPassで起きやすいため必ず確認します。

- **属性の渡し忘れ**: コンポーネント抽出やPrimitive置換で、元の要素が受け取っていた`className`/`style`/`data-*`/ARIA/event handlerを、置換後も同じように渡しているか。
- **外部依存の変更**: 公開class名・CMS・外部JS・E2Eセレクタに依存するclass名やDOM構造を、勝手に変えていないか。外部依存に触れる変更は⏸としてユーザー確認に回す。
- **関連箇所の更新漏れ**: `is--`→`data-*`、class renameなどで、CSSだけ直してJS・テスト・HTML生成側を漏らしていないか。

## 個別の確認項目

| 確認項目 | 由来Pass |
| --- | --- |
| レスポンシブ配列を単一値に潰していないか（`p={[20,30]}`→`-p:20`など） | Pass4 / Pass8 |
| CSSを空にしたついでに`c--`の本体クラス名まで消していないか | Pass4 / Pass10 |
| `is--active`→`data-*`に変えた時、CSS/JS/testセレクタも直したか | Pass6 |
| pxを勝手にtokenへ丸めていないか（要確認を飛ばしていないか） | Pass5 |
| 抽出コンポーネントで、propsのレスポンシブ対応が抜けていないか | Pass3 |
| Primitive化・既定値削除でgap/align/幅/見た目が変わっていないか | Pass2 / Pass9 |
| 既定値削除で、project overrideや意図的な上書きまで消していないか | Pass9 |

## 使い方

1. 各項目を修正案のdiffに当てる。
2. NGがあれば、ユーザーへ提示する前に修正案を直す。
3. 丸め・挙動変更などユーザー判断が必要なものは、⏸として提示時に確認する。
4. 結果を評価報告にまとめる（書式は[`output-format.md`](./output-format.md)の「4. 評価報告」）。
