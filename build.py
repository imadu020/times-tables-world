#!/usr/bin/env python3
"""Times Tables World — one multiplication engine in five languages
(EN / PT / ES / ID / FR). Static build, fleet pattern. Colour #00B0FF
(hard sky blue) on pure white.
BASE assumes the Pages project name "times-tables-world" — confirm at
Pages creation (see CHAIN_OWED.md)."""
import json, os, re

from data_i18n import LANGS, STR, ENGINE, HOME_FAQS, ABOUT, PRIVACY, trick, PROGRESS, QUICK, HOME_EXTRA, HOME_BAND, LADDER, TEACHER

BASE = "https://times-tables-world.pages.dev"
ROOT = os.path.dirname(os.path.abspath(__file__))
INDEXNOW_KEY = "5e9d785d35b491231eb89fabb0cb7170"
BRAND = "Times Tables World"
TABLES = list(range(1, 21))
ROUTES = [""] + [f"table/{n}/" for n in TABLES] + ["practice/", "chart/", "about/", "privacy/"]


def strip_tags(s):
    return re.sub(r"<[^>]+>", "", s)


def alt_links(route):
    """hreflang alternates for a language-neutral route, e.g. 'table/7/'."""
    out = ""
    for m in LANGS:
        out += f'<link rel="alternate" hreflang="{STR[m]["html_lang"]}" href="{BASE}/{m}/{route}">\n'
    out += f'<link rel="alternate" hreflang="x-default" href="{BASE}/en/{route}">\n'
    return out


def lang_nav(lang, route):
    items = ""
    for m in LANGS:
        on = ' class="on"' if m == lang else ""
        items += f'<a href="/{m}/{route}"{on} hreflang="{STR[m]["html_lang"]}">{STR[m]["own_name"]}</a>'
    return f'<div class="lang-nav"><span class="lang-label">{STR[lang]["switch_label"]}:</span>{items}</div>'


def head(lang, title, desc, route, ld_extra="", noindex=False):
    S = STR[lang]
    path = f"/{lang}/{route}"
    url = BASE + path
    ld = {"@context": "https://schema.org", "@type": "WebSite", "name": BRAND,
          "url": BASE + "/", "inLanguage": S["html_lang"]}
    robots = '<meta name="robots" content="noindex, follow">' if noindex else ''
    canon = '' if noindex else f'<link rel="canonical" href="{url}">'
    nav = (f'<a href="/{lang}/#tables">{S["nav_tables"]}</a>'
           f'<a href="/{lang}/practice/">{S["nav_practice"]}</a>'
           f'<a href="/{lang}/chart/">{S["nav_chart"]}</a>'
           f'<a href="/{lang}/about/">{S["nav_about"]}</a>')
    return f"""<!DOCTYPE html>
<html lang="{S['html_lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{robots}{canon}
<meta name="google-site-verification" content="4cG-Xgdo_r61ClE7yeh8MrbAPYSqcxFUXi9z2Y-alfo">
<meta name="msvalidate.01" content="1E87C6B7FD19545AFC1FB12AB9DDC39A">
<!-- GA4: property not yet created in Imad's Analytics account — add gtag here when the ID exists (chain owed). -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="{BRAND}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{BASE}/assets/og.png">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/icon-192.png">
<link rel="icon" type="image/png" sizes="512x512" href="/assets/icon-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css">
{alt_links(route)}<script type="application/ld+json">{json.dumps(ld)}</script>
{ld_extra}
</head>
<body>
<header class="site-header">
  <div class="header-in wrap">
    <a class="logo" href="/{lang}/"><img class="logo-mark" src="/assets/logo.svg" alt="" width="34" height="34">Times<span class="logo-accent">Tables</span>World</a>
    <nav class="main-nav">{nav}</nav>
    {lang_nav(lang, route)}
  </div>
</header>
<main class="wrap">
"""


SISTERS = [
    ("Playpocket", "P", "#FF1744", "https://playpocket.pages.dev", "200 free browser games — no downloads, no sign-ups"),
    ("CanDogsEat", "C", "#00E676", "https://can-dogs-eat.pages.dev", "Can dogs eat it? 300+ foods checked: safe, in moderation or toxic"),
    ("WebMint", "W", "#25FB8E", "https://webmintpk.pages.dev", "All our free websites in one hub"),
]


