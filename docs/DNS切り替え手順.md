# chinichi-edu.jp を新サイトへ切り替える手順

方針（2026-12-29）：ドメインは制作会社の XServer アカウントに置いたまま、DNS レコードだけを変更してもらう。
ドメイン譲渡（知日株式会社の XServer アカウントへ）は切り替え後に進める。有効期限は 2027-03-31。
@chinichi-edu.jp のメールは使っていないため、MX の追加は不要。

## 制作会社に依頼する DNS 変更

| ホスト名 | 種別 | 変更前 | 変更後 |
|---|---|---|---|
| chinichi-edu.jp | A | 162.43.116.20 | 185.199.108.153 / 185.199.109.153 / 185.199.110.153 / 185.199.111.153（4件） |
| www.chinichi-edu.jp | A → CNAME | 162.43.116.20 | thqiu12.github.io |

- TXT（SPF、Google の所有権確認 2件）とネームサーバーは変更しない。
- 旧サーバーは止めない（問題があれば A レコードを 162.43.116.20 に戻す）。

## こちらの作業（制作会社と日時を合わせる）

独自ドメインを先に設定すると、確認用URLが chinichi-edu.jp（まだ旧サイト）へ転送される。DNS 変更の直前に行う。

1. Pages に独自ドメインを設定：`gh api -X PUT repos/thqiu12/chinichi_homepage/pages -f cname=chinichi-edu.jp`
2. 変数を設定：`gh variable set CUSTOM_DOMAIN -b chinichi-edu.jp -R thqiu12/chinichi_homepage`
3. 再デプロイ：`gh workflow run pages.yml -R thqiu12/chinichi_homepage`
4. 制作会社が DNS を変更（TTL 3600 秒。反映まで1時間ほど、環境により数時間）
5. 証明書の発行後に HTTPS を強制：`gh api -X PUT repos/thqiu12/chinichi_homepage/pages -F https_enforced=true`
   発行までの間は https で警告が出ることがある。発行されないときは独自ドメインを一度外して入れ直す。
6. 全ページ、旧URLの転送、フォーム、Lighthouse を確認し、Search Console で `https://chinichi-edu.jp/sitemap.xml` を送信

※ GitHub Actions で公開しているため、リポジトリに CNAME ファイルを置いても効かない（設定は手順1）。
