#!/usr/bin/env python3
"""知日塾 日本サイト（chinichi-edu.jp）静的サイト生成。デザインは方案 G（中国語サイト www.chinichi.com と共通）。

入力
  src/ja/*.md|*.html   日本語ページ（1行目 <!--meta {...}-->。.md は tools/md.py で変換）
  src/zh/*.md|*.html   中国語ページ（/zh/ 以下）
  src/frag/*.json      旧法人サイトから取り込んだ本文ブロック（tools/import_corp.py）
  src/data/*.json      講師・ニュース・旧URL一覧（tools/import_edu.py）
  static/ assets/      そのまま _site/ にコピー
出力 _site/
環境変数
  SITE_PREFIX=/chinichi_homepage   github.io のプロジェクトURLで確認するとき（内部リンクに前置。noindex になる）
使い方：python3 build.py
"""
import html, json, os, re, shutil, sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "tools"))
import md  # noqa: E402
import site_posts  # noqa: E402

SRC, DIST = ROOT / "src", ROOT / "_site"
BASE = "https://chinichi-edu.jp"
PREFIX = os.environ.get("SITE_PREFIX", "").rstrip("/")
NOINDEX = bool(PREFIX) or os.environ.get("NOINDEX") == "1"  # 確認用（github.io のプロジェクトURL など）は検索に出さない
UPDATED = date.today().isoformat()
esc = lambda s: html.escape(str(s), quote=True)

TEL_JP, TEL_CN, TEL_CORP, TEL_SGG = "080-4340-9963", "400-0987-929", "03-6205-9570", "03-6233-9963"
NAV = {
    "ja": [("/about/", "知日について"), ("/courses/", "コース"), ("/results/", "合格実績"), ("/teachers/", "講師"),
           ("/access/", "アクセス"), ("/news/", "ニュース"), ("/corporate/", "法人の方へ")],
    "zh": [("/zh/", "首页"), ("https://www.chinichi.com/courses/", "课程"), ("https://www.chinichi.com/results/", "合格实绩"),
           ("/zh/access/", "日本校区"), ("https://www.chinichi.com/", "中国官网")],
}
L = {
    "ja": {"home": "ホーム", "cta": "無料相談 →", "cta_href": "/contact/", "lang": ("/zh/", "中文"), "skip": "本文へ移動",
           "menu": "メニューを開く", "updated": "更新"},
    "zh": {"home": "首页", "cta": "电话咨询 →", "cta_href": "tel:08043409963", "lang": ("/", "日本語"), "skip": "跳到正文",
           "menu": "打开菜单", "updated": "更新"},
}
PAGE_IMG = {"/courses/": "class-lecture", "/access/tokyo/": "group-hq", "/access/osaka/": "campus-osaka", "/access/kyoto/": "campus-kyoto",
            "/courses/sgu/": "class-lecture", "/access/": "takadanobaba", "/recruit/": "tokyo-env-5", "/contact/": "lounge-blue",
            "/zh/access/": "takadanobaba", "/about/": "group-hq", "/teachers/": "class-lecture"}
PAGE_COLOR = {"/courses/graduate/": "#C8643B", "/courses/art/": "#12A6CF", "/courses/acg/": "#12A6CF", "/courses/music/": "#15171C",
              "/courses/sports/": "#2FA4E7"}
SECTION_TAG = [("/courses/", "COURSE"), ("/results/", "RESULTS"), ("/teachers/", "TEACHERS"), ("/access/", "ACCESS"), ("/zh/access/", "CAMPUS"), ("/zh/news/", "NEWS"),
               ("/about/", "ABOUT"), ("/news/", "NEWS"), ("/recruit/", "RECRUIT"), ("/contact/", "CONTACT"), ("/corporate/", "FOR BUSINESS"),
               ("/privacy/", "PRIVACY")]
ORG = {"@context": "https://schema.org", "@type": "EducationalOrganization", "@id": BASE + "/#org", "name": "知日株式会社",
       "alternateName": ["知日塾", "知日教育グループ", "CHINICHI Inc.", "知日美術 CHIART", "知日音楽 CHIMUSIC", "元気体育"],
       "url": BASE + "/", "logo": BASE + "/assets/img/logo.png", "foundingDate": "2013", "telephone": "+81-3-6205-9570",
       "address": {"@type": "PostalAddress", "streetAddress": "高田馬場2-16-3 第二菊月ビル", "addressLocality": "新宿区", "addressRegion": "東京都", "addressCountry": "JP"},
       "sameAs": ["https://www.chinichi.com/"]}


# ───────── 共通の外枠 ─────────
def head(lang, title, desc, path, extra="", corp=False, biz=False, big=False, top=False):
    cta, cta_href = ("お問い合わせ →", "#contact") if biz else (L[lang]["cta"], L[lang]["cta_href"])
    full = title if "知日" in title else f"{title}｜知日塾"
    links = "".join(f'<a href="{u}"{" class=on aria-current=page" if u != "/zh/" and path.startswith(u) or u == path else ""}>{t}</a>' for u, t in NAV[lang])
    lu, lt = L[lang]["lang"]
    big = "".join(f'<a href="{u}">{t}</a>' for u, t in NAV[lang]) + f'<a href="{cta_href}">{cta}</a><a href="{lu}">{lt}</a>'
    fonts = ""  # 日本語は端末のフォント（ヒラギノ・游ゴシック・メイリオ・Noto Sans CJK）を使う。Web フォントはスマホで表示が遅くなるため使わない
    robots = '<meta name="robots" content="noindex">' if NOINDEX else ""
    alt = (f'<link rel="alternate" hreflang="ja" href="{BASE}/"><link rel="alternate" hreflang="zh-CN" href="{BASE}/zh/">' if path in ("/", "/zh/") else "")
    return f"""<!doctype html>
<html lang="{'ja' if lang == 'ja' else 'zh-CN'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(full)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{BASE}{path}">{alt}{robots}
<meta property="og:title" content="{esc(full)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="{BASE}{path}"><meta property="og:image" content="{BASE}/assets/img/og.jpg">
<link rel="icon" href="/assets/favicon-32.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
{fonts}<link rel="stylesheet" href="/static/site.css?v={UPDATED}">{'<link rel="stylesheet" href="/static/corp.css?v=' + UPDATED + '">' if corp else ''}{'<link rel="stylesheet" href="/static/biz.css?v=' + UPDATED + '">' if biz or big else ''}{'<link rel="stylesheet" href="/static/corp-top.css?v=' + UPDATED + '"><script>document.documentElement.classList.add("live")</script><script src="/static/corp-top.js?v=' + UPDATED + '" defer></script>' if top else ''}
<script src="/static/site.js?v={UPDATED}" defer></script>
{extra}
</head>
<body{' class="ctop"' if top else ''}>
<a class="skip" href="#main">{L[lang]['skip']}</a>
<header class="g"><a class="lg" href="{'/' if lang == 'ja' else '/zh/'}"><img src="{'/static/corp/logo-w.webp' if top else '/assets/img/logo.png'}" alt="知日塾 CHINICHI" width="88" height="34" loading="eager"></a><nav aria-label="メイン">{links}<a class="lang" href="{lu}" hreflang="{'zh' if lang == 'ja' else 'ja'}">{lt}</a><a class="c" href="{cta_href}">{cta}</a><button class="mbtn" type="button" aria-label="{L[lang]['menu']}" aria-expanded="false"><i></i><i></i></button></nav></header>
<div class="ov" aria-label="menu"><div>{big}</div><p><span>{'入塾相談' if lang == 'ja' else '在日咨询'} {TEL_JP}</span> <span>{'法人' if lang == 'ja' else '国内'} {TEL_CORP if lang == 'ja' else TEL_CN}</span></p></div>
"""