def sisters():
    cards = "".join(
        f'<a class="sister-card" style="--sc:{c}" href="{u}">'
        f'<span class="sister-mark">{m}</span><span class="sister-body"><strong>{n}</strong>'
        f'<span>{d}</span></span><span class="sister-go">Open →</span></a>'
        for n, m, c, u, d in SISTERS)
    return f"""<section class="sisters">
  <h2>Related sites</h2>
  <div class="sister-grid">{cards}</div>
</section>
"""


# ------------------------------------------------------------ fleet directory
# Copied from the fleet directory spec (CanIPackIt build, 5 Dec 2026) + CanIPackIt + CanDogsEat.
DIRECTORY = [('Study & Scholarships',
  [('ScholarPath', 'https://web.scholarpath.workers.dev', 'Scholarships for Pakistani students'),
   ('Scholarship Deadline Wire', 'https://scholarship-deadline-wire.pages.dev', 'Verified scholarship deadlines, dated'),
   ('Meritwala', 'https://meritwala.pages.dev', 'MDCAT merit calculator'),
   ('GradeHisab', 'https://gradehisab.pages.dev', 'GPA & CGPA calculator'),
   ('Typing Test Hub', 'https://typingtesthub.pages.dev', 'Typing speed test & courses'),
   ('FundsProof', 'https://fundsproof.pages.dev', 'Proof-of-funds calculator for visas')]),
 ('Travel & Visas',
  [('ETA Atlas', 'https://eta-atlas.pages.dev', 'ETA, ESTA & ETIAS checker'),
   ('Arrival Atlas', 'https://arrival-atlas.pages.dev', 'Digital arrival forms guide'),
   ('Travel Rules Wire', 'https://travel-rules-wire.pages.dev', 'Travel rules, dated changes'),
   ('Descent Atlas', 'https://citizenship-atlas.pages.dev', 'Citizenship by descent checker'),
   ('Work-Abroad Finder', 'https://work-abroad-finder.pages.dev', 'Work abroad by passport & age'),
   ('UAE Fines Hub', 'https://uae-fines-hub.pages.dev', 'UAE fines & overstay costs'),
   ('Gulf Settlement Wire', 'https://gulf-settlement-wire.pages.dev', 'Gulf gratuity & settlement rights'),
   ('PaperChain', 'https://paperchain.pages.dev', 'Apostille & attestation chain builder'),
   ('Family Rights Atlas', 'https://family-rights-atlas.pages.dev', 'Spouse & dependant rights abroad'),
   ('CertRoute', 'https://certroute.pages.dev', 'Vaccine certificate checker'),
   ('CanIPackIt', 'https://canipackit.pages.dev', 'Can I pack this food? Border checker')]),
 ('Creator Tools',
  [('CreatorFlow', 'https://creatorsflow-ai.pages.dev', 'Free tools for YouTubers'),
   ('SubtitleFlow', 'https://subtitleflow-ai.pages.dev', 'Subtitle tools & converters'),
   ('Creator Money Wire', 'https://creator-money-wire.pages.dev', 'YouTube pay & policy news'),
   ('YT Earnings', 'https://yt-earnings.pages.dev', 'YouTube money calculator'),
   ('PriceMyDeal', 'https://pricemydeal.pages.dev', 'Brand-deal price calculator'),
   ('CutMint', 'https://cutmint.pages.dev', 'Auto video editor in your browser'),
   ('SoundMint', 'https://soundmint-b7t.pages.dev', 'Beat maker & voice studio'),
   ('ToonMint', 'https://toonmint.pages.dev', 'Cartoon & animation maker'),
   ('PhotoMint', 'https://photomint.pages.dev', 'Photo editor & ID photos'),
   ('GuestMint', 'https://guestmint.pages.dev', 'Record podcast guests remotely'),
   ('ClipMint', 'https://clipmint-580.pages.dev', 'Shorts clipping & captions service')]),
 ('Money & Pakistan Tools',
  [('PakCalc', 'https://pakcalc.pages.dev', 'Pakistan income tax calculator'),
   ('BijliHisab', 'https://bijlihisab.pages.dev', 'Electricity bill calculator'),
   ('PhoneHisab', 'https://phonehisab.pages.dev', 'Mobile PTA tax calculator')]),
 ('Everyday Tools',
  [('Data File Workbench', 'https://datafileworkbench.pages.dev', 'Convert & clean data files'),
   ('PDF Tools Hub', 'https://pdftoolshub.pages.dev', 'PDF tools in your browser'),
   ('Image Tools Hub', 'https://imagetoolshub-38j.pages.dev', 'Image tools in your browser'),
   ('Text Tools Hub', 'https://texttoolshub.pages.dev', 'Word counter & text tools'),
   ('DraftMint', 'https://draftmint.pages.dev', 'Writing tools & word finder'),
   ('Datemint', 'https://datemint.pages.dev', 'Age & date calculators'),
   ('Qraftly', 'https://qraftly.pages.dev', 'QR code maker'),
   ('PehchanPhoto', 'https://pehchanphoto.pages.dev', 'ID photo maker')]),
 ('Fun & Entertainment',
  [('Playpocket', 'https://playpocket.pages.dev', '200 free browser games'),
   ('Dreamland', 'https://dreamlandhd.pages.dev', 'Free legal movies & anime'),
   ('Dreamland Audio', 'https://dreamland-audio.pages.dev', 'Free audiobooks read aloud'),
   ('AniMint', 'https://animint.pages.dev', 'Anime charts, seasons & manga'),
   ('Anime Watch-Order Wire', 'https://anime-watch-order-wire.pages.dev', 'Anime watch orders & filler skips'),
   ('Whirlpop', 'https://whirlpop.pages.dev', 'Spin wheel & name picker'),
   ('PartyMint', 'https://partymint.pages.dev', 'Multiplayer party games on phones'),
   ('CanDogsEat', 'https://can-dogs-eat.pages.dev', 'Can dogs eat it? Food safety for dogs')]),
 ('Hub', [('WebMint', 'https://webmintpk.pages.dev', 'All our sites in one hub')])]


