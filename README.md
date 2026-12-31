# Tweet Rewind

X（Twitter）のユーザー名を入れるだけで、一年の投稿を振り返れるWebサイトです。

**https://tweet.ebii.net/**

![Tweet Rewind](docs/cover.png)

## できること

- 投稿数、投稿した日数、もらったいいね、最多いいねの投稿、よく投稿した月・曜日・時間帯、よく使った単語、一番リプを送った相手、最長連続投稿日数を、ストーリー形式で表示
- まとめ画像の保存と共有
- 12言語に対応（日本語、英語、韓国語、中国語の簡体字・繁体字、スペイン語、フランス語、ドイツ語、ポルトガル語、イタリア語、インドネシア語、トルコ語）
- ログイン不要。取得した投稿は見ている人のブラウザ（IndexedDB）にだけ保存し、次からは取得し直さない

![画面の例](docs/screens.png)

<img src="docs/share.png" width="270" alt="共有画像の例">

画像の数値はサンプルです。

## 仕組み

```
ブラウザ ──▶ FxTwitter API
   └ 重複の除去、集計、描画、画像の生成
```

通常は端末から直接取得します。投稿一覧が HTTP 403・5xx、ユーザーID指定時の404、通信エラー、タイムアウトになった場合、Worker 経由で TwittrAPI に切り替えます。プロフィール照会や投稿URLの解決で403が返った場合も予備の取得先を試します。FxTwitter のカーソルをそのまま渡し、切り替え時にカーソル関連の HTTP 400・422 が返るか、同じカーソルが返った場合のみ先頭から再取得します。投稿 ID で重複を除きます。初回・切り替え後ともに予備の取得先が失敗した場合は、同じカーソルで FxTwitter に戻ります。同一ページでは予備の取得先を再度呼ばず、500 でも件数を減らして再試行します。

| 場所 | 内容 |
|---|---|
| `public/app.js` | 文言、取得、集計、画面、共有画像 |
| `public/bg.js` | 背景の残像アニメーション |
| `public/style.css` | 見た目 |
| `public/index.html` | トップページ（言語別ページの雛形） |
| `public/config.js` | 集計する年（生成されるファイル） |
| `scripts/build-pages.mjs` | 年の設定、言語別ページと `sitemap.xml` の生成 |

画面ごとの配色と動きは `app.js` の `looks` で変えられます。

## ローカルで動かす

Node.js が必要です。APIキーは要りません。

```sh
npm ci
npx wrangler@4 dev
```

`http://localhost:8787` を開きます。

## 集計する年を変える

環境変数 `REWIND_YEAR` に西暦を指定します。省略すると 2026 です。

```sh
REWIND_YEAR=2027 node scripts/build-pages.mjs
```

Workers Builds では、ビルド環境変数に `REWIND_YEAR` を追加して、デプロイし直すと反映されます。カード画像（`public/og.png` と `public/og-en.png`）には年が描かれているので、別に差し替えてください。

### 受付終了

