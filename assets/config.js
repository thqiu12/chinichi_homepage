/* サイト共通設定
   法人問い合わせフォームの送信先（chinichi_OS の公開受付口）。
   POST /api/public/corporate-inquiry（JSON）。受け付けた内容は法人窓口へメールで届く（学生の問い合わせとは別に扱う）。
   空にすると送信せず、画面には「届いていない」と出す（成功とは表示しない）。
   成功と表示するのは、このURLへの POST が HTTP 2xx で、
   本文が空または JSON、かつ ok / success が false でないときだけ。
   2026-11-28 chinichi_OS 側の受付口が本番稼働したので設定した。 */
window.CHINICHI_LEAD_ENDPOINT = "https://chinichi-os.com/api/public/corporate-inquiry";

/* 学生向けお問い合わせフォーム（/contact/）の送信先。site=chinichi-edu として CRM の資源公海に入る。 */
window.CHINICHI_STUDENT_ENDPOINT = "https://chinichi-os.com/api/public/web-lead";

/* 使い捨ての受付票の発行口。空にすると受付票なしで送る（CRM 側では「待核实」扱いになり、担当へ自動で割り振られない）。 */
window.CHINICHI_TICKET_ENDPOINT = "https://chinichi-os.com/api/public/web-lead/ticket";