def directory():
    def esc(s):
        return s.replace("&", "&amp;")
    groups = ""
    for gname, entries in DIRECTORY:
        links = "".join(
            f'<li><a href="{u}"><strong>{esc(n)}</strong> — {esc(l)}</a></li>'
            for n, u, l in entries)
        groups += f'<div class="fleet-group"><h3>{esc(gname)}</h3><ul>{links}</ul></div>'
    return ('<section class="fleet-dir" id="all-our-websites">\n'
            '  <h2>All our websites</h2>\n'
            '  <p class="small">Every free tool and guide in the WebMint fleet — one family, no sign-ups.</p>\n'
            f'  <div class="fleet-grid">{groups}</div>\n'
            '</section>\n')


def foot(lang):
    S = STR[lang]
    return f"""<div class="ad-slot" data-slot="page-bottom"></div>
</main>
<div class="wrap">{sisters()}</div>
<footer class="site-footer">
  <div class="wrap">
  <p><strong>{BRAND}</strong> — {S['foot_line']}</p>
  <p class="foot-links"><a href="/{lang}/about/">{S['foot_links_about']}</a> · <a href="/{lang}/privacy/">{S['foot_links_privacy']}</a> · <a href="/{lang}/chart/">{S['nav_chart']}</a> · <a href="/{lang}/practice/">{S['nav_practice']}</a></p>
  </div>
</footer>
<script src="/assets/js/ads.js" defer></script>
</body>
</html>
"""


def breadcrumb_ld(lang, label, route):
    data = {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": BRAND, "item": f"{BASE}/{lang}/"},
                {"@type": "ListItem", "position": 2, "name": label, "item": f"{BASE}/{lang}/{route}"}]}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'


def faq_ld(faqs):
    data = {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q,
                            "acceptedAnswer": {"@type": "Answer", "text": strip_tags(a)}} for q, a in faqs]}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'


# 16 Dec 2026 ads audit: the 728x90 leader sits BELOW the hero, never
# above it (fleet pattern). head() no longer emits it; page() inserts
# it after the hero section, or at the top of the body on hero-less
# pages. The loader viewport-gates it on phones.
LEADER_SLOT = '<div class="ad-slot leader-slot" data-slot="page-top"></div>\n'


def _leader_below_hero(body):
    i = body.find('class="hero')
    if i == -1:
        i = body.find("hero-band")
    if i == -1:
        i = body.find('class="band page-band"')
    if i == -1:
        return LEADER_SLOT + body
    start = body.rfind("<section", 0, i)
    if start == -1:
        return LEADER_SLOT + body
    depth = 0
    for m in re.finditer(r"</?section\b[^>]*>", body[start:]):
        depth += -1 if m.group(0).startswith("</") else 1
        if depth == 0:
            end = start + m.end()
            return body[:end] + "\n" + LEADER_SLOT + body[end:]
    return LEADER_SLOT + body