def foot(lang, biz=False):
    if lang == "zh":
        cta = (f'<section class="cta" id="cta"><div class="w"><h2>说出你的<br>目标学校。</h2><p>在日本的同学：{TEL_JP}（中文、日语都可以）· 国内：{TEL_CN} · 公众号 @知日塾日本留学</p>'
               f'<a class="b" href="tel:08043409963">电话咨询 →</a></div></section>')
        cols = [("课程（中文官网）", [("https://www.chinichi.com/courses/undergraduate/", "学部（本科）"), ("https://www.chinichi.com/courses/graduate/", "大学院（修士）"),
                                  ("https://www.chinichi.com/courses/art/", "知日美术"), ("https://www.chinichi.com/courses/music/", "知日音乐")]),
                ("在日本", [("/zh/access/", "日本校区"), ("/", "日本語サイト"), ("/corporate/", "法人の方へ（日语）")]),
                ("联系", [("tel:08043409963", f"日本 {TEL_JP}"), ("tel:4000987929", f"国内 {TEL_CN}"), ("/privacy/", "隐私政策（日语）")])]
    else:
        cta = (f'<section class="cta" id="cta"><div class="w"><h2>目標の大学を、<br>教えてください。</h2><p>志望校・専攻・いまの日本語力をうかがい、書面でプランをお出しします。'
               f'入塾相談 <a href="tel:08043409963">{TEL_JP}</a>（日本）／<a href="tel:4000987929">{TEL_CN}</a>（中国）</p><a class="b" href="/contact/">無料の進学相談 →</a></div></section>')
        cols = [("コース", [("/courses/undergraduate/", "学部進学"), ("/courses/graduate/", "大学院進学"), ("/courses/art/", "知日美術 CHIART"),
                          ("/courses/acg/", "ACGコース"), ("/courses/music/", "知日音楽 CHIMUSIC"), ("/courses/sports/", "元気体育"), ("/courses/eju/", "EJU・日本語"),
                          ("/ryugakusei/", "中国人留学生の方へ")]),
                ("知日塾", [("/about/", "知日について"), ("/results/", "合格実績"), ("/teachers/", "講師紹介"), ("/access/", "拠点・アクセス"),
                          ("/news/", "ニュース"), ("/recruit/", "採用情報"), ("/contact/", "お問い合わせ")]),
                ("法人の方へ", [("/corporate/", "法人トップ"), ("/corporate/university/", "大学提携・送り出し"), ("/corporate/recruit/", "人材紹介・採用支援"),
                             ("/privacy/", "プライバシーポリシー")])]
    c = "".join(f"<div><p class=\"fh\">{h}</p><ul>{''.join(f'<li><a href=\"{u}\">{t}</a></li>' for u, t in items)}</ul></div>" for h, items in cols)
    if biz:  # 法人向けページは最後が問い合わせフォームなので、学生向けの相談の帯は出さない
        cta = ""
    return f"""{cta}
<footer><div class="w">
<div><img src="/assets/img/logo.png" alt="知日塾" width="88" height="34">
<p>知日株式会社<br>〒169-0075 東京都新宿区高田馬場2-16-3 第二菊月ビル<br>TEL {TEL_CORP}（{'法人窓口' if lang == 'ja' else '公司'}）<br>{'入塾相談' if lang == 'ja' else '升学咨询'} {TEL_JP}</p></div>
{c}
<div class="copy"><span>© 2013–{date.today().year} 知日株式会社 CHINICHI Inc.</span><a href="https://www.chinichi.com/">{'中国語サイト' if lang == 'ja' else '中文官网'} www.chinichi.com</a></div>
</div></footer>
</body></html>
"""


def crumb(lang, items):
    home = "/" if lang == "ja" else "/zh/"
    parts = [f'<a href="{home}">{L[lang]["home"]}</a>'] + [f'<a href="{u}">{esc(t)}</a>' if u else esc(t) for u, t in items]
    return '<div class="crumb">' + " › ".join(parts) + "</div>"


def ld(*objs):
    return "".join(f'<script type="application/ld+json">{json.dumps(o, ensure_ascii=False)}</script>' for o in objs)


def bc(lang, items):
    li = [{"@type": "ListItem", "position": 1, "name": L[lang]["home"], "item": BASE + ("/" if lang == "ja" else "/zh/")}]
    for i, (u, t) in enumerate(items, 2):
        d = {"@type": "ListItem", "position": i, "name": re.sub(r"<[^>]+>", "", t)}
        if u:
            d["item"] = BASE + u
        li.append(d)
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": li}


def pagehead(lang, path, items, h1, lead="", meta="", img=None, cta=None):
    if img is None and path in PAGE_IMG:
        img = f"/static/img/site/{PAGE_IMG[path]}-1600.jpg"
    tag = next((t for k, t in SECTION_TAG if path.startswith(k)), "")
    color = PAGE_COLOR.get(path)
    btn = f'<p style="margin-top:22px"><a class="btn" href="{cta[1]}">{esc(cta[0])} →</a></p>' if cta else ""
    return (f'<section class="pagehead{" has-img" if img else ""}"{f" style=--c:{color}" if color else ""}>'
            f'{f"<img src={chr(34)}{img}{chr(34)} alt={chr(34)}{chr(34)} fetchpriority=high loading=eager>" if img else ""}<div class="w">{crumb(lang, items)}'
            f'{f"<em class=tag>{tag}</em>" if tag else ""}<h1>{h1}</h1>{f"<p class=lead>{esc(lead)}</p>" if lead else ""}{meta}{btn}</div></section>')


SIDE = {"ja": f"""<aside class="side">
<div class="card"><h3>無料の進学相談</h3><p>志望校・専攻・いまの日本語力を教えてください。書面でプランをお出しします。</p>
<p><a class="btn" href="/contact/">相談する</a></p><p>日本 <a href="tel:08043409963">{TEL_JP}</a><br>中国 <a href="tel:4000987929">{TEL_CN}</a></p></div>
<div class="card"><h3>よく見られるページ</h3><ul>
<li><a href="/courses/">コース一覧</a></li><li><a href="/results/">合格実績</a></li><li><a href="/teachers/">講師紹介</a></li>
<li><a href="/access/">拠点・アクセス</a></li><li><a href="/corporate/">法人の方へ</a></li></ul></div>
</aside>""", "zh": f"""<aside class="side"><div class="card"><h3>升学咨询</h3><p>在日本的同学请直接打电话，中文、日语都可以。</p>
<p><a class="btn" href="tel:08043409963">{TEL_JP}</a></p><p>国内 {TEL_CN}</p></div></aside>"""}


PAGES, SITEMAP = [], []


IMG_RE = re.compile(r'<img\b[^>]*>')


def optimize_imgs(text):
    """写真の srcset（400/800/1600）、首屏以下の遅延読み込み、首屏切替の2枚目以降の後読み。"""
    def srcset(tag):
        m = re.search(r'src="(/static/img/site/[\w-]+)-(800|1600)\.jpg"', tag)
        if not m or "srcset=" in tag:
            return tag
        b = m.group(1)
        if m.group(2) == "1600":
            add = f' srcset="{b}-800.jpg 800w, {b}-1600.jpg 1600w" sizes="100vw"'
        else:
            add = f' srcset="{b}-400.jpg 400w, {b}-800.jpg 800w" sizes="(max-width: 900px) 50vw, 400px"'
        return tag[:-1] + add + ">"
    text = IMG_RE.sub(lambda m: srcset(m.group(0)), text)
    # 首屏の写真切替：1枚目は最優先、2枚目以降は data-src にして load 後に取得
    def ss(block):
        n = [0]
        def one(m):
            tag = m.group(0)
            n[0] += 1
            if n[0] == 1:
                return tag[:-1] + ' fetchpriority="high" loading="eager">'
            return tag.replace(' src="', ' data-src="').replace(' srcset="', ' data-srcset="')
        return IMG_RE.sub(one, block.group(0))
    text = re.sub(r'<div class="ss">.*?</div></section>', ss, text, flags=re.S)
    # それ以外で loading 指定のない画像は遅延読み込み
    return IMG_RE.sub(lambda m: m.group(0) if "loading=" in m.group(0) else m.group(0)[:-1] + ' loading="lazy" decoding="async">', text)


