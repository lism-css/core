# 例: div手組み → Primitive化

[`checklist.md`](../references/checklist.md) Pass2の実例です。`<div>`＋素のCSSで組まれた構造を、同じ挙動のままLism Primitiveへ置換します。`c--*`の本体クラスは何のパーツかを示す名前として残します。CSSで参照していないElement（`c--name_elem`）は外します（外部JS・テスト等が参照していれば⏸）。

import例（Reactの場合）:

```jsx
import { Columns, Stack, Frame, Layer, Center, Heading, Text, WithSide } from 'lism-css/react';
// Astroなら from 'lism-css/astro'
```

---

## 例1: カードグリッド（Grid直書き → Columns + Stack + Frame）

### Before

```jsx
<div
  className="c--features"
  style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 'var(--s20)' }}
>
  {items.map((item) => (
    <div
      key={item.id}
      className="c--features_card"
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s15)' }}
    >
      <div className="c--features_media" style={{ overflow: 'hidden', aspectRatio: '16 / 9' }}>
        <img src={item.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <h3 className="c--features_title">{item.title}</h3>
      <p className="c--features_text">{item.text}</p>
    </div>
  ))}
</div>
```

### After

```jsx
<Columns className="c--features" cols={3} g="20">
  {items.map((item) => (
    <Stack key={item.id} g="15">
      <Frame ar="16/9">
        <img src={item.img} alt="" />
      </Frame>
      <Heading level="3">{item.title}</Heading>
      <Text>{item.text}</Text>
    </Stack>
  ))}
</Columns>
```

### 変換の対応

| Before | After | 由来 |
| --- | --- | --- |
| `display:grid; grid-template-columns:repeat(3,minmax(0,1fr))` | `<Columns cols={3}>` | Pass2 |
| `display:flex; flex-direction:column; gap:var(--s15)` | `<Stack g="15">` | Pass2 |
| `overflow:hidden; aspect-ratio:16/9`の枠 | `<Frame ar="16/9">` | Pass2 |
| img の`width:100%; height:100%; object-fit:cover` | 削除（`Frame`直下メディアの既定） | Pass9 |
| `<h3>` / `<p>` | `<Heading level="3">` / `<Text>` | Pass2 |
| `gap:var(--s20)` | `g="20"` | Pass5 |
| `c--features_card`等のElement（参照するCSSなし） | 削除（本体`c--features`だけ残す） | Pass7 |

### 壊さないための注意

- **`Columns`の列幅は`minmax(0, 1fr)`**。元が`repeat(3, 1fr)`の場合は、折り返せない長い語や幅固定の要素があると列幅が変わりうるので⏸で確認する。
- **`cols={3}`は固定3列のまま**。元が`minmax(0, 1fr)`の固定3列なら見た目・挙動は同じ。`cols={[1,2,3]}`へのレスポンシブ化は挙動変更なので別提案として⏸（Pass8）。
- `Frame`のfit既定が当たるのは、直下の`img`・`video`・`iframe`だけ。`<picture>`や`<a>`で包まれた画像には当たらないので、元の`width`/`height`/`object-fit`を消さない。
- `level="3"`は文字列。`level={3}`にしない（[`antipatterns.md#prop-型ミス`](../../lism-css-guide/antipatterns.md#prop-型ミス)）。

---

## 例2: メディア＋テキストのオーバーレイ（absolute手組み → Frame + Layer）

### Before

```jsx
<div
  className="c--hero"
  style={{ position: 'relative', overflow: 'hidden', aspectRatio: '16 / 9', color: '#fff' }}
>
  <img src={hero} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
  <div className="c--hero_overlay" style={{ position: 'absolute', inset: 0, background: 'rgb(0 0 0 / 40%)' }} />
  <div
    className="c--hero_body"
    style={{ position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', placeItems: 'center', gap: 'var(--s15)' }}
  >
    <h2>{title}</h2>
    <p>{lead}</p>
  </div>
</div>
```

### After

```jsx
<Frame className="c--hero" ar="16/9" pos="relative" c="#fff">
  <img src={hero} alt="" />
  <Layer bgc="rgb(0 0 0 / 40%)" />
  <Layer>
    <Center min-h="100%" g="15">
      <Heading level="2">{title}</Heading>
      <Text>{lead}</Text>
    </Center>
  </Layer>
</Frame>
```

### 変換の対応

- `position:relative; overflow:hidden; aspect-ratio` の枠 → `<Frame ar="16/9" pos="relative">`（`overflow:hidden`は`Frame`既定なので`ov`は足さない）。
- `position:absolute; inset:0` の重ね要素 → `<Layer>`（`is--layer`が`position:absolute; inset:0`を担う）。
- `place-content:center; place-items:center` の中央寄せ → `<Center>`。`Center`は両方を付けるので、元が`place-items`だけなら配置が変わる（⏸）。
- img の`width/height/object-fit` → 削除（`Frame`既定）。

### 壊さないための注意

- 重ね順（overlay → body）はDOM順で決まる。`Layer`の並びをBeforeと同じにする。
- `Layer`＋`Center`の慣用形は、単一divでabsolute＋grid＋中央寄せを兼ねていたBeforeよりDOMノードが1つ増える。ノード数を厳密に保つなら`<Center isLayer g="15">`（`l--center is--layer`）で1ノードに畳める。見た目・挙動は変わらなくても構造が変わる点に注意（差分を小さくする原則）。
- `rgb(0 0 0 / 40%)`のような任意色はtokenではない。Beforeの値をそのまま渡し、勝手に丸めない（Pass5）。

---

## 例3: サイドバー（固定Grid＋media query → WithSide）⏸

横並び／縦並びの切替を伴う2カラムは`WithSide`が候補だが、**切替の発火条件が変わる**ため⏸で確認する。

### Before

```css
.c--layout { display: grid; grid-template-columns: 1fr 16rem; gap: var(--s40); }
@media (max-width: 768px) {
  .c--layout { grid-template-columns: 1fr; }
}
```

```jsx
<div className="c--layout">
  <div className="c--layout_main">{main}</div>
  <aside className="c--layout_side">{side}</aside>
</div>
```

### After（提案・要ユーザー確認）

```jsx
<WithSide className="c--layout" sideW="16rem" g="40">
  <div>{main}</div>
  <aside className="is--side">{side}</aside>
</WithSide>
```

### なぜ⏸か

- Beforeは**ビューポート768px**で縦並びへ切り替わる（media query）。`WithSide`は**メインがmainWを維持できなくなった時**（コンテンツ幅基準）に切り替わる。**切り替わる条件が違う**ので、見た目が近くても挙動は変わる。
- 採用するなら、`mainW`をデザインの折返し幅に合わせて指定し、ビジュアルQAで確認する。画面幅768pxでの切り替えから、使える幅に応じた折り返しに変えてよいかをユーザーに確認してから適用する。
- サイド側の子に`is--side`（コンポーネントなら`isSide`）が必要（[`primitives/l--withSide.md`](../../lism-css-guide/primitives/l--withSide.md)）。

> ブレイクポイントでの明示切替を維持したい場合は`<Grid>`の`gtc`配列指定を使う（[`primitives/l--withSide.md`](../../lism-css-guide/primitives/l--withSide.md)の「`l--grid`との使い分け」）。