def page(lang, title, desc, route, body, ld_extra=""):
    body = _leader_below_hero(body)
    if route:
        ld_extra = ld_extra + breadcrumb_ld(lang, strip_tags(title).split(" | ")[0], route)
    html = head(lang, title, desc, route, ld_extra) + body
    if route == "" and lang == "en":
        html += directory()
    return html + foot(lang)


# ------------------------------------------------------------ home
def home_page(lang):
    S = STR[lang]
    E = ENGINE[lang]
    Q = QUICK[lang]
    X = HOME_EXTRA[lang]
    P = PROGRESS[lang]
    tiles = "".join(
        f'<a class="table-tile" href="/{lang}/table/{n}/"><span class="tt-num">{n}</span>'
        f'<span class="tt-name">{S["table_name"].format(n=n)}</span></a>' for n in TABLES)
    faqs = HOME_FAQS[lang]
    faq_html = "".join(f"<h3>{q}</h3><p>{a}</p>" for q, a in faqs)
    B = HOME_BAND[lang]
    clock_svg = ('<svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
                 'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
                 '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2.5h6"/></svg>')
    body = f"""
<section class="band hero-band">
  <div class="band-in">
  <p class="eyebrow eyebrow-light">{S['tagline']}</p>
  <h1>{S['hero_h1']}</h1>
  <p class="lede">{S['hero_lede']}</p>
  <div class="btn-row"><a class="btn btn-light" href="/{lang}/practice/">{S['practice_cta']}</a>
  <a class="btn btn-outline-light" href="/{lang}/chart/">{S['chart_cta']}</a></div>
  <div class="proof-row">
    <div class="stat"><span class="stat-num">20</span><span class="stat-label">{B['stat_tables']}</span></div>
    <div class="stat"><span class="stat-num">4</span><span class="stat-label">{B['stat_modes']}</span></div>
    <div class="stat"><span class="stat-num">5</span><span class="stat-label">{B['stat_langs']}</span></div>
  </div>
  <div class="quiz-box quick-box" id="quick-box">
    <h2 class="quick-h">{Q['heading']}</h2>
    <p class="small">{Q['lede']}</p>
    <div class="q-text" id="qq-text"></div>
    <div class="q-answer-row">
      <input id="qq-input" type="number" inputmode="numeric" placeholder="{E['your_answer']}" aria-label="{E['your_answer']}">
      <button class="btn" id="qq-check" type="button">{E['check']}</button>
      <button class="btn ghost" id="qq-new" type="button">{Q['new_q']}</button>
    </div>
    <div class="q-feedback" id="qq-feedback" aria-live="polite"></div>
    <p class="small" id="qq-score"></p>
    <p><a href="/{lang}/practice/">{Q['full_practice']}</a></p>
  </div>
  </div>
</section>
<section id="tables" class="home-tables">
  <p class="eyebrow">{S['nav_tables']}</p>
  <h2>{S['tables_heading']}</h2>
  <p>{S['tables_lede']}</p>
  <div class="table-grid">{tiles}</div>
</section>
<div class="ad-slot" data-slot="home-after-tables"></div>
<section class="band band-tint">
  <div class="band-in section">
  <div class="note-box outcome-box">
    <h2>{X['outcome_h']}</h2>
    <p>{X['outcome_p']}</p>
    <p><strong>{X['limit_label']}</strong> {X['limit_p']}</p>
  </div>
  <div class="speed-banner">
    <h2>{clock_svg} {X['speed_h']}</h2>
    <p>{X['speed_p']}</p>
    <p><a class="btn" href="/{lang}/practice/?mode=speed">{X['speed_cta']}</a></p>
  </div>
  </div>
</section>
<section>
  <h2>{P['heading']}</h2>
  <div data-ttw-progress-summary></div>
  <p><a href="/{lang}/practice/#progress">{P['view_link']}</a></p>
  <div data-ttw-ladder></div>
  <p class="eyebrow">{S['nav_practice']}</p>
  <h2>{S['practice_heading']}</h2>
  <p>{S['practice_lede']}</p>
  <p><a class="btn" href="/{lang}/practice/">{S['practice_cta']}</a></p>
  <h2>{S['chart_heading']}</h2>
  <p>{S['chart_lede']}</p>
  <p><a class="btn ghost" href="/{lang}/chart/">{S['chart_cta']}</a></p>
  <h2>{S['faq_heading']}</h2>
  {faq_html}
</section>
<section class="band closing-band">
  <div class="band-in">
  <p class="eyebrow eyebrow-light">{S['tagline']}</p>
  <h2>{B['close_h']}</h2>
  <p class="closing-lede">{B['close_p']}</p>
  <p><a class="btn btn-light" href="/{lang}/practice/">{S['practice_cta']}</a></p>
  <p class="fine">{B['close_fine']}</p>
  </div>
</section>
<script>window.TT_STRINGS = {json.dumps(E, ensure_ascii=False)}; window.TT_QUICK_STRINGS = {json.dumps(Q, ensure_ascii=False)}; window.TT_PROGRESS_STRINGS = {json.dumps(P, ensure_ascii=False)}; window.TT_LADDER_STRINGS = {json.dumps(LADDER[lang], ensure_ascii=False)};</script>
<script src="/assets/js/quiz.js" defer></script>
<script src="/assets/js/progress.js" defer></script>
<script src="/assets/js/ladder.js" defer></script>
<script src="/assets/js/quick.js" defer></script>"""
    title = strip_tags(S["hero_h1"]).replace("—", "—") + f" | {BRAND}"
    return page(lang, title, S["meta_home"], "", body, faq_ld(faqs))


