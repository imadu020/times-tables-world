# Times Tables World

One multiplication engine in five languages — English, Portuguese (BR), Spanish, Indonesian and French — built as halal Top-10 site #2 (7 Dec 2026). Every times table from 1 to 20 gets a page per language with the full table, an original pattern trick, instant practice and a printable chart, plus a four-mode practice engine (drill / mixed / 60-second speed test / reverse) and printable multiplication grids (1–12 and 1–20, incl. tabela pitagórica / table de Pythagore naming per language).

- **Colour:** hard sky blue `#00B0FF` (dark variant `#0081CB`) on pure white — not used by any other fleet site.
- **Build:** `python3 build.py` → 127 pages (root language chooser + 25 pages × 5 languages + 404), sitemap with hreflang alternates (126 URLs).
- **Engine test:** `node tests/quiz-test.mjs` → 19 checks (answer checking, drill/mixed/reverse generation, streak machine, timer).
- **Data:** all localisation lives in `data_i18n.py` (UI strings, per-table tricks 1–12 per language + decomposition template for 13–20, home FAQs, about/privacy, engine strings).
- **BASE** in build.py assumes the Pages project name `times-tables-world` — confirm at Pages creation; if the name differs, update BASE and rebuild before pushing.
- **Ads:** fleet slot structure in `assets/js/ads.js` (page-top 728×90, page-bottom 300×250 + Native), keys empty until Adsterra registration. NO popunder, NO social bar. Family-safe categories only.
- Launch chain still owed: see `CHAIN_OWED.md`.

- Parent guides: [Learn times tables in this order](https://times-tables-world.pages.dev/en/learn-times-tables-in-order/) · [The 6 hardest times table facts drill](https://times-tables-world.pages.dev/en/hardest-times-tables-facts/)
