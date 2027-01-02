# Daily improvements

Agreed with Arthur on 25 December 2026. Claude does a small step every day and finishes **about one country a week**. This replaces the earlier daily routine by another AI. **Nothing goes live until Arthur says yes.**

Read `AGENTS.md` first, especially "Adding or refining a country on the globe".

## Where the work lives

One branch per country, `daily/<country>`, in the copy `alfred-agent-a/timeline-work`. The log at the bottom of this file, on that branch, says where things stand. Each day:

1. Fetch both repos. Take the newest unfinished `daily/*` branch and merge the real repo's `main` into it.
2. Read the log. Do the next step below, one step a day, or two if they are small. If a step turns out big, do part of it properly.
3. Add a dated line to the log: what was done, what is next, anything uncertain. Commit and push, even if the day's work is unfinished.

## The steps for a country

1. **Look.** Run `scripts/country-gaps.mjs` for about eight years and take "before" pictures with `scripts/globe-shots.py`. Write down the real gaps, what is drawn twice, and anything wrong. Choose at most a dozen states; the globe should stay easy to read.
2. **Look things up.** Dates, names and extents for each state, with the page used. Don't rely on general knowledge. Mark what the sources disagree on.
3. **Draw** the states before 1501.
4. **Draw** what is missing from 1501 to 1814, and fix what was wrong. Add cities if some are missing.
5. **Timeline.** Check the country's entries in `data/countries`: missing turning points, thin descriptions, missing sources.
6. **Test.** `npm run build` must pass. Then look at the globe in every period, on a desktop and a phone size, and take "after" pictures.
7. **Ask.** Show Arthur the pictures with a short, plain summary, what is still rough, and ask whether to publish. Then stop work on that country.

While waiting for his answer, start the next country on a new branch from `main`. Never have more than two countries waiting; if two are, do nothing that day and say nothing.

## After a yes

Open the pull request from the copy, merge, wait for the deploy, check the live site, and tell him. If the run can't open it (it needs a browser signed in as `alfred-agent-a`), it gives him the link to do it himself.

## Order

Italy, Spain, Portugal, Brazil, then the biggest gaps that `country-gaps.mjs` finds.

## Log

### Italy