def write(path, text):
    text = optimize_imgs(text)
    if PREFIX:
        text = re.sub(r'((?:href|src|action)=["\']?)/(?!/)', r"\1" + PREFIX + "/", text)
        text = re.sub(r"(url=)/(?!/)", r"\1" + PREFIX + "/", text)  # 旧URL転送の meta refresh
        text = re.sub(r'((?:data-srcset|srcset)="[^"]*)', lambda m: re.sub(r'(^|=")/|(, )/', lambda k: (k.group(1) or k.group(2) or "") + PREFIX + "/", m.group(1)), text)
        text = text.replace("url(/assets/", f"url({PREFIX}/assets/").replace("url(/static/", f"url({PREFIX}/static/")
    out = DIST / path.lstrip("/") / "index.html" if path.endswith("/") else DIST / path.lstrip("/")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text)


# 旧サイト・旧法人サイトの文面に残っていた中国語由来の表現・簡体字を日本語に直す（日本語ページだけに適用）
JA_TEXT_FIX = [
    ("源自熱愛・根植専門・通往世界のスポーツ教育プラットフォーム", "情熱から始まり、専門に根ざし、世界へつながるスポーツ教育プラットフォーム"),
    ("スポーツの「全生態」を支える6領域", "スポーツを多面的に支える6つの領域"), ("双拠点体制", "2拠点体制"),
    ("全方位 N対1 の進学指導", "複数の講師で一人を支える進学指導"), ("全方位で", "あらゆる面で"), ("高品質なトレーニング", "質の高いトレーニング"),
    ("宣传册「美術 合格采访」の全インタビュー", "パンフレット「美術 合格インタビュー」掲載の全インタビュー"),
    ("宣传册「文理学部 合格経験談」", "パンフレット「文理学部 合格体験記」"),
    ("研究计划书 研究计划书开题、写作全程指导", "研究計画書 テーマ設定から執筆まで一貫して指導"),
    ("教研グループ", "指導研究グループ"), ("教研チーム", "指導研究チーム"), ("教学経験", "指導経験"), ("班主任", "担任"),
    ("研究计划书开题、写作全程指导", "テーマ設定から執筆まで一貫して指導"), ("开题、写作全程指导", "テーマ設定から執筆まで一貫して指導"), ("研究计划书", "研究計画書"),
    ("丨", "｜"), ("苏 先生", "蘇 先生"),
]


def ja_fix(text):
    for a, b in JA_TEXT_FIX:
        text = text.replace(a, b)
    # 合格数を「枚」で数えるのは中国語の言い方 → 「件」
    return re.sub(r"(\d)((?:\s|<[^>]+>)*)枚", r"\1\2件", text)


def stack_tables(html):
    """3列以上の表：スマホでは1行を1枚のカードにする。各セルに列の見出しを持たせる（表示は site.css / biz.css）。"""
    def table(m):
        t = m.group(0)
        hs = [re.sub(r"<[^>]+>", "", h).strip() for h in re.findall(r"<th\b[^>]*>(.*?)</th>", (re.search(r"<thead.*?</thead>", t, re.S) or [""])[0], re.S)]
        if len(hs) < 3 and "bcmp" not in t[:60]:
            return t
        def row(r):
            i = iter(hs[1:] if "<th" in r.group(0) else hs)
            return re.sub(r"<td\b([^>]*)>(.*?)</td>", lambda c: f'<td data-l="{esc(next(i, ""))}"{c.group(1)}><span>{c.group(2)}</span></td>', r.group(0), flags=re.S)
        head, body = t.split("</thead>", 1)
        head = head.replace('<table class="', '<table class="t3 ', 1) if '<table class="' in head else head.replace("<table", '<table class="t3"', 1)
        return head + "</thead>" + re.sub(r"<tr\b.*?</tr>", row, body, flags=re.S)
    return re.sub(r"<table\b.*?</table>", table, html, flags=re.S)


def phrase_breaks(html):
    """日本語の見出しが「講／師」のように語の途中で折り返さないよう、文節の切れ目に <wbr> を入れる。
    CSS の word-break:auto-phrase は Chrome 系だけなので、iPhone でも同じになるようビルド時に入れる。"""
    def text(t):
        t = re.sub(r"(?<=[ぁ-ん、。・｜」）])(?<![おご])(?=[一-龥ァ-ヶA-Za-z0-9])|(?<=[ァ-ヶー])(?=[一-龥])|(?<=[一-龥])(?=[ァ-ヶ])|(?<=[^\s])(?=[（「])", "<wbr>", t)
        return re.sub(r"(問い|送り|受け|取り)<wbr>(?=[合出付組])", r"\1", t)
    def head(m):
        return m.group(1) + "".join(x if x.startswith("<") else text(x) for x in re.split(r"(<[^>]+>)", m.group(2))) + m.group(3)
    return re.sub(r"(<h[123]\b[^>]*>)(.*?)(</h[123]>)", head, html, flags=re.S)


def emit(lang, path, title, desc, body, extra="", corp=False, priority="0.7", scripts="", biz=False, big=False, top=False):
    if lang == "ja":
        body, title, desc, extra = ja_fix(body), ja_fix(title), ja_fix(desc), ja_fix(extra)
    if not biz:
        body = stack_tables(phrase_breaks(body) if lang == "ja" else body)
    write(path, head(lang, title, desc, path, extra, corp, biz, big, top) + f'<main id="main"{" class=bz" if biz or big else ""}>{body}</main>{scripts}' + foot(lang, biz))
    SITEMAP.append((path, UPDATED, priority))