Workers Builds のビルド環境変数に `REWIND_CLOSED=true` を設定して再デプロイすると、入力欄が終了案内と [@s__hrimp](https://x.com/s__hrimp) へのリンクに変わります。年は `REWIND_YEAR` とその翌年を表示します。日本語以外では英語の案内を表示します。

Worker の実行時変数でも `REWIND_CLOSED=true` を指定できます。どちらかが `true` または `1` の間は、旧 JSON API、SSE を含む `/api` 以下の全リクエストに HTTP 503 と `{"error":"rewind_closed"}` を返します。再開時は設定した変数を削除するか `false` または `0` に変更して再デプロイしてください。

## Cloudflare Workers に公開する

1. Workers & Pages から Worker を作成し、GitHub のリポジトリを接続します。名前は tweet-rewind、ルートはリポジトリ直下です。
2. ビルドコマンド欄は空、デプロイコマンドは `npx wrangler@4 deploy`。wrangler.jsonc の build で言語別ページを生成し、public を Static Assets として配信します。
3. 下記の Secret を追加し、workers.dev でトップ、/ja/、存在しないURLの404、/api/rewind の GET が405になることを確認します。
4. 動作確認後、旧 Pages から tweet.ebii.net を外し、Worker の Settings → Domains & Routes で同じカスタムドメインを追加します。移行中は一時的にアクセスできなくなる場合があります。

自分のサイトとして公開するときは、次の箇所を差し替えてください。

- **計測タグ**：`public/index.html` の Google タグ マネージャーのID（`GTM-KDWJ2ZPN`）。残すと元の運営者に計測データが送られます
- **URL**：`public/app.js` の `SITE` と共有画像内の `tweet.ebii.net`、`public/index.html`、`public/robots.txt`
- **規約と製作者名**：`public/app.js` の `docs` と `legal`
- **カード画像**：`public/og.png` と `public/og-en.png`

`index.html` か `app.js` の文言やURLを変えたら、言語別ページを作り直します。

```sh
node scripts/build-pages.mjs
```

## 集計について

- 対象は、`REWIND_YEAR` の年の投稿です（見ている端末の現地時間）。返信を含み、リポストは除きます
- 1回の振り返りで新たに集計する投稿は最大10,000件です。対象年外、重複、リポストを除きます。取得先の制約で10,000件に届かない場合もあります
- 取得中の日付には、対象年内で古い側の5件の中央値を使います。固定投稿などが混ざっても集計対象からは外しません。
- 年初に到達する前に TwittrAPI で空のページが返り、次のカーソルもない場合、FxTwitter でも続きが見つからなければ同じ位置を最大2回追加確認します。追加のAPI利用料が発生する場合があります。
- 前の年の投稿まで届かなかったときは、投稿数に「以上」を付けます。その年以降に登録したアカウントには付けません
- 「続きから取得」または同じブラウザで同じユーザーを再度開くと、保存されたカーソルから再開します。ページ途中の上限到達時は同じページを再読込し重複を除きます。端末内の保存データと有効なカーソルが必要です。「最新の投稿を取り直す」は先頭からです。年内に取得が完了した分は年明けに一度取り直します
- 非公開アカウントは利用できません
- ユーザー名の代わりに投稿のURLも入力できます。取得先が名前を引けないときでも、投稿から得たユーザーIDで取得できます
- FxTwitter は、不安定なときに実在するユーザーにも 404 を返すことがあります。1回の 404 では判断せず、待たずに最大約2分間、自動で取り直します
- FxTwitter の仕様変更や障害で、取得できなくなることがあります

## 謝辞とライセンス

投稿の取得に [FxTwitter / FxEmbed](https://github.com/FxEmbed/FxEmbed) を利用しています。フォントとアイコンのライセンスは [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) にあります。

X Corp. とは無関係の非公式サイトです。

製作：[エイビー](https://ebii.net/)

## 取得順とタイムアウト

Cloudflare Workers Builds のビルド環境変数に設定し、再ビルドします。省略時は FxTwitter から開始します。

| 変数 | 既定値 | 内容 |
|---|---|---|
| TWITTRAPI_FIRST | false | true または 1 で投稿一覧の最初のリクエストを TwittrAPI にします。投稿 URL からの投稿者確認も同じ順です。 |
| FXTWITTER_TIMEOUT_MS | 8000 | 投稿一覧、ユーザー確認、投稿 URL 照会の各リクエストで本文を読み終えるまでの上限（1〜120000 ミリ秒） |
| FXTWITTER_PROBE_INTERVAL_MS | 5000 | TwittrAPI 使用中の FxTwitter 疎通確認間隔。0 で無効、1000〜3600000 ミリ秒で指定。 |

TwittrAPI から開始する場合、初回の送信と並行してブラウザから FxTwitter の投稿一覧を20件指定で確認します。確認が遅くても TwittrAPI は次のページに進みます。HTTP 200 で code が 200、results が配列で投稿または次のカーソルがあれば、進行中の TwittrAPI のページを処理した後、最新カーソルで FxTwitter に移行します。確認用の投稿とカーソルは集計・保存しません。404、5xx、タイムアウト時は定期確認を続け、429 では Retry-After を尊重します。取得終了時は確認を停止します。

TwittrAPI が失敗したら同じ位置から FxTwitter で続けます。取得済みのキャッシュ、返信相手の画像取得順は変わりません。ビルド設定は公開されるため、API キーは従来どおり Worker の Secret にのみ保存します。

## 予備の取得先

Worker の本番環境の Variables and Secrets に TWITTRAPI_KEYS を Secret として追加し、再デプロイします。値は利用可能なキーをカンマ区切りで指定します。public や Git には保存しません。ローカルでは .dev.vars を使用します。
[直契約の試用枠](https://www.twittrapi.com/docs/getting-started) は登録から7日間、0.50 USD、毎秒3回です。標準単価なら最大5,000回です。期限は提供元の判定に従います。[初回入金後の Standard](https://www.twittrapi.com/docs/helpful-infos/rate-limits) は毎秒30回です。

Worker の実行時環境変数（Variables and Secrets）を設定してデプロイします。次の値は全キーに共通で、制限はキー単位です。

| 変数 | 既定値 | 内容 |
|---|---|---|
| TWITTRAPI_RPS | 3 | 1〜30の整数。範囲外は3。全キーが Standard の場合は30に設定できます。試用キーが混ざる場合は3以下にします。 |

Worker は事前に残高を照会せず、累計利用額で停止しません。TwittrAPI が残高不足を返すまで、入金済みの残高をすべて使う可能性があります。SQLite Durable Objects（TRIAL_QUOTA）でキーごとの送信間隔と休止期限を共有します。

同じキーの送信開始間隔を 1000 / TWITTRAPI_RPS ミリ秒（切り上げ、既定334ms、30設定時34ms）以上に保ち、応答を待たずに次の通信を開始できます。401/402/403 は15分、429 は Retry-After（未指定なら2秒）休止し、次のキーを試します。全キー失敗時は取得済みの結果を保持します。
/api/rewind は IP ごとに毎分120回を目安に制限します。拠点ごとの概算で、残高の上限を保証するものではありません。


## 日本語の単語ランキング

npm ci の後に node scripts/build-pages.mjs を実行すると、Kuromoji.js 0.1.2 と辞書、ライセンスを public にコピーします。日本語画面で振り返りを開始すると、投稿取得と並行して Web Worker が同一サイトから辞書（約18 MB）を読み込みます。本文の解析は端末内で行い、読み込み失敗時は従来の分割処理を使います。

一般名詞・固有名詞・サ変名詞を中心に、連続する名詞と一部の接尾語を結合します。英単語とハッシュタグは個別に扱います。同じ語は1投稿につき1回とし、出現した投稿数の順に並べます。

### 投稿一覧と過去検索のストリーミング

ブラウザが `POST /api/rewind` に `Accept: text/event-stream` を指定すると、Worker は TwittrAPI の各ページを取得順に SSE で返します。1ページの要求件数は20件です。各イベントは JSON で、`done` は現在の接続の終了、`next` は次のページのカーソルを示します。最大12ページで区切り、続きがあれば再接続します。IP 制限はページごとに適用します。通常の JSON 応答と FxTwitter への直接取得も引き続き利用できます。

切断や一時エラー時は未受信ページのカーソルで3秒後、5秒後に再試行します。過去検索ではさらに10秒後にも再試行します。HTTP 429 では再試行を打ち切ります。
