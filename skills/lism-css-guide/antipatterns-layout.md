# アンチパターン辞書（構造・レイアウト・レスポンシブ編）

[antipatterns.md](./antipatterns.md)の分冊。値・スタイル宣言系のNG→OKはそちらを参照。

## TOC

- [レイアウト選択ミス](#レイアウト選択ミス)
- [ベーススタイルを CSS 側で持つ部品を `c--` のままにする](#ベーススタイルを-css-側で持つ部品を-c---のままにする)
- [Astro/React Primitive を使わず素の HTML で組む](#astroreact-primitive-を使わず素の-html-で組む)
- [ボタン装飾を reset から自作する](#ボタン装飾を-reset-から自作する)
- [`Frame` 未使用のメディア枠手組み](#frame-未使用のメディア枠手組み)
- [全面リンクの手組み（`BoxLink` 未使用）](#全面リンクの手組みboxlink-未使用)
- [primitive 既定値の重複指定](#primitive-既定値の重複指定)
- [サイト最外殻を `Wrapper` に使う](#サイト最外殻を-wrapper-に使う)
- [row 方向の `Flex` / `Cluster` 直下に `Wrapper` を置く](#row-方向の-flex--cluster-直下に-wrapper-を置く)
- [セクション外殻を `Flex` + `min-h` で組む](#セクション外殻を-flex--min-h-で組む)
- [標準 HTML 属性を `exProps` に入れる](#標準-html-属性を-exprops-に入れる)
- [レスポンシブ抜け](#レスポンシブ抜け)
- [レスポンシブ配列の冗長指定](#レスポンシブ配列の冗長指定)
- [`is--` の誤用（状態・バリエーション）](#is---の誤用状態バリエーション)
- [クラス名の命名ミス](#クラス名の命名ミス)
- [CSS の無い Element クラスを付ける](#css-の無い-element-クラスを付ける)

---

## レイアウト選択ミス

詳細な選択基準は [primitive-class.md](./primitive-class.md#カラムレイアウト-primitive-の使い分けガイド) の使い分けガイドを参照。

### Grid 直書き vs Columns

| NG | OK | 理由 |
| --- | --- | --- |
| `<Grid gtc="repeat(3, 1fr)">` | `<Columns cols={3}>` | 等幅 N 列は Columns で宣言的に書く |
| `<Grid gtc={['1fr', '1fr 1fr', '1fr 1fr 1fr']}>` | `<Columns cols={[1, 2, 3]}>` | BP 切替も Columns のほうが簡潔 |

### コンテンツ幅のハードコード

| NG | OK | 理由 |
| --- | --- | --- |
| `style={{ maxWidth: '1200px' }}` | `<Box max-sz="l">` | ヘッダーやセクションなど、コンテンツサイズにはトークン値（`xs` / `s` / `m` / `l` / `xl` / `bleed`）をできるだけ活用する |

### サイドバー型レイアウト

| NG | OK | 理由 |
| --- | --- | --- |
| `<Grid gtc="1fr 240px">` で固定 | `<WithSide sideW="240px">` | コンテンツ幅で自動切替したいなら WithSide |
| `<Flex>` で 2 カラム強制横並び | `<WithSide>` | 縦並びへの切替が必要なら WithSide |

## ベーススタイルを CSS 側で持つ部品を `c--` のままにする

`c--` は「Lism 本体に含まれない、ユーザーが自由に定義するカスタムクラス（**Custom Class**）」を表すプレフィックスで、コンポーネント・サイトの領域（ヘッダーやサイドバーなど）・ページ固有要素など粒度を問わず使える（`c--siteHeader` のような骨格用途も可）。ただし、使い回すボタンやカード、データの件数だけ並ぶ一覧の行など、`b--` の2条件を満たす部品は `c--` のままにせず `b--`（`@layer lism-block`）へリネームして昇格する。

→ 分類表と配置レイヤー: [css-rules.md の独自クラスの選び方（2分類）](./css-rules.md#独自クラスの選び方2分類)

ページ固有の要素も`c--`で命名し、ページslug等を含むcamelCase（`c--frontHero` 等）にすると名前だけで由来がわかる。

## Astro/React Primitive を使わず素の HTML で組む

Astro/Reactで実装しているのに、`lism-css/astro`や`lism-css/react`のPrimitiveをimportせず、素の`<div>`とCSSだけで構造を作るのは避ける。

| NG | OK | 理由 |
| --- | --- | --- |
| `<div class="c--features">`+CSSで縦並び | `<Stack class="c--features" g="40">` | 縦並びは`Stack`に任せる |

カラムの選択ミスは[レイアウト選択ミス](#レイアウト選択ミス)、メディア枠は[`Frame` 未使用のメディア枠手組み](#frame-未使用のメディア枠手組み)を参照。

実装前チェックC1では、採用Primitiveと、その詳細ファイルで確認した内容を実装プランに書く。

## ボタン装飾を reset から自作する

`<button>`を整える時は、`@lism-css/ui`の`Button`で足りるかを先に確認し、素の`<button>`にはreset済みの`set--plain`を使う。`appearance`/`border`/`background`等のリセットを独自CSSで書き直さない。

| NG | OK | 理由 |
| --- | --- | --- |
| `.c--btn { appearance: none; border: none; background: none; ... }` | `<button class="set--plain c--btn ...">` | ブラウザデフォルトのリセットは`set--plain`が持つ |

## `Frame` 未使用のメディア枠手組み

画像・動画・iframeの枠は`Frame`が既定で`overflow:hidden`と直下メディアのfitを持つ。アスペクト比つきのメディア枠を`Lism`/`div`で手組みしない。

| NG | OK | 理由 |
| --- | --- | --- |
| `<Lism ov="hidden" ar="16/9"><img /></Lism>` | `<Frame ar="16/9"><img /></Frame>` | メディア枠は`Frame`で宣言する |
| `<div class="-ov:hidden -ar:16/9"><img class="-w:100% -h:100%" /></div>` | `<div class="l--frame -ar:16/9"><img /></div>` | 直下`img/video/iframe`のfitは`l--frame`既定 |

`object-fit:contain`や`object-position`など既定と違う意図がある場合だけ、差分として追加する。

## 全面リンクの手組み（`BoxLink` 未使用）

カード等のボックス全体をリンク化する時は`BoxLink`/`is--boxLink`に任せる。absolute配置の擬似要素やオーバーレイ`<a>`で全面リンクを手組みしない。

| NG | OK | 理由 |
| --- | --- | --- |
| `.c--card a::after { position: absolute; inset: 0; }` | `<BoxLink href="...">…</BoxLink>` | クリック領域・重なり順・タグ切替（`href`有無で`a`/`div`）は`is--boxLink`が担う |

内部に別のリンクやボタンを重ねる場合は`trait-class/is--boxLink.md`と公式ドキュメントを確認する。

## primitive 既定値の重複指定

Primitiveが既に持つCSSと同じ値を、Lism Props/Property Classで重ねない。既定の挙動は各`primitives/l--*.md`の「既定の挙動」を確認する。セマンティックコンポーネントのデフォルト要素と同じ`as`も足さない。

| NG | OK | 理由 |
| --- | --- | --- |
| `<Cluster fxw="wrap" ai="center" g="15">` | `<Cluster g="15">` | `Cluster`は`flex-wrap:wrap`/`align-items:center`を既定で持つ。gapは既定ではないので残す |
| `<Frame ov="hidden" ar="16/9">` | `<Frame ar="16/9">` | `Frame`は`overflow:hidden`を既定で持つ |
| `<Frame><img className="-w:100% -h:100%" style={{ objectFit: 'cover' }} /></Frame>` | `<Frame><img /></Frame>` | 直下メディアの`width/height/object-fit:cover`は既定 |
| `<Text as="p">` / `<Inline as="span">` / `<Group as="div">` | `<Text>` / `<Inline>` / `<Group>` | `Text`/`Inline`/`Group`の既定要素は`p`/`span`/`div`（一覧は[components-core.md](./components-core.md#セマンティックコンポーネント)） |

プロジェクトCSSでPrimitive既定を上書きしている場合や、既定と違う意図的上書きの場合は例外として残す。

## サイト最外殻を `Wrapper` に使う

`Wrapper`/`is--wrapper`は幅制限したい直下領域に使う。サイト全体の最外殻やbody直下の領域分けには使わない。最外殻は`c--siteWrapper`などの領域名クラスで扱い、幅制限が必要な内側だけ`Wrapper`にする。

| NG | OK | 理由 |
| --- | --- | --- |
| `<Wrapper className="c--site">...全体...</Wrapper>` | `<div className="c--site"><Wrapper>...本文幅...</Wrapper></div>` | 最外殻と幅制限の責務を分ける |
| `<main className="is--wrapper">`をページ全体に付与 | `<main className="c--siteMain"><Wrapper>...</Wrapper></main>` | サイトの領域は領域名クラス、幅制限は`Wrapper` |

`Wrapper`直下の子要素には幅に関する既定が当たるため、最外殻に置くと予期しない幅制御を生むことがある。

## row 方向の `Flex` / `Cluster` 直下に `Wrapper` を置く

`is--wrapper`は直下の子に幅を配るだけで、自身の幅を決める宣言を持たない。row方向のflexアイテムになるとコンテンツ幅まで縮み、内側の`jc="between"`等が広がる余地を失う。外殻は`Group`等のブロック要素にする。

| NG | OK | 理由 |
| --- | --- | --- |
| `<Flex as="header" ai="center"><Wrapper>...</Wrapper></Flex>` | `<Group as="header" py="20"><Wrapper>...</Wrapper></Group>` | flexアイテム化した`Wrapper`は幅が縮み、両端寄せ等が効かなくなる |

## セクション外殻を `Flex` + `min-h` で組む

ヘッダー等のセクション外殻を、デザイン実測の高さを再現するために`Flex`＋`ai="center"`＋`min-h`で組まない。高さは`py`とコンテンツが決める（→ [page-sections.md](./references/page-sections.md)）。

| NG | OK | 理由 |
| --- | --- | --- |
| `<Flex as="header" ai="center" min-h="77px">` | `<Group as="header" py="20">` | セクションの高さをデザインpxで固定しない |

## 標準 HTML 属性を `exProps` に入れる

`width`/`height`/`loading`/`decoding`/`alt`/`aria-*`/`data-*`などの標準属性は、`exProps`に包まずそのまま渡す。`exProps`は標準Propsで表現しにくい拡張用途に限定する。

| NG | OK | 理由 |
| --- | --- | --- |
| `<Media exProps={{ width: 960, height: 640, loading: 'lazy' }} />` | `<Media width={960} height={640} loading="lazy" />` | 標準HTML属性は直接渡す |
| `<Lism exProps={{ 'aria-label': '閉じる' }} />` | `<Lism aria-label="閉じる" />` | ARIA/data属性も直接渡す |

コンポーネント側の型が直接属性を受けない場合は、型定義や透過設計を先に確認する。

## レスポンシブ抜け

### `is--container` 祖先なしで BP 値を使用

レスポンシブ値（配列・オブジェクト・`-{prop}_{bp}` クラス）は、デフォルト設定（SCSS 側 `$is_container_query: 1`）では `@container` クエリで発火するため、祖先要素のいずれかに `is--container`（コンポーネントなら `isContainer` prop）が必須。

※ プロジェクトの SCSS 設定で `$is_container_query: 0` にして `@media` クエリ運用に切り替えている場合は、`is--container` 祖先は不要。

```jsx
// NG: container 祖先がないので sm/md 値が発火しない
<div>
  <Box p={[20, 30, 40]}>...</Box>
</div>

// OK: 祖先に isContainer
<Stack isContainer>
  <Box p={[20, 30, 40]}>...</Box>
</Stack>
```

### ブレイクポイントの誤用

Lism CSS の標準出力で有効な BP は `sm: 480px` / `md: 800px` / `lg: 1120px`。`xs` / `xl` は opt-in で既定では無効（有効化は [responsive.md](./responsive.md#ブレイクポイント) / customize.md）。

| NG | OK | 理由 |
| --- | --- | --- |
| `<Box p={{ xs: 10, sm: 20 }}>` | `<Box p={{ base: 10, sm: 20 }}>` | 最小サイズの値は `base` に置く。`xs` は既定で無効で、有効化しても「`xs` 以上」の意味なので `base` の代わりにならない |
| `cols={[1, 2, 3, 4, 5]}` | `cols={[1, 2, 3, 4]}` | 標準出力では `[base, sm, md, lg]` までが有効。`xl` は `lism.config.js` の `breakpoints` または SCSS 設定で有効化してから使う |

## レスポンシブ配列の冗長指定

配列Propsでは、前のBPと同じ値を繰り返さない。値を変えないBPは`null`でスキップし、全BPで同じ値なら単一値にする。

| NG | OK | 理由 |
| --- | --- | --- |
| `fxd={['column', 'column', 'row']}` | `fxd={['column', null, 'row']}` | `sm`で変化しない値はスキップできる |
| `p={['20', '20', '20']}` | `p="20"` | 全BP同値なら単一値でよい |
| `cols={[1, 1, 3]}` | `cols={[1, null, 3]}` | 重複BPを省略して意図を読みやすくする |

ただし、既存コードの型・生成仕様で`null`スキップが使えない箇所では、既存パターンを優先する。レスポンシブ差分を単一値化して消さないこと。

## `is--` の誤用（状態・バリエーション）

Lism CSS の `is--` プレフィックスは「**〜である**」という**役割・存在の宣言**を表す trait 用（`is--container` / `is--wrapper` / `is--layer` / `is--boxLink` / `is--coverLink` / `is--skipFlow` / `is--side` 等）。ユーザーが独自に `is--*` を追加することは可能だが、**その要素の役割（trait）を宣言するもの**であることが条件で、**状態管理やスタイルバリエーション目的に流用しない**（`is--active` / `is--current` / `is--solid` などは誤用）。

→ 詳細: [trait-class.md](./trait-class.md#is---trait役割宣言)

`is--` と紛れがちな 2 つの用途は、Lism では別の手段で表現する：

### 1. 状態管理 → `data-*` 属性を使う

オン/オフが切り替わる状態（active / current / disabled / open / selected 等）は、`is--*` クラスを増やさず HTML の `data-*` 属性で表現する。CSS は属性セレクタで書く。

| NG | OK |
| --- | --- |
| `<a class="c--catTab is--active">` + `.c--catTab.is--active { ... }` | `<a class="c--catTab" data-is-active>` + `.c--catTab[data-is-active] { ... }` |
| `<li class="c--pager_num is--current">` + `.c--pager_num.is--current { ... }` | `<li class="c--pager_num" aria-current="page">` + `.c--pager_num[aria-current] { ... }` |
| `<a class="c--pager_nav is--disabled">` + `.c--pager_nav.is--disabled { ... }` | `<a class="c--pager_nav" data-is-disabled>` + `.c--pager_nav[data-is-disabled] { ... }` |

理由：

- `is--*` は「役割宣言」用の trait であり、状態を表すクラスを `is--*` として増やすと意味体系（trait か state か）が混在して読みにくくなる
- `data-*` は HTML 標準の状態表現で、JS からの切替（`element.dataset.isActive = ''` / `delete element.dataset.isActive`）も自然
- ARIA 属性で意味が表せる場合（`aria-current` / `aria-disabled` / `aria-selected` 等）は ARIA を優先し、その属性自体を CSS セレクタにする

### 2. スタイルバリエーション → BEM Modifier（`c--{name}--{variant}` / `b--{name}--{variant}`）

「同じコンポーネントの見た目違い」は、Lism CSS 公式の BEM Modifier 記法で表現する（→ [css-rules.md の独自クラスの選び方](./css-rules.md#独自クラスの選び方2分類)）。

Modifier のプレフィックスは、その Block に付けたプレフィックスをそのまま維持する。`c--` の Block なら `c--{name}--{variant}`、`b--` の Block なら `b--{name}--{variant}` にし、`c--` と `b--` を混ぜない。

| NG | OK |
| --- | --- |
| `<section class="c--hero is--dark">` + `.c--hero.is--dark { ... }` | `<section class="c--hero c--hero--dark">` + `.c--hero.c--hero--dark { ... }` |
| `<div class="c--pricing is--featured">` | `<div class="c--pricing c--pricing--featured">` |
| `<button class="b--btn is--outline">` / `<button class="b--btn c--btn--outline">`（Block と違うプレフィックス） | `<button class="b--btn b--btn--outline">` + `@layer lism-block` に `.b--btn.b--btn--outline { ... }` |

なお、Modifier であってもまずは [Property Class で表現できないか](./antipatterns.md#property-class-で書けるのに-css-で書く) を検討すること。「色だけ違う」程度ならマークアップ側で `-bgc:* -c:*` を差し替えるだけで済むことも多い。

## クラス名の命名ミス

Lism CSS では、プレフィックス（`c--` / `is--` / `has--` / `u--` / `set--` 等）に続く名称は **camelCase** で書くのが規約。kebab-case で書くと、BEM の Modifier 区切り（`--`）と視覚的に紛れて読みにくくなる。

→ 詳細: [naming.md](./naming.md#クラスの命名規則)

| NG | OK | 理由 |
| --- | --- | --- |
| `c--my-card` | `c--myCard` | プレフィックス後の名称は camelCase |
| `c--my-card--primary` | `c--myCard--primary` | Modifier 区切り `--` と単語区切り `-` が混在して読みにくい |
| `c--pricing_my-elem` | `c--pricing_myElem` | Element 名（`_` 後）も camelCase |
| `is--side-bar` / `has--gutter-x` | `is--sideBar` / `has--gutterX` | `is--` / `has--` / `u--` 等にも同じ規則が適用される |
| `c--hero__inner` / `c--featureCard__title` | `c--hero_inner` / `c--featureCard_title` | Element 区切りは `_` ひとつ。BEM 風の `__` は使わない |

```jsx
// NG: kebab-case
<Stack className="c--feature-card" />
<div className="c--user-profile c--user-profile--compact" />

// OK: camelCase
<Stack className="c--featureCard" />
<div className="c--userProfile c--userProfile--compact" />
```

Modifierだけは`--`ふたつを使う: `c--featureCard--featured`。

## CSS の無い Element クラスを付ける

Element（`c--{name}_{element}`）を付けるのは、子孫セレクタ・擬似要素・状態切替など CSS でその子要素を参照する時だけ。何のパーツかを示す名前付けのためだけに残すのは本体クラス `c--{name}` で、子要素ごとに CSS の無い Element クラスを配らない。

→ 詳細: [css-rules.md](./css-rules.md#custom-classc--)

| NG | OK |
| --- | --- |
| `<Stack className="c--card"><Heading className="c--card_title" fz="l">…</Heading><Text className="c--card_text">…</Text></Stack>`（Element を参照する CSS なし） | `<Stack className="c--card"><Heading fz="l">…</Heading><Text>…</Text></Stack>` |
| `.c--card_title { font-size: var(--fz--l) }` + `<Heading className="c--card_title">` | `<Heading fz="l">`（宣言を Props へ移し、空になった Element も外す） |

`.c--card_text::before { … }` のように CSS で参照している Element は残す。