# ------------------------------------------------------------ table pages
def table_page(lang, n):
    S = STR[lang]
    name = S["table_name"].format(n=n)
    rows = ""
    for k in range(1, 13):
        cls = ' class="hl"' if k == n else ""
        rows += f'<tr{cls}><td>{n} × {k}</td><td class="eq">= {n * k}</td></tr>'
    ext_rows = ""
    for k in range(13, 21):
        cls = ' class="hl"' if k == n else ""
        ext_rows += f'<tr{cls}><td>{n} × {k}</td><td class="eq">= {n * k}</td></tr>'
    mults = ", ".join(str(n * k) for k in range(1, 13))
    t = trick(lang, n)
    faqs = [
        (S["q_multiples"].format(n=n), S["a_multiples"].format(n=n, list=mults)),
        (S["q_memorise"].format(n=n), t),
        (S["q_12"].format(n=n), S["a_12"].format(n=n, r=n * 12)),
    ]
    faq_html = "".join(f"<h3>{q}</h3><p>{a}</p>" for q, a in faqs)
    prev_link = f'<a href="/{lang}/table/{n - 1}/">{S["prev_label"]}</a>' if n > 1 else f'<a href="/{lang}/">{S["all_tables"]}</a>'
    next_link = f'<a href="/{lang}/table/{n + 1}/">{S["next_label"]}</a>' if n < 20 else f'<a href="/{lang}/chart/">{S["nav_chart"]} →</a>'
    bulb_svg = ('<svg class="h-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
                'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
                '<path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.3 2.2h4.6c.2-.9.6-1.6 1.3-2.2A6 6 0 0 0 12 3z"/>'
                '<path d="M9.5 21h5M10 17.5h4"/></svg>')
    body = f"""
<section class="band page-band">
  <div class="band-in">
  <p class="eyebrow">{S['nav_tables']}</p>
  <h1>{name}</h1>
  <p class="lede">{S['full_heading'].format(n=n)} — ×1 to ×12, then ×13 to ×20 for anyone who wants to go further.</p>
  </div>
</section>
<section>
  <div class="table-card"><table>{rows}</table></div>
  <div class="ad-slot" data-slot="table-after-grid"></div>
  <div class="trick-box"><h2>{bulb_svg} {S['trick_heading'].format(n=n)}</h2><p>{t}</p></div>
  <div class="btn-row">
    <a class="btn" href="/{lang}/practice/?t={n}">{S['practice_this'].format(n=n)}</a>
    <button class="btn ghost" onclick="window.print()">{S['print_btn']}</button>
  </div>
  <h2>{S['ext_heading'].format(n=n)}</h2>
  <div class="table-card ext-table"><table>{ext_rows}</table></div>
  <h2>{S['faq_heading']}</h2>
  {faq_html}
  <div class="prev-next">{prev_link}{next_link}</div>
</section>"""
    return page(lang, f"{name} | {BRAND}", S["meta_table"].format(n=n), f"table/{n}/", body, faq_ld(faqs))