# Markdown ページに入れる図（[[FIG:キー]]）。図の中の文字に頼らず、同じ内容を本文の表にも書く
FIGS = {
    "hq-floors": '<figure class="hqf"><picture><source type="image/webp" srcset="/static/img/site/tokyo-hq-axo-800.webp 800w, /static/img/site/tokyo-hq-axo-1600.webp 1600w" sizes="(max-width: 900px) 100vw, 760px">'
                 '<img src="/static/img/site/tokyo-hq-axo-1600.jpg" srcset="/static/img/site/tokyo-hq-axo-800.jpg 800w, /static/img/site/tokyo-hq-axo-1600.jpg 1600w" sizes="(max-width: 900px) 100vw, 760px" width="1600" height="1661" alt="知日塾 東京本部（第二菊月ビル）の各階を分解したアイソメ図と建物の外観。1階 受付・面談室、2階 大教室、3〜6階 教室、7階 自習スペース・事務室"></picture>'
                 '<figcaption>東京本部の各階（左）と建物の外観（右）</figcaption></figure>',
    "osaka-floors": '<figure class="hqf"><picture><source type="image/webp" srcset="/static/img/site/osaka-floors-800.webp 800w, /static/img/site/osaka-floors-1600.webp 1600w" sizes="(max-width: 900px) 100vw, 760px">'
                    '<img src="/static/img/site/osaka-floors-1600.jpg" srcset="/static/img/site/osaka-floors-800.jpg 800w, /static/img/site/osaka-floors-1600.jpg 1600w" sizes="(max-width: 900px) 100vw, 760px" width="1600" height="766" loading="lazy" decoding="async" alt="第一住建御堂筋本町ビル3階（下）と5階（上）を分解した図"></picture>'
                    '<figcaption>上が5階、下が3階（間の4階は別のテナント）</figcaption></figure>',
    "student-form": '''<form id="lead-form" class="sform" data-kind="student">
<input type="text" name="company_url" tabindex="-1" autocomplete="off" aria-hidden="true" class="trap">
<div class="f"><label for="sf-name">お名前 <b>必須</b></label><input id="sf-name" name="name" required maxlength="40" autocomplete="name"></div>
<div class="f"><label for="sf-interest">ご相談のコース <b>必須</b></label><select id="sf-interest" name="interest" required><option value="">選択してください</option><option value="undergraduate">学部進学</option><option value="graduate">大学院進学</option><option value="eju">EJU・日本語</option><option value="art">美術</option><option value="music">音楽</option><option value="sports">スポーツ</option><option value="other">その他・まだ決めていない</option></select></div>
<fieldset><legend>ご連絡先 <b>1つ以上</b></legend>
<div class="f"><label for="sf-tel">電話番号</label><input id="sf-tel" name="tel" type="tel" maxlength="30" autocomplete="tel"></div>
<div class="f"><label for="sf-email">メールアドレス</label><input id="sf-email" name="email" type="email" maxlength="120" autocomplete="email"></div>
<div class="f"><label for="sf-wechat">WeChat ID</label><input id="sf-wechat" name="wechat" maxlength="40" autocomplete="off" autocapitalize="none"></div></fieldset>
<div class="f"><label for="sf-campus">ご希望の校舎</label><select id="sf-campus" name="campus"><option value="">未定</option><option value="tokyo">東京</option><option value="osaka">大阪</option><option value="kyoto">京都（美術のみ）</option><option value="online">オンライン</option></select></div>
<div class="f full"><label for="sf-message">ご相談内容 <b>必須</b></label><textarea id="sf-message" name="message" rows="5" required maxlength="1000" aria-describedby="sf-hint"></textarea><small id="sf-hint">目指している大学・大学院や専攻、いまの日本語のレベル、来日の時期などをお書きください。</small></div>
<label class="agree full"><input type="checkbox" name="consent" required><span><a href="/privacy/">プライバシーポリシー</a>に同意します</span></label>
<button type="submit" class="btn full">送信する</button>
<div class="form-status full" id="form-status" role="alert" aria-live="assertive" aria-atomic="true" tabindex="-1" hidden></div>
</form>
<div class="form-done sdone" id="form-done" role="status" aria-live="polite" aria-hidden="true" tabindex="-1">送信ありがとうございました。内容を確認のうえ、担当者よりご連絡いたします。</div>
<script src="/assets/config.js" defer></script><script src="/assets/form.js" defer></script>''',
}


# ───────── ページ種別 ─────────
def read_page(p, lang):
    t = p.read_text()
    m = re.match(r"\s*<!--meta\s*(\{.*?\})\s*-->\s*", t, re.S)
    meta = json.loads(m.group(1))
    body = t[m.end():]
    meta["body"] = md.to_html(body, shift=0) if p.suffix == ".md" else body
    for k, v in FIGS.items():  # Markdown に単独行で [[FIG:キー]] と書くと図を入れる
        meta["body"] = meta["body"].replace(f"<p>[[FIG:{k}]]</p>", v)
    meta.setdefault("lang", lang)
    return meta


def render_page(p, latest):
    lang, path = p["lang"], p["path"]
    if p.get("raw"):
        body = p["body"].replace("<!--LATEST_NEWS-->", latest.get(lang, ""))
        extra = ld(ORG, {"@context": "https://schema.org", "@type": "WebSite", "name": "知日塾", "url": BASE + path, "inLanguage": "ja" if lang == "ja" else "zh-CN"})
        emit(lang, path, p["title"], p["description"], body, extra, priority=p.get("priority", "1.0"))
        return
    items = ([tuple(p["parent"])] if p.get("parent") else []) + [(None, p.get("h1", p["title"]))]
    inner = f'<div class="prose">{p["body"]}</div>'
    if p.get("side", True):
        inner = f'<div class="layout">{inner}{SIDE[lang]}</div>'
    body = pagehead(lang, path, items, esc(p.get("h1", p["title"])), p.get("lead", "")) + f'<div class="w content">{inner}</div>'
    emit(lang, path, p["title"], p["description"], body, ld(bc(lang, items), *[dict(o, parentOrganization={"@id": ORG["@id"]}) if o.get("@type") == "EducationalOrganization" else o for o in p.get("ld", [])]))
    PAGES.append(p)


JA_FIX = [("校内考", "個別試験")]  # 中国語由来の言い方を日本語に


def frag(name):
    f = json.loads((SRC / "frag" / f"{name}.json").read_text())
    for sid in f["order"]:
        for a, b in JA_FIX:
            f["sections"][sid] = f["sections"][sid].replace(a, b)
    return f


def frag_body(f, ids=None):
    out = []
    for sid in ids or f["order"]:
        s = f["sections"].get(sid, "")
        if 'class="cta-band' in s[:80]:
            continue
        out.append(s)
    return '<div class="corp">' + "".join(out) + "</div>"




def render_frags():
    # プライバシーポリシー
    f = frag("privacy")
    items = [(None, "プライバシーポリシー")]
    body = pagehead("ja", "/privacy/", items, "プライバシーポリシー") + frag_body(f)
    emit("ja", "/privacy/", "プライバシーポリシー", "知日株式会社の個人情報の取り扱いについて。", body, ld(bc("ja", items)), corp=True, priority="0.3")


# ───────── 法人の方へ（/corporate/ 以下。src/biz/*.html。見た目は static/biz.css） ─────────
BIZ_TOPICS = ["大学提携・留学生送り出し", "人材紹介・採用支援", "その他"]
BIZ_LINKS = [("/corporate/", "法人の方へ トップ"), ("/corporate/university/", "大学・専門学校の方へ"), ("/corporate/recruit/", "採用をお考えの企業の方へ")]


def biz_form(path, topic):
    opts = "".join(f'<option{" selected" if t == topic else ""}>{t}</option>' for t in BIZ_TOPICS)
    links = "".join(f'<li><a href="{u}">{t} →</a></li>' for u, t in BIZ_LINKS if u != path)
    return f"""<section class="bct" id="contact"><div class="w"><div class="sideinfo"><h2>法人のお問い合わせ</h2>
<p>内容を確認し、2営業日以内に担当者からご連絡します。資料のご請求もこちらからどうぞ。</p>
<a class="tel" href="tel:0362059570">{TEL_CORP}</a><small>法人窓口（平日 10:00–19:00）</small><ul>{links}</ul></div>
<div><form id="lead-form" class="bform">
<input type="text" name="company_url" tabindex="-1" autocomplete="off" aria-hidden="true" class="trap">
<div><label for="lf-company">貴社名・貴学名<b>必須</b></label><input id="lf-company" name="company" required maxlength="100" autocomplete="organization"></div>
<div><label for="lf-dept">部署・役職</label><input id="lf-dept" name="dept" maxlength="100" autocomplete="organization-title"></div>
<div><label for="lf-name">ご担当者名<b>必須</b></label><input id="lf-name" name="name" required maxlength="40" autocomplete="name"></div>
<div><label for="lf-email">メールアドレス<b>必須</b></label><input id="lf-email" type="email" name="email" required maxlength="120" autocomplete="email"></div>
<div><label for="lf-tel">電話番号</label><input id="lf-tel" type="tel" name="tel" maxlength="30" autocomplete="tel"></div>
<div><label for="lf-topic">ご相談内容<b>必須</b></label><select id="lf-topic" name="topic" required><option value="">選択してください</option>{opts}</select></div>
<div class="full"><label for="lf-message">詳しい内容</label><textarea id="lf-message" name="message" rows="5" maxlength="1000"></textarea></div>
<button type="submit" class="btn full">送信する</button>
<small class="full">いただいた情報は、お問い合わせへの対応だけに使います。<a href="/privacy/">プライバシーポリシー</a></small>
<div class="form-status full" id="form-status" role="alert" aria-live="assertive" aria-atomic="true" tabindex="-1" hidden></div>
</form><div class="bdone" id="form-done" role="status" aria-live="polite" aria-hidden="true" tabindex="-1">お問い合わせを受け付けました。担当者からご連絡します。</div></div></div></section>"""


