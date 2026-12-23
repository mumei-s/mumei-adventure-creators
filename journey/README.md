# 魔法の入口の企画と名簿

## 企画の追加

`journey/events.js` の programs に1件追加すると、入口の「企画の広場」から開けます。id は再利用しません。日付は日本時間の YYYY-MM-DD で、開始日と終了日は開催中に含まれます。開始前には「予告」、終了の翌日からは「過去の企画」に移ります。archive を true にすると、日付にかかわらず過去の展示として扱います。

```js
{
  id: 'example-2027',
  section: '季節の催し',
  title: '企画名',
  image: 'journey/calendar.webp',
  description: 'ここに参加方法や企画の説明を記入します。',
  from: '2027-01-01',
  until: '2027-01-07',
  href: '#about',
  label: '参加方法を見る'
}
```

画像とリンクはサイトの入口からの相対パスです。別パネルを開く場合は world.js にあるパネル名に # を付けます。追加のリンクは extra に表示名とURLの順で2要素の配列を指定します。開催前のリンクは表示されません。募集終了後も残す紹介ページにリンクしてください。

## 掲載を分ける

- 通常の住人は tower/published/list.json から読みます。部屋の番号は slot と perFloor から算出します。
- 通常の作品は宮殿の通年作品、ハロウィン作品は季節展示です。企画紹介や入居者の本棚は応募作品数に含めません。
- 新しい企画にも専用の参加者・作品一覧を用意します。別企画や部屋の登録者を自動で追加しません。
- 天文台の手順とアルバムは端末内の記録で、公式の参加記録にはなりません。

## 確認

`node --test tests/observatory.test.mjs` で日付の境界と星図を確認します。ブラウザ操作は tower/tests/observatory-browser-flow.cjs で確認できます。

## 窓辺の温室と本棚

- 「企画の本棚」は `#gazette` です。journey/gazette.js の articles に著者、短い見出し、note ID、記事キーを登録し、同じ記事キーの WebP 画像を journey/covers に置きます。これらのリンクは住人名簿の対象外です。
- `#koc` の抽選には mumei-s/koc2026-gallery の公開作品一覧から取り出した59作を使います。journey/koc-books.json は記事名、作者名、note記事URLの順で、応募や投票の記録は扱いません。収録作品を変更するときは一覧と tests/garden.test.mjs の対象数を一緒に確認します。
- 「今日の本棚」は日本時間の日付と公開中の名簿から順番に選びます。部屋には公開名簿のIDで案内します。
- `#garden` の種は初回、異なる1室、3室の訪問で解放されます。宝物は運河の花束、作家街の花火、館内の初点灯、天文台の星図に対応します。追加時は journey.js の awards と journey/conservatory.js の gifts をそろえます。アルバムから古い記録が消えても宝物は残ります。
- 花や宝物、しおり、読んだ作品の履歴は利用ブラウザに保存します。窓辺の招待URLは花の種類、成長段階、左右の飾りと任意の公開部屋IDを含みます。表示専用で入居者の本人確認には使えません。
- `node --test tests/garden.test.mjs` と tower/tests/garden-browser-flow.cjs で開花、配置、招待、画像保存、本棚を確認できます。