# ------------------------------------------------------------ practice page
def practice_page(lang):
    S = STR[lang]
    E = ENGINE[lang]
    T = TEACHER[lang]
    table_opts = "".join(f'<option value="{n}">{S["table_name"].format(n=n)}</option>' for n in TABLES)
    strings_js = json.dumps(E, ensure_ascii=False)
    body = f"""
<section class="band page-band">
  <div class="band-in">
  <p class="eyebrow">{S['nav_practice']}</p>
  <h1>{S['practice_h1']}</h1>
  <p class="lede">{S['practice_intro']}</p>
  </div>
</section>
<section>
<div class="quiz-box" id="quiz">
  <div class="q-controls">
    <label><span>{S['nav_practice']}</span>
      <select id="q-mode">
        <option value="drill">{E['mode_drill']}</option>
        <option value="mixed">{E['mode_mixed']}</option>
        <option value="speed">{E['mode_speed']}</option>
        <option value="reverse">{E['mode_reverse']}</option>
      </select>
    </label>
    <label id="q-table-row"><span>{E['choose_table']}</span>
      <select id="q-table">{table_opts}</select>
    </label>
    <label id="q-range-row" style="display:none"><span>{E['range_label']}</span>
      <select id="q-range"><option value="12">{E['range_12']}</option><option value="20">{E['range_20']}</option></select>
    </label>
    <button class="btn" id="q-start">{E['start']}</button>
  </div>
  <div id="q-stage" style="display:none">
    <div class="q-stats">
      <span>{E['score']}: <b id="q-score">0</b></span>
      <span>{E['answered']}: <b id="q-answered">0</b></span>
      <span>{E['streak']}: <b id="q-streak">0</b></span>
      <span>{E['best']}: <b id="q-best">0</b></span>
      <span id="q-time-row" style="display:none">{E['time']}: <b id="q-time">60</b>{E['seconds']}</span>
    </div>
    <div class="q-text" id="q-text"></div>
    <div class="q-hint" id="q-hint"></div>
    <div class="q-answer-row">
      <input id="q-input" type="number" inputmode="numeric" placeholder="{E['your_answer']}" aria-label="{E['your_answer']}">
      <button class="btn" id="q-check">{E['check']}</button>
    </div>
    <div class="q-feedback" id="q-feedback" aria-live="polite"></div>
  </div>
  <div class="q-finish" id="q-finish" style="display:none">
    <p class="big" id="q-finish-title">{E['finished_title']}</p>
    <p id="q-finish-text"></p>
    <p class="small" id="q-finish-best"></p>
    <button class="btn" id="q-again">{E['play_again']}</button>
  </div>
  <p class="small">{E['saved_note']}</p>
</div>
</section>
<div class="ad-slot" data-slot="practice-after"></div>
<section id="ladder">
  <div data-ttw-ladder></div>
</section>
<section id="teacher">
  <h2>{T['heading']}</h2>
  <p class="lede">{T['lede']}</p>
  <div class="quiz-box teacher-box">
    <div class="q-controls">
      <label><span>{E['range_label']}</span>
        <select id="t-range"><option value="12">{E['range_12']}</option><option value="20">{E['range_20']}</option></select>
      </label>
    </div>
    <div class="btn-row">
      <button class="btn" id="t-start" type="button">{T['start']}</button>
      <button class="btn ghost" id="t-sheet" type="button">{T['sheet_btn']}</button>
    </div>
    <p class="small">{T['hint']}</p>
    <p class="small">{T['no_data']}</p>
  </div>
</section>
<div class="projector" id="projector" hidden>
  <div class="pj-count" id="pj-count"></div>
  <div class="pj-text" id="pj-text"></div>
  <div class="pj-answer" id="pj-answer"></div>
  <div class="pj-controls">
    <button class="btn ghost" id="pj-show" type="button">{T['show_answer']}</button>
    <button class="btn" id="pj-next" type="button">{T['next']}</button>
    <button class="btn ghost" id="pj-exit" type="button">{T['exit']}</button>
  </div>
</div>
<section id="progress">
  <div data-ttw-progress></div>
</section>
<script>window.TT_STRINGS = {strings_js}; window.TT_PROGRESS_STRINGS = {json.dumps(PROGRESS[lang], ensure_ascii=False)}; window.TT_LADDER_STRINGS = {json.dumps(LADDER[lang], ensure_ascii=False)}; window.TT_TEACHER_STRINGS = {json.dumps(T, ensure_ascii=False)};</script>
<script src="/assets/js/progress.js" defer></script>
<script src="/assets/js/quiz.js" defer></script>
<script src="/assets/js/ladder.js" defer></script>
<script src="/assets/js/teacher.js" defer></script>"""
    return page(lang, f"{strip_tags(S['practice_h1'])} | {BRAND}", S["meta_practice"], "practice/", body)