HQ_IMG = ('<img src="/static/img/site/group-hq-800.jpg" srcset="/static/img/site/group-hq-400.webp 400w, /static/img/site/group-hq-720.webp 720w, /static/img/site/group-hq-1000.webp 1000w, /static/img/site/group-hq-1600.webp 1600w" '
          'sizes="(max-width: 900px) 100vw, 42vw" width="800" height="1200" alt="知日塾 東京本部（第二菊月ビル）。7階建ての建物と、入口の「知日教育グループ」の看板">')
HQ_FLOORS = [("7F", "自習スペース・事務室"), ("3–6F", "教室"), ("2F", "大教室"), ("1F", "受付・面談室")]
HQ_TEXT = "2026年10月から、第二菊月ビルの1階から7階までを東京本部として使っています。延床面積は約1,880平方メートル。SGG外語学院 高田馬場校も同じ建物にあります。"


def biz_hq(rooms=False):
    """東京本部（第二菊月ビル・7階建て）。法人向けの全ページに入れる。"""
    fl = "".join(f"<li><b>{a}</b><span>{b}</span></li>" for a, b in HQ_FLOORS)
    ph = "".join(f'<figure><img src="/static/img/site/{k}-800.jpg" srcset="/static/img/site/{k}-400.webp 400w, /static/img/site/{k}-800.webp 800w, /static/img/site/{k}-1600.webp 1600w" sizes="(max-width: 900px) 100vw, 33vw" width="800" height="533" alt="{t}"><figcaption>{t}</figcaption></figure>'
                 for k, t in (("hq-1f", "1階 ラウンジ"), ("hq-room", "教室"), ("hq-7f", "7階 自習スペース")))
    # トップページは最初の画面が建物の写真なので、ここは各階の図にする
    pic = ('<div class="bhqf"><img src="/static/img/site/hq-floors-710.jpg" srcset="/static/img/site/hq-floors-400.webp 400w, /static/img/site/hq-floors-710.webp 710w" sizes="(max-width: 900px) 300px, 400px" width="710" height="1490" alt="東京本部の各階の図。上から7階、3〜6階、2階、1階"></div>') if rooms else HQ_IMG
    return (f'<section class="bhq" id="tokyo-hq"><div class="bhqm">{pic}<div class="bhqt"><h2>東京本部は、<br>高田馬場の7階建て。</h2><p>{HQ_TEXT}</p><ol>{fl}</ol>'
            f'<p class="ad">東京都新宿区高田馬場2-16-3 第二菊月ビル</p><a class="blink" href="/access/tokyo/">東京本部を見る →</a></div></div>'
            + (f'<div class="bhqp">{ph}</div>' if rooms else "") + "</section>")


def GROUP_HTML(about=False):
    """グループの学校（「知日について」で使う）。"""
    s = (SRC / "parts" / "group.html").read_text().strip()
    return s.replace('<a href="/about/">知日について →</a>', '<a href="/courses/">コースを見る →</a>') if about else s


def big_hero(items, h1, lead, pic, act, tall=False):
    return (f'<section class="bhero{" tall" if tall else ""}">{pic}'
            f'<div class="w">{crumb("ja", items)}<h1>{h1}</h1><p class="lead">{esc(lead)}</p><div class="bact">{act}</div></div></section>')


def corp_hero(items, g):
    """法人の下層ページの最初の画面（写真は static/corp/<photo>-1000/-1600.webp）。"""
    img = f"/static/corp/{g['photo']}"
    return (f'<section class="k k-hr"><img src="{img}-1600.webp" srcset="{img}-1000.webp 1000w, {img}-1600.webp 1600w" sizes="max(100vw, 150vh)" alt="{esc(g["alt"])}" fetchpriority="high" loading="eager">'
            f'<div>{crumb("ja", items)}<h1>{g["h1"]}</h1><p class="k-ld">{esc(g["lead"])}</p><p class="k-go"><a class="k-a" href="#contact">{g["cta"]} →</a></p>'
            f'<p class="k-tel"><a class="k-th" href="tel:0362059570">{TEL_CORP}</a><small>法人窓口 平日 10:00–19:00</small></p></div></section>')


def site_img(name, alt):
    img = f"/static/img/site/{name}"
    return (f'<img src="{img}-1600.jpg" srcset="{img}-800.jpg 800w, {img}-1600.jpg 1600w" sizes="(max-width: 900px) 100vw, 44vw" '
            f'alt="{esc(alt)}" fetchpriority="high" loading="eager">')