- **25 Dec 2026:** first look. Share of Italy with no state drawn: 700 100%, 900 97%, 1100 62%, 1300 90%, 1450 90%, 1510 44%, 1650 39%, 1810 17%. Drawn twice: Venice under the Holy Roman Empire in 1100, Venice and the Papal States in 1510 (Romagna), and the **Ottoman Empire over Sicily and the south in 1650, which is wrong**. After 1501 there is no Savoy/Piedmont, Milan, Genoa, Trent or Sardinia, and Tuscany starts late. Next: finish step 1 (before pictures and the list of states).
- **26 Dec 2026:** step 1 finished, step 2 about half done; no shape changed yet. Notes, the list of twelve states and the before pictures are in `docs/daily/italy.md`. New since the first look: Italy is completely blank in 45–31 BCE, 399–564 and 631–744, and Venice's rough shape is wrong in every period. Looked up: states 1–7, up to 1139. Next: look up states 8–12 (Naples, Sicily and Sardinia, Papal States, Venice, Milan and Savoy, Florence and Genoa), then start drawing 1–4. Uncertain: whether the Goths held Sicily and Sardinia, when Byzantine Sardinia ended, and how much of Apulia the Byzantines regained and when. The build passes.
- **27 Dec 2026:** step 2 finished; no shape changed yet. States 8–12 looked up (20 lookups), dates and pages in `docs/daily/italy.md`. Three more mistakes found on the globe: Genoa is part of Sardinia from 1720 instead of 1815, Savoy is drawn twice from 1720, and Nice is French from 1481 although it was Savoy's. Next: step 3, drawing states 1–4 (Rome's end, Goths, Lombards, Benevento, Byzantine Italy) in a new `src/globe-pack-italy.js`, following the Germany pack. Uncertain: the dates listed under "Still open" in the notes, to look up when each shape is drawn. The build was not run, because only notes changed.
- **28 Dec 2026:** step 3, first half: states 1–6 drawn in the new `src/globe-pack-italy.js`, from modern provinces (`scripts/build-italy-pieces.mjs` makes the pieces). New on the globe: the last western emperors, Odoacer and the Goths, Byzantine Italy, the Lombards and the Kingdom of Italy to 979, Benevento, and Muslim Sicily. Italy is no longer blank in 45–31 BCE, 399–564 and 631–744; nothing of these overlaps. Also fixed: the Franks no longer cover Lombard land before 774, and Venice is only its lagoon before 1339. 19 lookups. The build passes and the globe was checked in pictures for 440–1200. Next: states 7–9 (Normans and the Kingdom of Sicily, Naples, Sardinia, Papal States from 756) and the empire's north 980–1250, then Venice, Milan, Savoy, Florence and Genoa to 1500. Uncertain: see "Decisions made when drawing" in the notes. The phone size has not been checked yet (step 6).
- **29 Dec 2026:** step 3, second half begun: states 7–9 and the empire's north drawn (Normans, Kingdom of Sicily, Naples, Papal States, Sardinia, Kingdom of Italy to 1250). No part of Italy is blank or drawn twice in the years sampled from 760 to 1249. Venice no longer covers Romagna. 20 lookups, half of them refused or redirected. The build passes and the globe was checked in pictures for 800–1503 on a desktop size. Next: finish step 3 for 1251–1500 with Venice from real districts, Milan, Savoy, Florence and Genoa (split the pieces NOR and VNT in `scripts/build-italy-pieces.mjs`). Uncertain: see "Decisions made when drawing (29 December)" in the notes, above all who held Ravenna 962–1278 and when Abruzzo became Norman. Tip: the first run after a shape change takes about three minutes before printing anything; run it in the background.
- **30 Dec 2026:** step 3 finished: the north from 1251 to 1500. New: Milan, Florence, Genoa, and one shape for the small city-states that nobody else held (Verona, Padua, Pisa, Mantua, Modena, Siena, Trent and others). Venice is redrawn from real districts from 796 to 1797, so Bergamo, Brescia, Vicenza and Udine are right, also after 1500. Savoy now reaches Aosta (1032), Turin (1280), Biella, Cuneo and Vercelli, to 1719. In the years sampled from 780 to 1500 nothing is drawn twice and only Bolzano is blank (from 1251). 20 lookups. The build passes and the globe was checked in pictures for 1100–1650 on a desktop size. Next: step 4, 1501–1814: Milan, Genoa, Florence before 1532, Trent, Mantua and Sardinia are blank there; the Ottomans still lie over Calabria (1600, 1700); Savoy, Nice and Genoa are wrong from 1720; match the colours of Naples, the Papal States, Tuscany and Savoy with the nations layer. Uncertain: see "Decisions made when drawing (30 December)" in the notes, above all the years Milan took Brescia, Parma, Pavia and Novara.
- **1 Jan 2027** (no run on 31 December)**:** step 4, 1501–1814 drawn. New: Milan to 1796, Genoa, Mantua, Siena, Trent, Asti, papal Parma, South Tyrol (from 1251) with Gorizia, Sardinia 1501–1719, and the Napoleonic years (Cisalpine Republic to Kingdom of Italy, Austrian Venetia, French Piedmont, the shrinking Papal States). Corrected: the Ottomans no longer lie over Calabria, Genoa is no longer part of Sardinia before 1815, Savoy is drawn once from 1720 and follows its kings to Sardinia, Siena joins Florence in 1555 instead of 1532. Savoy, Tuscany, Naples and the Papal States keep one colour across 1501 and 1815. Nothing is blank or drawn twice in the years sampled from 1300 to 1815. 20 lookups. The build passes and the globe was checked in pictures for 1450–1815 on a desktop size. Next: finish step 4 with Nice (Savoy's from 1388 to 1792, still drawn as French from 1481: cut it out of Provence in the France pack) and the cities, then step 5, the timeline entries. Uncertain: see "Decisions made when drawing (1 January)" in the notes, above all the years for Asti, Alessandria and Novara.
- **2 Jan 2027:** step 4 finished. Nice is Savoy's from 1388 to 1792 and no longer French in those years; seven cities added (Verona, Pavia, Ferrara, Siena, Benevento, Bari, Cagliari) with their older names. 20 lookups, 12 of them searches that gave only links. The build passes, no year is drawn twice, and the globe was checked in pictures for 750 and 1380–1793 on a desktop size. Next: step 5, the timeline entries in `data/countries/italy.json` (28 now): look for missing turning points such as Sicily and Naples from 1282, Milan under the Visconti and Sforza, and the House of Savoy. Then step 6, including the phone size, `ROADMAP.md`, and a faint triangle of darker shading seen inside France (1700) and Sardinia (1792) in close-up: check whether the live site has it too. Uncertain: see "Decisions made when drawing (2 January)" in the notes, above all when Barcelonnette became French and Tende became Savoy's.