# ------------------------------------------------------------ chart page
def grid_html(n):
    head_row = "<tr><th>×</th>" + "".join(f"<th>{c}</th>" for c in range(1, n + 1)) + "</tr>"
    rows = ""
    for r in range(1, n + 1):
        cells = "".join(f'<td class="diag">{r * c}</td>' if r == c else f"<td>{r * c}</td>" for c in range(1, n + 1))
        rows += f"<tr><th>{r}</th>{cells}</tr>"
    return f'<div class="grid-scroll"><table class="mult-grid"><thead>{head_row}</thead><tbody>{rows}</tbody></table></div>'


def chart_page(lang):
    S = STR[lang]
    body = f"""
<section class="band page-band">
  <div class="band-in">
  <p class="eyebrow">{S['nav_chart']}</p>
  <h1>{S['chart_page_h1']}</h1>
  <p class="lede">{S['chart_page_lede']}</p>
  <div class="btn-row"><button class="btn" onclick="window.print()">{S['print_chart_btn']}</button></div>
  </div>
</section>
<section>
  <h2>{S['grid12']}</h2>
  {grid_html(12)}
  <h2>{S['grid20']}</h2>
  {grid_html(20)}
</section>
<div class="ad-slot no-print" data-slot="chart-after"></div>"""
    return page(lang, f"{S['grid12']} & {S['grid20']} | {BRAND}", S["meta_chart"], "chart/", body)


# ------------------------------------------------------------ about / privacy
def about_page(lang):
    S = STR[lang]
    paras = "".join(f"<p>{p}</p>" for p in ABOUT[lang])
    body = f"""
<section class="band page-band">
  <div class="band-in">
  <p class="eyebrow">{S['nav_about']}</p>
  <h1>{S['about_h1']}</h1>
  </div>
</section>
<section>{paras}
<p><a href="/{lang}/practice/">{S['practice_cta']}</a></p>
</section>"""
    return page(lang, f"{S['foot_links_about']} | {BRAND}", S["meta_home"], "about/", body)


def privacy_page(lang):
    S = STR[lang]
    body = f"""
<section class="band page-band">
  <div class="band-in">
  <p class="eyebrow">{S['foot_links_privacy']}</p>
  <h1>{S['foot_links_privacy']}</h1>
  </div>
</section>
<section><p>{PRIVACY[lang]}</p></section>"""
    return page(lang, f"{S['foot_links_privacy']} | {BRAND}", S["meta_home"], "privacy/", body)


# ------------------------------------------------------------ root chooser
def root_page():
    cards = ""
    for m in LANGS:
        S = STR[m]
        cards += (f'<a class="lang-card" href="/{m}/" hreflang="{S["html_lang"]}">'
                  f'<span class="lc-name">{S["own_name"]}</span>'
                  f'<span class="lc-tag">{S["tagline"]}</span></a>')
    alts = "".join(f'<link rel="alternate" hreflang="{STR[m]["html_lang"]}" href="{BASE}/{m}/">\n' for m in LANGS)
    alts += f'<link rel="alternate" hreflang="x-default" href="{BASE}/">\n'
    ld = {"@context": "https://schema.org", "@type": "WebSite", "name": BRAND, "url": BASE + "/"}
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{BRAND} — Times Tables in 5 Languages</title>
<meta name="description" content="Learn the times tables from 1 to 20 — full tables, tricks, timed practice and printable charts — in English, Portuguese, Spanish, Indonesian and French.">
<link rel="canonical" href="{BASE}/">
<meta name="google-site-verification" content="4cG-Xgdo_r61ClE7yeh8MrbAPYSqcxFUXi9z2Y-alfo">
<meta name="msvalidate.01" content="1E87C6B7FD19545AFC1FB12AB9DDC39A">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{BRAND}">
<meta property="og:title" content="{BRAND} — Times Tables in 5 Languages">
<meta property="og:description" content="Every times table from 1 to 20, with tricks, a timed practice game and free printable charts — in 5 languages.">
<meta property="og:url" content="{BASE}/">
<meta property="og:image" content="{BASE}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/icon-192.png">
<link rel="icon" type="image/png" sizes="512x512" href="/assets/icon-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css">
{alts}<script type="application/ld+json">{json.dumps(ld)}</script>
</head>
<body>
<header class="site-header">
  <div class="header-in wrap">
    <a class="logo" href="/"><img class="logo-mark" src="/assets/logo.svg" alt="" width="34" height="34">Times<span class="logo-accent">Tables</span>World</a>
  </div>