def big_faq(faq):
    if not faq:
        return "", []
    html = ('<section class="bfaq"><div class="w"><h2>よくあるご質問</h2><div>' + "".join(f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q, a in faq) + "</div></div></section>")
    return html, [{"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}]


def render_biz():
    for p in sorted((SRC / "biz").glob("*.html")):
        g = read_page(p, "ja")
        path = g["path"]
        items = [("/corporate/", "法人の方へ"), (None, g["crumb"])] if g.get("crumb") else [(None, "法人の方へ")]
        faq_html, faq_ld = big_faq(g.get("faq"))
        # 法人トップは最初の画面から本文側（src/biz/index.html と static/corp-top.*）で作る
        hero = "" if g.get("top") else corp_hero(items, g)
        body = hero + g["body"].replace("[[FAQ]]", faq_html).replace("[[HQ]]", biz_hq()).replace("[[SCHOOLS]]", (SRC / "parts" / "schools.html").read_text().strip()).replace("[[FORM]]", biz_form(path, g.get("topic")))
        emit("ja", path, g["title"], g["description"], body, ld(ORG, bc("ja", items), *faq_ld), priority=g.get("priority", "0.8"), biz=True, top=True,
             scripts='<script src="/assets/config.js" defer></script><script src="/assets/form.js" defer></script>')


def render_stu():
    """学生向けの大きな写真のページ（src/stu/*.html）。見た目は法人向けと同じ static/biz.css。"""
    for p in sorted((SRC / "stu").glob("*.html")):
        g = read_page(p, "ja")
        path = g["path"]
        items = ([("/courses/", "コース")] if path.startswith("/courses/") else []) + ([tuple(g["parent"])] if g.get("parent") else []) + [(None, g.get("crumb", "合格実績"))]
        about = path == "/about/"  # 最初の画面は東京本部の建物（7階すべてが入る見せ方）
        pic = HQ_IMG[:-1] + ' fetchpriority="high" loading="eager">' if about else site_img(g["photo"], g["alt"]) if g.get("photo") else f'<img src="{g["img"]}" alt="{esc(g["alt"])}" fetchpriority="high" loading="eager">'
        act = (f'<a class="btn" href="/contact/">入塾について相談する →</a>'
               f'<a class="tel" href="tel:08043409963">{TEL_JP}<small>入塾相談（日本語・中国語）</small></a>')
        if about:
            act = '<a class="btn" href="/contact/">入塾について相談する →</a><a class="btn sub" href="/corporate/#contact">法人のお問い合わせ →</a>'
        faq_html, faq_ld = big_faq(g.get("faq"))
        body = big_hero(items, g["h1"], g["lead"], pic, act, about) + g["body"].replace("[[FAQ]]", faq_html).replace("[[HQ]]", biz_hq(rooms=True)).replace("[[GROUP]]", GROUP_HTML(True))
        emit("ja", path, g["title"], g["description"], body, ld(ORG, bc("ja", items), *faq_ld), priority=g.get("priority", "0.8"), big=True)


def render_teachers():
    ts = json.loads((SRC / "data" / "teachers.json").read_text())
    order = ["文理学部", "人文系大学院", "理工系大学院", "美術", "音楽", "日本語"]
    blocks = []
    for d in order:
        g = [t for t in ts if t["dept"] == d]
        if not g:
            continue
        cards = "".join(
            f'<article class="tcard rv"><div class="ph">{f"<img src={chr(34)}{t["photo"]}{chr(34)} alt={chr(34)}{esc(t["name"])}{chr(34)} loading=lazy>" if t.get("photo") else ""}</div>'
            f'<div class="b"><b>{esc(t["name"])}</b><span class="sc">{esc(t["school"])}</span><ul>{"".join(f"<li>{esc(x)}</li>" for x in t["lines"])}</ul></div></article>' for t in g)
        blocks.append(f'<div class="tdept rv"><h2>{d}</h2><span>{len(g)}</span></div><div class="tgrid">{cards}</div>')
    items = [(None, "講師紹介")]
    body = pagehead("ja", "/teachers/", items, "講師紹介", "志望する専攻と同じ分野を修めた講師が担当します。") + f'<div class="w content">{"".join(blocks)}</div>'
    emit("ja", "/teachers/", "講師紹介", "知日塾の講師紹介：文理学部・大学院（文系・理系）・美術・音楽・日本語の講師。出身大学と担当科目。", body, ld(bc("ja", items)))


def jdate(d):
    """2026-10 → 2026年10月、2025-02-27 → 2025年2月27日"""
    return "".join(f"{int(n)}{u}" for n, u in zip(d.split("-"), "年月日")) if d else ""


def render_news(extra=()):
    posts = json.loads((SRC / "data" / "posts.json").read_text())
    lis = "".join(f'<li><a href="{x["ja_path"]}"><span>{esc(x["titleJa"])}</span><time>{jdate(x["date"])}</time></a></li>' for x in extra) + "".join(f'<li><a href="{x["path"]}"><span>{esc(x["title"])}</span><time>{jdate(x["date"]) or x["category"]}</time></a></li>' for x in posts)
    items = [(None, "ニュース")]
    body = pagehead("ja", "/news/", items, "ニュース・合格速報", "合格実績、進学情報、イベントのお知らせ。") + f'<div class="w content"><ul class="list">{lis}</ul></div>'
    emit("ja", "/news/", "ニュース・合格速報", "知日塾のニュース：合格実績、進学情報、イベントのお知らせ。", body, ld(bc("ja", items)), priority="0.6")
    for i, x in enumerate(posts):
        items = [("/news/", "ニュース"), (None, x["title"])]
        when = f'<time datetime="{x["date"]}">{jdate(x["date"])}</time>　' if x["date"] else ""
        meta = f'<p class="meta">{when}{esc(x["category"])}</p>'
        pn = '<div class="prevnext">' + (f'<a href="{posts[i - 1]["path"]}">← {esc(posts[i - 1]["title"])}</a>' if i else "<span></span>") + \
             (f'<a href="{posts[i + 1]["path"]}">{esc(posts[i + 1]["title"])} →</a>' if i + 1 < len(posts) else "") + "</div>"
        body = pagehead("ja", "/news/", items, esc(x["title"]), "", meta, img=False) + \
            f'<div class="w content"><div class="layout"><article class="prose">{x["html"]}{pn}</article>{SIDE["ja"]}</div></div>'
        art = {"@context": "https://schema.org", "@type": "Article", "headline": x["title"], "author": {"@id": BASE + "/#org"}, "publisher": {"@id": BASE + "/#org"}, "mainEntityOfPage": BASE + x["path"]}
        if len(x["date"]) == 10:
            art["datePublished"] = x["date"]
        desc = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", x["html"]))[:100]
        emit("ja", x["path"], x["title"], desc, body, ld(bc("ja", items), art), priority="0.5")
    return posts


# ───────── 日本の校舎の「官网动态」（chinichi_OS で各校舎が書き、責任者が承認したもの。中国語 → /zh/news/） ─────────
JP_CAMPUS_ZH = {
    "tokyo": ("知日塾 东京本部（高田马场）", "东京都新宿区高田马场2-16-3 第二菊月ビル", "高田马场站周边", TEL_JP),
    "osaka": ("知日塾 大阪校", "大阪府大阪市中央区南本町3-4-7 第一住建御堂筋本町ビル", "本町站约 150 米", TEL_JP),
    "kyoto": ("知日塾 京都校", "京都府京都市中京区河原町通蛸薬师下る塩屋町327-3", "阪急京都河原町站步行约 170 米", TEL_JP),
}


def _inline(t):
    """本文の行内記法（chinichi_OS lib/site-posts/markup.ts と同じ）：**太字**、[文字](リンク)。/ で始まるリンクは中国語サイトのパス。"""
    def link(m):
        u = m.group(2).replace("&amp;", "&")
        if not re.match(r"https?://|/(?!/)", u):
            return m.group(1)
        u = "https://www.chinichi.com" + u if u.startswith("/") else u
        return f'<a href="{esc(u)}" rel="noopener">{m.group(1)}</a>'
    t = re.sub(r"\[([^\[\]\n]{1,60})\]\(([^()\s]{1,300})\)", link, esc(t))
    return re.sub(r"\*\*([^*\n]{1,120})\*\*", r"<strong>\1</strong>", t)


def _paras(text, figs=()):
    """空行=段落、「## 」=小見出し、「- 」=箇条書き。「[图n]」の行に n 枚目の写真（figs）を入れる。使わなかった写真は文末にまとめる。"""
    out, buf, lis, used = [], [], [], set()

    def flush():
        if buf:
            out.append("<p>" + "<br>".join(_inline(x) for x in buf) + "</p>")
            buf.clear()
        if lis:
            out.append("<ul>" + "".join(f"<li>{_inline(x)}</li>" for x in lis) + "</ul>")
            lis.clear()
    for line in (text or "").replace("\r", "").split("\n"):
        t = line.strip()
        m = re.fullmatch(r"\[[图図]\s*(\d)\]", t)
        if not t or m:
            flush()
            k = int(m.group(1)) - 1 if m else -1
            if 0 <= k < len(figs) and k not in used:
                used.add(k)
                out.append(figs[k])
        elif t.startswith("## "):
            flush()
            out.append(f"<h2>{esc(t[3:].strip())}</h2>")
        elif t.startswith("- "):
            if buf:
                flush()
            lis.append(t[2:].strip())
        else:
            if lis:
                flush()
            buf.append(t)
    flush()
    return "".join(out + [f for k, f in enumerate(figs) if k not in used])


def _plain(text):
    t = re.sub(r"(?m)^\s*\[[图図]\s*\d\]\s*$|^\s*## |^\s*- ", "", text or "")
    t = re.sub(r"\[([^\[\]]+)\]\([^()]+\)", r"\1", t).replace("**", "")
    return re.sub(r"\s+", " ", t).strip()


def _post_img(im, cls="", sizes="(max-width: 900px) 100vw, 760px", eager=False):
    b = im["src"]
    if "w" in im:  # 管理画面の写真（site_posts が webp を作っている）
        st = f"{b}-400.webp 400w, {b}-800.webp 800w, {b}-1600.webp 1600w"
    else:  # 見本データ
        st = f"{b}-800.jpg 800w, {b}-1600.jpg 1600w"
    return (f'<img src="{b}-800.jpg" srcset="{st}" sizes="{sizes}" width="{im.get("w", 800)}" height="{im.get("h", 600)}" '
            f'alt="{esc(im.get("alt", ""))}" class="{cls}" ' + ('loading="eager" fetchpriority="high">' if eager else 'loading="lazy" decoding="async">'))


def _figs(images, cap=True):
    return [f"<figure>{_post_img(im)}" + (f"<figcaption>{esc(im['alt'])}</figcaption>" if cap and im.get("alt") else "") + "</figure>" for im in images]


def post_cards(items, limit=12, first_eager=False):
    out = []
    for x in items[:limit]:
        label = x.get("kindLabel") or ""
        when = f'活动时间 {site_posts.event_time(x["eventAt"])}' if x["kind"] == "EVENT" and site_posts.event_time(x.get("eventAt")) not in ("", x["date"]) else x["date"]
        thumb = _post_img(x["images"][0], "pc-img", "(max-width: 520px) 100vw, (max-width: 900px) 50vw, 380px", eager=first_eager and x is items[0]) if x.get("images") else f'<div class="pc-img pc-noimg" aria-hidden="true"><span>{esc(label)}</span></div>'
        out.append(f'<a class="pcard rv" href="{x["path"]}">{thumb}<div class="pc-b"><span class="pc-k">{esc(label)}'
                   f'{" · " + esc(x["division"]) if x.get("division") else ""}</span><b>{esc(x["title"])}</b>'
                   f'<span class="pc-d">{esc(x["campus"])} · {when}</span></div></a>')
    return f'<div class="pcards">{"".join(out)}</div>' if out else ""


JA_KIND = {"NEWS": "校舎ニュース", "EVENT": "イベント・説明会", "RESULT": "合格速報", "VOICE": "合格者の声", "TEACHER": "講師紹介"}
JA_DIV = {"文理学部": "学部（文系・理系）", "大学院": "大学院", "美术": "美術", "音乐": "音楽", "体育": "スポーツ", "EJU·日语": "EJU・日本語"}
JP_CAMPUS_JA = {
    "tokyo": ("知日塾 東京本部（高田馬場）", "東京都新宿区高田馬場2-16-3 第二菊月ビル", "高田馬場駅周辺"),
    "osaka": ("知日塾 大阪校", "大阪府大阪市中央区南本町3-4-7 第一住建御堂筋本町ビル3F", "本町駅から約150m"),
    "kyoto": ("知日塾 京都校", "京都府京都市中京区河原町通蛸薬師下る塩屋町327-3 3F", "河原町駅から徒歩170m"),
}


def hreflang(x):
    return (f'<link rel="alternate" hreflang="ja" href="{BASE}{x["ja_path"]}"><link rel="alternate" hreflang="zh-CN" href="{BASE}{x["path"]}">'
            if x.get("ja_path") else "")


def render_site_posts_ja(posts):
    """日文版のある記事 → /news/s-<id>/（日本語）。一覧は /news/ に混ぜる（render_news）。"""
    for x in [p for p in posts if p.get("ja_path")]:
        name, addr, access = JP_CAMPUS_JA[x["campusSlug"]]
        items = [("/news/", "ニュース"), (None, x["titleJa"])]
        label = JA_KIND.get(x["kind"], "") + (f'・{JA_DIV[x["division"]]}' if x.get("division") in JA_DIV else "")
        ev = f'　開催：{site_posts.event_time(x["eventAt"])}' if x.get("eventAt") else ""
        meta = f'<p class="meta"><time datetime="{x["date"]}">{x["date"]}</time>　{esc(name)}　{esc(label)}{esc(ev)}</p>'
        # 配图说明は中国語なので、日本語ページでは日本語の標題を代替テキストにする（簡体字を載せない）
        figs = _figs([{**im, "alt": x["titleJa"]} for im in x["images"]], cap=False)
        body = (pagehead("ja", "/news/", items, esc(x["titleJa"]), x.get("summaryJa") or "", meta, img=False) +
                f'<div class="w content"><div class="layout"><article class="prose">{_paras(x["bodyJa"], figs)}'
                f'<h2>{esc(name)}</h2><p>所在地：{esc(addr)}（{esc(access)}）<br>入塾相談：{TEL_JP}</p>'
                f'<p><a href="{x["path"]}">中国語版を読む</a>　<a href="/news/">← ニュース一覧</a></p></article>{SIDE["ja"]}</div></div>')
        art = {"@context": "https://schema.org", "@type": "NewsArticle", "headline": x["titleJa"], "inLanguage": "ja",
               "datePublished": x.get("publishedAt"), "dateModified": x.get("updatedAt"), "author": {"@id": BASE + "/#org"},
               "publisher": {"@id": BASE + "/#org"}, "mainEntityOfPage": BASE + x["ja_path"],
               "contentLocation": {"@type": "Place", "name": name, "address": addr}}
        if x["images"]:
            art["image"] = [BASE + im["src"] + "-800.jpg" for im in x["images"]]
        desc = (x.get("summaryJa") or _plain(x["bodyJa"]))[:120]
        emit("ja", x["ja_path"], x["titleJa"], desc, body, ld(bc("ja", items), art) + hreflang(x), priority="0.6")


def render_site_posts(posts):
    items = [(None, "日本校区动态")]
    lead = "东京、大阪、京都校区的活动、讲座、合格喜报和学员故事。"
    body = (pagehead("zh", "/zh/news/", items, "日本校区动态", lead) +
            f'<div class="w content">{post_cards(posts, 60, True) or "<p>各校区的动态正在整理中。</p>"}'
            f'<p class="note" style="margin-top:28px">中国国内校区（成都、上海、杭州、广州、西安、武汉）的动态见 <a href="https://www.chinichi.com/campus/">中国官网</a>。</p></div>')
    emit("zh", "/zh/news/", "日本校区动态", "知日塾东京、大阪、京都校区的最新动态：活动讲座、合格喜报、学员故事。", body, ld(bc("zh", items)), priority="0.7")
    for x in posts:
        name, addr, access, tel = JP_CAMPUS_ZH[x["campusSlug"]]
        ja_link = f'<a href="{x["ja_path"]}" lang="ja">日本語版</a>　' if x.get("ja_path") else ""
        items = [("/zh/news/", "日本校区动态"), (None, x["title"])]
        ev = f'　活动时间：{site_posts.event_time(x["eventAt"])}' if site_posts.event_time(x.get("eventAt")) not in ("", x["date"]) else ""
        meta = (f'<p class="meta">{esc(x["campus"])} · {esc(x.get("kindLabel") or "")}{" · " + esc(x["division"]) if x.get("division") else ""}'
                f' · <time datetime="{x["date"]}">{x["date"]}</time>{esc(ev)}</p>')
        figs = _figs(x["images"])
        art_body = (pagehead("zh", "/zh/news/", items, esc(x["title"]), x.get("summary") or "", meta, img=False) +
                    f'<div class="w content"><div class="layout"><article class="prose">{_paras(x["body"], figs)}'
                    f'<h2>{esc(name)}</h2><p>地址：{esc(addr)}（{esc(access)}）<br>电话：{esc(tel)}</p>'
                    f'<p>{ja_link}<a href="/zh/news/">← 日本校区动态</a></p></article>{SIDE["zh"]}</div></div>')
        art = {"@context": "https://schema.org", "@type": "NewsArticle", "headline": x["title"], "inLanguage": "zh-CN",
               "datePublished": x.get("publishedAt"), "dateModified": x.get("updatedAt"), "author": {"@id": BASE + "/#org"},
               "publisher": {"@id": BASE + "/#org"}, "mainEntityOfPage": BASE + x["path"],
               "contentLocation": {"@type": "Place", "name": name, "address": addr}}
        if x["images"]:
            art["image"] = [BASE + im["src"] + "-800.jpg" for im in x["images"]]
        desc = (x.get("summary") or _plain(x["body"]))[:120]
        emit("zh", x["path"], x["title"], desc, art_body, ld(bc("zh", items), art) + hreflang(x), priority="0.6")


# ───────── 旧URLの転送（GitHub Pages はサーバー側301が使えないので、meta refresh + canonical） ─────────
def old_target(p, posts):
    for x in posts:
        if x.get("old") == p:
            return x["path"]
    rules = [(r"^/course/?$", "/courses/"), (r"^/course1/", "/courses/undergraduate/"), (r"^/course2/", "/courses/graduate/"), (r"^/course3/", "/courses/art/"),
             (r"^/course4/", "/courses/music/"), (r"^/course5/", "/courses/sgu/"), (r"^/course6/", "/courses/eju/"), (r"^/case", "/results/"),
             (r"^/(news\d|new2)/", "/news/"), (r"^/team", "/teachers/"), (r"^/job", "/recruit/"),
             (r"^/xiaoqu/1[567]\.html", "/access/tokyo/"), (r"^/xiaoquDetail/osaka", "/access/osaka/"), (r"^/xiaoquDetail/kyoto", "/access/kyoto/"),
             (r"^/xiaoqu", "/access/"),
             (r"^/(dingzhi|dzdetail)", "/courses/")]
    for pat, to in rules:
        if re.match(pat, p):
            return to
    return None


def render_redirects(posts):
    new = {x[0] for x in SITEMAP}
    olds = json.loads((SRC / "data" / "old_paths.json").read_text())
    olds += ["/corporate/index.html", "/corporate/university.html", "/corporate/recruit.html", "/corporate/training.html", "/corporate/training/", "/corporate/results.html",
             "/corporate/bunri.html", "/corporate/art.html", "/corporate/acg.html", "/corporate/sports.html", "/privacy.html", "/index.html"]
    repo = {"/corporate/index.html": "/corporate/", "/corporate/university.html": "/corporate/university/", "/corporate/recruit.html": "/corporate/recruit/",
            "/corporate/training.html": "/corporate/", "/corporate/training/": "/corporate/", "/corporate/results.html": "/results/", "/corporate/bunri.html": "/courses/undergraduate/",
            "/corporate/art.html": "/courses/art/", "/corporate/acg.html": "/courses/acg/", "/corporate/sports.html": "/courses/sports/", "/privacy.html": "/privacy/"}
    n = 0
    for p in olds:
        if p in new or p in ("/", "/index.html") or (p.endswith("/index.html") and p[:-10] in new):
            continue  # 新しいページと同じファイルになるものは書かない（上書きすると自分自身へ転送してしまう）
        to = repo.get(p) or old_target(p, posts)
        if not to:
            continue
        dest = p if p.endswith(".html") else (p.rstrip("/") + "/")
        write(dest, f'<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>移動しました｜知日塾</title>'
                    f'<link rel="canonical" href="{BASE}{to}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url={to}">'
                    f'</head><body><p>このページは移動しました：<a href="{to}">{BASE}{to}</a></p></body></html>')
        n += 1
    return n


def main():
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()
    shutil.copytree(ROOT / "static", DIST / "static")
    shutil.copytree(ROOT / "assets", DIST / "assets", ignore=shutil.ignore_patterns("style.css"))
    (DIST / ".nojekyll").write_text("")
    jp_posts = site_posts.load(DIST)
    ja_posts = [x for x in jp_posts if x.get("ja_path")]
    posts = render_news(ja_posts)
    render_site_posts_ja(jp_posts)
    if jp_posts:
        NAV["zh"].insert(2, ("/zh/news/", "校区动态"))
    ja_feed = [{"path": x["ja_path"], "title": x["titleJa"], "date": x["date"], "category": ""} for x in ja_posts] + posts
    latest = {"ja": '<ul class="list">' + "".join(f'<li><a href="{x["path"]}"><span>{esc(x["title"])}</span><time>{jdate(x["date"]) or x["category"]}</time></a></li>' for x in ja_feed[:6]) + "</ul>",
              "zh": ('<ul class="list">' + "".join(f'<li><a href="{x["path"]}"><span>【{esc(x["campus"])}】{esc(x["title"])}</span><time>{x["date"]}</time></a></li>' for x in jp_posts[:6]) + "</ul>") if jp_posts else ""}
    for lang in ("ja", "zh"):
        for p in sorted((SRC / lang).glob("*")):
            if p.suffix in (".md", ".html"):
                page = read_page(p, lang)
                if jp_posts and page["path"] == "/zh/access/":
                    page["body"] += f'<h2>日本校区最新动态</h2>{post_cards(jp_posts, 6)}<p><a href="/zh/news/">看全部日本校区动态 →</a></p>'
                if jp_posts and page["path"] == "/access/":
                    ja_list = "".join(f'<li><a href="{x["ja_path"]}"><span>{esc(x["titleJa"])}</span><time>{x["date"]}</time></a></li>' for x in ja_posts[:6])
                    page["body"] += ('<h2>各校舎からのお知らせ</h2>' + (f'<ul class="list">{ja_list}</ul>' if ja_list else "") +
                                     '<p>東京・大阪・京都の各校舎のイベント、説明会、合格のお知らせは、留学生向けに中国語でも掲載しています。</p>'
                                     '<p><a href="/zh/news/">校舎のお知らせ（中国語）を見る →</a></p>')
                render_page(page, latest)
    render_site_posts(jp_posts)
    render_frags()
    render_biz()
    render_stu()
    render_teachers()
    n = render_redirects(posts)
    urls = "".join(f"<url><loc>{BASE}{p}</loc><lastmod>{d}</lastmod><priority>{pr}</priority></url>" for p, d, pr in SITEMAP)
    (DIST / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
    (DIST / "robots.txt").write_text("User-agent: *\nDisallow: /\n" if NOINDEX else f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n")
    write("/404.html", head("ja", "ページが見つかりません", "ページが見つかりません。", "/404.html", '<meta name="robots" content="noindex">') +
          '<main id="main"><section class="pagehead"><div class="w"><em class="tag">404</em><h1>ページが見つかりません</h1>'
          '<p class="lead">サイトをリニューアルしたため、ページの場所が変わった可能性があります。</p>'
          '<p style="margin-top:24px"><a class="btn" href="/">ホームへ</a>　<a href="/courses/">コース一覧</a>　<a href="/contact/">お問い合わせ</a></p></div></section></main>' + foot("ja"))
    print(f"完了：{len(SITEMAP)} ページ（日本の校舎の官网动态 {len(jp_posts)} 件）、旧URL転送 {n} 件 → {DIST}{'（SITE_PREFIX=' + PREFIX + '）' if PREFIX else ''}")


if __name__ == "__main__":
    main()