</header>
<main class="wrap">
<section class="band hero-band">
  <div class="band-in">
  <p class="eyebrow eyebrow-light">{STR['en']['tagline']}</p>
  <h1>Times Tables <span>World</span>.</h1>
  <p class="lede">Every multiplication table from 1 to 20 — the full table, the trick that makes it stick, a timed practice game and free printable charts. Choose your language:</p>
  </div>
</section>
<section class="section">
  <div class="lang-cards">{cards}</div>
</section>
<section class="band closing-band">
  <div class="band-in">
  <p class="eyebrow eyebrow-light">{STR['en']['tagline']}</p>
  <h2>Pick a table. Start today.</h2>
  <p class="closing-lede">Every table from 1 to 20 is free — the full table, the trick that makes it stick, and practice that keeps your best streak on this device.</p>
  <p class="fine">Free forever: no sign-up, no downloads, no paywall.</p>
  </div>
</section>
</main>
<footer class="site-footer">
  <div class="wrap">
  <p><strong>{BRAND}</strong> — free multiplication tables, tricks, practice and printable charts in 5 languages. Part of the WebMint fleet of free tools.</p>
  </div>
</footer>
</body>
</html>
"""


PAGES = {}


def build():
    PAGES["index.html"] = root_page()
    for lang in LANGS:
        PAGES[f"{lang}/index.html"] = home_page(lang)
        for n in TABLES:
            PAGES[f"{lang}/table/{n}/index.html"] = table_page(lang, n)
        PAGES[f"{lang}/practice/index.html"] = practice_page(lang)
        PAGES[f"{lang}/chart/index.html"] = chart_page(lang)
        PAGES[f"{lang}/about/index.html"] = about_page(lang)
        PAGES[f"{lang}/privacy/index.html"] = privacy_page(lang)
    PAGES["404.html"] = head("en", "Page not found | Times Tables World",
                             "That page does not exist.", "", noindex=True).replace(
        f'<link rel="canonical" href="{BASE}/en/">', "") + """
<section class="band page-band"><div class="band-in"><h1>That page has <span>multiplied away</span></h1>
<p class="lede">The page you asked for does not exist. Start again from <a href="/en/">the English home page</a> — or pick your language: <a href="/pt/">Português</a> · <a href="/es/">Español</a> · <a href="/id/">Bahasa Indonesia</a> · <a href="/fr/">Français</a>.</p></div></section>
""" + foot("en")

    for rel, html in PAGES.items():
        dest = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest, "w") as fh:
            fh.write(html)

    # sitemap with hreflang alternates
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
          'xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    def url_block(loc, route, pr):
        alts = "".join(
            f'<xhtml:link rel="alternate" hreflang="{STR[m]["html_lang"]}" href="{BASE}/{m}/{route}"/>'
            for m in LANGS)
        alts += f'<xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/en/{route}"/>'
        return f"<url><loc>{loc}</loc>{alts}<priority>{pr}</priority></url>"
    sm.append(f'<url><loc>{BASE}/</loc><priority>0.8</priority></url>')
    for route in ROUTES:
        for m in LANGS:
            pr = "1.0" if route == "" else ("0.9" if route.startswith("table/") else "0.7")
            sm.append(url_block(f"{BASE}/{m}/{route}", route, pr))
    sm.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w") as fh:
        fh.write("\n".join(sm))
    with open(os.path.join(ROOT, "robots.txt"), "w") as fh:
        fh.write(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n")
    with open(os.path.join(ROOT, INDEXNOW_KEY + ".txt"), "w") as fh:
        fh.write(INDEXNOW_KEY)
    n_urls = 1 + len(ROUTES) * len(LANGS)
    print(f"Built {len(PAGES)} pages, {n_urls} sitemap URLs, {len(LANGS)} languages, tables 1-20.")


if __name__ == "__main__":
    build()
