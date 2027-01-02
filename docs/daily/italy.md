# Italy: working notes

The "before" pictures are in `italy-before.webp` (700, 900, 1100 / 1300, 1450, 1510 / 1650, 1760, 1810), taken from the branch when it was still the same as the live site. Take the "after" ones with
`python3 scripts/globe-shots.py out.png 700,900,1100,1300,1450,1510,1650,1760,1810 '42,12.5,0.25'`.

## What the globe draws now (sampled every year from 500 BCE to 1822 at 21 places)

| Years | What is wrong |
|---|---|
| 311–265 BCE | Tuscany is drawn twice (Etruscans and Roman Republic). |
| 45–31 BCE | **Nothing at all**: the Republic's shape ends in 46 BCE and the Empire's starts in 30 BCE (6 or 17 CE in the Alps). |
| 399–564 | **Nothing at all.** The Roman Empire's shape stops in 398, although its own key years go to 476. No Odoacer or Ostrogoths. |
| 565–630 | The Byzantines cover almost the whole mainland, though the Lombards came in 568. Eastern Sicily and Sardinia are blank. |
| 631–744 | **Nothing at all.** No Lombards, no Byzantine Ravenna, Rome or south. |
| 745–843 | The Franks appear over Bergamo and Bolzano from 745 and over Milan in 787, instead of 774. The south stays blank. |
| 843–1049 | Only a rough Venice, and the Empire in the Alps from 980. |
| 1050–1250 | The Empire and Venice overlap in Veneto, Friuli and Romagna. The south and the islands are blank. |
| 1251–1500 | Only Venice, which wrongly covers Bologna and Ravenna and never has Bergamo or Brescia. |
| 1501–1642 | Venice and the Papal States overlap in Romagna. Bologna is in both until 1606, Ravenna until 1642. |
| 1501–1719 | No Piedmont, Milan, Genoa, Trent or Sardinia. Tuscany starts in 1532, Naples in 1504. |
| 1625–1759 | **The Ottoman Empire lies over Calabria**, which is wrong. |
| 1607/1643–1814 | Vicenza is blank from 1607 and Udine from 1643: Venice's rough shape shrinks more than a century and a half too soon. Milan is blank until 1815. |

The cause for Venice is four rough boxes in `globe-overlays-source.js`. It should be redrawn from real districts.

## States to draw (twelve; a proposal, to be adjusted when drawn)

Ticked = looked up on 26 December (1–7) or 27 December 2026 (8–12).

- [x] 1. **Roman Empire to 476**, then **Odoacer** 476–493 and the **Ostrogothic Kingdom** 493–553. The page's own header gives other dates for the kingdom (508–534); its text gives 493–553. Odoacer took Sicily in 477. Whether to give Sicily and Sardinia to the Goths is still open: the page says neither.
- [x] 2. **Kingdom of the Lombards** 568–774 (Pavia fell in 572, Liguria was taken in 643, Ravenna in 751), including Spoleto.
- [x] 3. **Benevento** from the 570s (571 or 577; some say later): duchy to 774, then principality. It ended in stages: Salerno fell in 1076–77, and Capua, the last Lombard state, in 1098.
- [x] 4. **Byzantine Italy** after 568: Ravenna to 751, Rome, Naples, Calabria, southern Apulia, Sicily, Sardinia. The Lombards never ruled Latium, Sardinia, Sicily, Calabria, Naples, Venice or southern Apulia. Bari fell in April 1071. Dates for Sardinia and for the regained parts of Apulia are still missing.
- [x] 5. **Kingdom of Italy** 774–961: Frankish from 774, in Middle Francia from 843, rival kings from 888, Otto I from 961–62. Then the Holy Roman Empire, as now, to 1250. Venice was outside it.
- [x] 6. **Emirate of Sicily** from 831 (the conquest began in 827, Syracuse fell in 878, Taormina in 902, Rometta about 965). Normans from 1061; Palermo January 1072, Noto February 1091. The page ends the emirate in 1061 but the conquest in 1091. Show the island passing over about 1072.
- [x] 7. **Normans**, then the **Kingdom of Sicily** from Christmas Day 1130 (Naples joined in 1139).
- [x] 8. **Naples** and **Sicily** apart after the Vespers of 1282 (peace of Caltabellotta, 31 August 1302). Naples: Anjou to 1442, Aragon 1442–1458, its own kings 1458–1501, France and Aragon 1501–1504, Spain from 1504, Austria (treaty 1714), Spanish conquest 1734 and Charles king from 1735, French-backed kings 1806–1815, Two Sicilies from December 1816. **Sardinia**: Aragon from 1324, but only Cagliari and Alghero from 1368 to 1388 and again 1392–1409, the rest under **Arborea**; Arborea's last lands bought in 1420, Castelsardo in 1448. Austria from 1708, Spain again 1717–1720, Savoy from 1720.
- [x] 9. **Papal States**: founded on Pepin's gift of 754–756 (the old Exarchate). In effect independent only from about 1300; many cities, Bologna and Rimini among them, were then held by local lords in the pope's name. Ferrara was taken back in 1598, Urbino in 1631, Castro in 1649 (greatest extent). Bologna, Ferrara and Ravenna were lost in 1796–97, the Marche on 2 April 1808, Rome on 17 May 1809; restored 1814–15. Benevento and Pontecorvo were papal enclaves inside Naples (listed for 1649; look up from when).
- [x] 10. **Venice**: Treviso 1339, lost in 1381. Padua and Verona held by 1410 (war of Padua 1404–1405). Friuli 1420. Bergamo and Brescia confirmed in 1454, with the Adda as border; Ravenna held in 1454. Rovigo 1484. Cremona 1499. Most of the mainland lost and won back in 1509 and after. Ended in 1797, so Vicenza and Udine must stay to 1797.
- [x] 11. **Milan**: duchy from 1395 (Visconti lords before). Republic 1447–1450, Sforza from 1450, France 1499–1512, Swiss-backed Sforza 1512–1515, France 1515–1521, Sforza to 1535, then Habsburg: Spain, and Austria from 1707 (treaty 1714). French in 1796, Cisalpine Republic 1797. Gian Galeazzo's conquests of 1387–1402 (Verona, Padua, Pisa, Siena, Perugia, Bologna) were too short-lived to draw. **Savoy south of the Alps**: Aosta 1024, Susa 1045, Piedmont without Turin 1191–1235, Ivrea 1248, Nice 1388, duchy 1416, principality of Piedmont 1424, Vercelli 1427. French occupation 1536–1559. Saluzzo 1601.
- [x] 12. **Florence**: Arezzo 1384, Pisa 1405–06, Livorno 1421, Siena 1555. Medici hereditary rulers from 1530. Kingdom of Etruria 1801, French from 1807, restored 1814. Lucca always separate. **Genoa**: republic from 1099, all Liguria by the late 1100s; often under Milan or France 1396–1528, independent from 1528, Ligurian Republic 14 June 1797, French 1805, to Sardinia 1815.

### Still open from this list

- Not found on the pages read: the years for Vicenza, Belluno, Feltre and Crema (Venice), when Venice gained and lost Ravenna, when Venice got Treviso back, when Turin joined Savoy, and when Milan lost Parma and Piacenza for good (the pope annexed them in 1512; a duchy of their own from 1545). Look each up when drawing it.
- The sources disagree on when Savoy's capital moved to Turin (1536 or 1562), and on whether Aragon held all Sardinia from 1410 or 1420. Use 1420.
- One page says that Venice won Verona back from France in 1509. Check this before drawing it; small wartime changes are best left out.
- The page summaries were made by a tool, not read line by line. Check any date again if a shape depends on it.

### More found wrong on the globe (27 December)

- **Genoa is drawn as part of the Kingdom of Sardinia from 1720**, but only joined it in 1815.
- **Savoy is drawn twice from 1720 to 1791** (France pack and nations layer).
- **Nice is France from 1481**, though it was Savoy's from 1388, and it is drawn twice from 1720. From 1792 to 1814 Savoy and Nice are drawn as both French and Sardinian. Savoy was French (annexed 1792); look up the year for Nice.

### Decisions made when drawing (28 December)

- **Drawn:** 1–6 (Rome's end to the Kingdom of Italy and Muslim Sicily). **Blank until the next step:** Rome and Ravenna from 756 (Papal States), the centre and north 980–1049, Sardinia from 1015, the south from the 1040s–1070s (Normans).
- Estimated years, because the pages read give none: about **675** for the Lombards in Bari, Taranto, Brindisi and Cosenza (Romuald I, 662–687, took Taranto and Brindisi; the page names no year and doesn't mention Bari or Cosenza); **886** for the Byzantines back in Taranto and Cosenza ("mid-880s"); **902** for Lucania and **965** for Foggia (new themes c. 892 and c. 965); **1041** for their loss of Foggia and Lucania ("most of that province by 1040").
- Sicily stays Roman to 475, though the Vandals fought for it and ceded it to Odoacer in 476. Look up when they really held it.
- Sardinia is blank from 456 to 533. The Vandals held some coastal towns from about 456, lost them in 466 and came back between 474 and 482. There is no Vandal kingdom on the globe.
- The Goths are shown on the whole mainland until 553, although Belisarius held Naples, Rome and Ravenna for a time. Totila's hold on Sardinia in 551–552 is left out.
- Sources disagree on Liguria's fall: 643 (Lombards page, used) or 640 (Exarchate page). Naples ended in 1137 (its page) or 1139 (Norman conquest page).
- Byzantine Calabria is drawn to 1071; the Normans took it earlier. Fix it when the Normans are drawn.
- Bolzano belongs to nobody from 572 to 744. Perugia is drawn as Lombard (Spoleto), though the city was Byzantine. Aosta and Trieste are drawn with the Lombards; look them up.

Pages: https://en.wikipedia.org/wiki/Exarchate_of_Ravenna, https://en.wikipedia.org/wiki/Catepanate_of_Italy, https://en.wikipedia.org/wiki/Longobardia, https://en.wikipedia.org/wiki/Byzantine_Sardinia, https://en.wikipedia.org/wiki/Vandal_Sardinia, https://en.wikipedia.org/wiki/Kingdom_of_Odoacer, https://en.wikipedia.org/wiki/Duchy_of_Benevento, https://en.wikipedia.org/wiki/Romuald_I_of_Benevento, https://en.wikipedia.org/wiki/Duchy_of_Naples, https://en.wikipedia.org/wiki/Principality_of_Salerno, https://en.wikipedia.org/wiki/Gothic_War_(535%E2%80%93554)

### Decisions made when drawing (29 December)

- **Drawn:** 7–9 and the empire's north. Normans 1042, Kingdom of Sicily 1130, Naples and Sicily apart from 1282, Papal States from 756, Sardinia from 1015, Kingdom of Italy to 1250 in the empire's colour (the rough sketch of the empire no longer covers Italy, except Bolzano). `country-gaps.mjs` shows nothing empty and nothing drawn twice in the years sampled from 760 to 1249, and nothing twice to 1530.
- **Still blank:** Piedmont, Lombardy, Trentino, Liguria and Tuscany from 1251, the Veneto from 1251 to 1338, Rovigo from 1251 until Venice's rough shape reaches it, Sardinia 1501–1719.
- Romagna and the Pesaro–Ancona coast were cut out of Venice's rough shape in every year, which also ends the overlap with the Papal States after 1501. Venice's own hold on Ravenna still has to be drawn, with the redrawn Venice.
- Estimates: **1139** for Abruzzo (the page gives no year; a Norman county there reached the Pescara after 1061); **1015** for the Sardinian judges (founding date unknown, one page lists 1020); Catania shown from 1072, though it fell in 1081; Cosenza from 1060, with Reggio; Foggia and Lucania from 1042; Brindisi, Taranto and Lecce from 1072, with Bari.
- Ravenna is shown under the emperors 962–1277 and papal from **1278** (encyclopedia.com gives the year without detail; the Catholic Encyclopedia says that Frederick II confirmed it as papal in 1213, so this is a judgement). Spoleto and the March are papal from about **1198**. Frederick II's occupation of the 1240s is left out.
- Sicily is named for the Crown of Aragon from 1412 (Compromise of Caspe). Other pages may say 1409; not checked.
- The page on Trinacria names the coronation of 4 September 1282; both halves are split in that year.
- The Papal States and Naples change colour in 1501–1504, when the nations layer takes over. Make the colours match in step 4.

Pages: https://en.wikipedia.org/wiki/Norman_conquest_of_southern_Italy (read as the Wikiwand copy), https://en.wikipedia.org/wiki/Byzantine%E2%80%93Norman_wars (the same), https://en.wikipedia.org/wiki/Kingdom_of_Trinacria, https://en.wikipedia.org/wiki/Judicate_of_Cagliari, https://en.wikisource.org/wiki/Catholic_Encyclopedia_(1913)/States_of_the_Church, https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/states-church

### Decisions made when drawing (30 December)

- **Drawn:** 10–12 to 1500. `CITY_STATES` in the pack is worked out: everything in the north that Venice, Savoy, Milan, Florence, Genoa or the pope did not hold. A state lying inside another (Florence among the city-states) is now cut out as a hole.
- **Still blank before 1501:** Bolzano from 1251 (Tyrol; Habsburg later, look up).
- Milan: **looked up** 1277 (lordship), Bergamo 1332, Lodi, Cremona and Vercelli 1335, duchy 1395. **Estimated, not found on the pages read:** Como and Sondrio 1335, Brescia 1337, Parma and Piacenza 1346 (the page on Luchino says that he bought Parma, without a year), Pavia, Novara and Alessandria 1359 (Novara came back by the peace of June 1358, which left Pavia with Montferrat). Look these up if there is a day to spare.
- Venice: Treviso is back in **1392** (Cambridge Modern History; other books may say 1388–89). Sources disagree on Padua (17 November 1404 in the Cambridge Modern History, 1405 elsewhere); 1405 is used for Vicenza, Verona and Padua together, though Vicenza submitted in 1404. **1428** for Brescia and Bergamo is a judgement: Brescia submitted in 1427, and for Bergamo the pages only say the 1420s. Cremona 1499 to 1508: the last year is an estimate.
- Not drawn: Venetian Ravenna (before 1447 to 1509) and Crema, because their provinces are much larger than what Venice held; foreign rule over Genoa (told in its description); Pisa free of Florence from 1494 (its page didn't confirm the dates).
- Savoy: Turin 1280 is when Thomas III took it; the sources call it a "firm bridgehead" before that. Saluzzo and other small states in the province of Cuneo are drawn as Savoy's from 1382, which is too much before 1601. The French occupation of 1536–1559 is left out.
- The label "City-states of northern Italy" sits near Modena after 1428 and runs over the edge of the Papal States, whose colour is close. Look at this again in step 6.

Pages: https://en.wikipedia.org/wiki/Domini_di_Terraferma, https://en.wikipedia.org/wiki/Lordship_of_Milan, https://en.wikipedia.org/wiki/Azzone_Visconti, https://en.wikipedia.org/wiki/Luchino_Visconti_(died_1349), https://www.wikiwand.com/en/articles/Doge_of_Genoa, https://en.wikipedia.org/wiki/Timeline_of_Pistoia, https://mateo.uni-mannheim.de/camenaref/cmh/cmh108.html, https://www.magicoveneto.it/storia/Serenissima/Crono1400.htm, https://www.cambridge.org/core/journals/transactions-of-the-royal-historical-society/article/venetian-mainland-state-in-the-fifteenth-century/2D692F8E478F5CF14CD249FAE9F10EA3, https://www.museotorino.it/resources/pdf/books/116/files/assets/common/downloads/page0091.pdf, https://piazzadeicavalieri.sns.it/en/the-piazza-over-the-centuries/historical-periods/middle-ages/florentine-rule/

### Decisions made when drawing (1 January 2027)

- **Drawn:** everything from 1501 to 1814 that was blank, and South Tyrol from 1251. The nations layer still draws Naples and Sicily, Modena, Parma, Lucca, Tuscany (now from 1555), the Papal States (now to 1796), and Trent, Bolzano and Gorizia from 1699. Its Kingdom of Sardinia now starts in 1815, because its outline before that wrongly had Genoa.
- **Nice** was still French from 1481; put right on 2 January.
- **Looked up:** Milan 1499, 1512, 1515, 1521, 1535, 1556, 1707; Parma papal 1512–1515 and 1521–1545 (the first spell is not drawn); Mantua duchy 1530, Austrian 1708; Montferrat to the Gonzaga 1531 and to Savoy 1708; Siena's surrender 21 April 1555; Tyrol Habsburg 1363; Turin occupied December 1798, Subalpine Republic 1800–1802, Novara to the Italian Republic; Venetia to the Kingdom of Italy 1806, the Marche 1808, Trent and Bolzano 1810.
- **Not confirmed, look up if there is a day to spare:** Asti to Savoy **1531** (only found: Ceva was part of Asti until 1530); Alessandria to Savoy **1708** (that is the year for Montferrat, which covers part of the province); Novara **1734** (occupied by Charles Emmanuel; the treaty came later); the Habsburgs in Gorizia and Trieste (drawn from 1501); when Milan got Cremona back from Venice (1509).
- **Left out:** Sicily under Savoy 1713–1720 (drawn with Naples), Savoy's gains round Pavia, Spain's forts on the Sienese coast, the Austrian return of 1799–1800, the border along the Adige from 1801, and Trent and Bolzano under Bavaria and Napoleon 1806–1814 (they stay Austrian). Genoa is French or "after French rule" until 1814 and joins Sardinia in 1815.
- Two checks changed with the facts: Savoy's shape no longer ends in 1792, because its kings kept Sardinia. Instead, the check now asks that Chambéry is not Savoy's in 1793, and that Savoy's own shape is gone by 1816, when the nations layer has it.

Pages: https://en.wikipedia.org/wiki/Duchy_of_Milan, https://en.wikipedia.org/wiki/History_of_the_Duchy_of_Parma_and_Piacenza, https://en.wikipedia.org/wiki/Duchy_of_Mantua, https://en.wikipedia.org/wiki/Kingdom_of_Italy_(Napoleonic), https://en.wikipedia.org/wiki/Kingdom_of_Sardinia_(1720%E2%80%931861), https://en.wikipedia.org/wiki/Prince-Bishopric_of_Trent, https://en.wikipedia.org/wiki/Republic_of_Siena, https://en.wikipedia.org/wiki/County_of_Tyrol, https://en.wikipedia.org/wiki/Savoyard_state, https://en.wikipedia.org/wiki/Subalpine_Republic, https://worldstatesmen.org/Italy_states.htm, https://www.wikiwand.com/en/articles/Timeline_of_Novara

### Decisions made when drawing (2 January 2027)

- **Nice** is Savoy's from 28 September 1388 until the French came in September 1792, and is cut out of Provence and France for those years. It is today's Alpes-Maritimes east of the Var and north of the Esteron, the border settled on 24 March 1760. Earlier borders differed a little: Gattières and the right bank of the Esteron were Savoy's before 1760, Guillaumes and La Penne were not, and part of the upper Var came in 1718. The line along the two rivers is drawn by hand, because Natural Earth has neither.
- **Left out:** the Ubaye valley (Barcelonnette), which joined Savoy with Nice in 1388 (the year it became French was not looked up today); Monaco; Tende, drawn with Nice from 1388 though it may have come later.
- **Still rough:** from 1815 the nations layer uses the whole modern département, so Cannes and Grasse turn Sardinian in 1815. Savoy and Nice came back to Sardinia on 23 April 1814, but are French on the globe until 1815.
- **Cities added (7):** Verona, Pavia, Ferrara, Siena, Benevento, Bari and Cagliari, the seats of states already drawn. Looked up: Verona laid out about 174 BCE; Ticinum 218 BCE, Lombard capital from 572, lost to the Visconti in 1359; Ferrara first named in 753; Saena Julia "in the time of Augustus", republic in the 12th century, fell in 1555; Maleventum renamed Beneventum in 268 BCE (the page also says 272), Lombard capital from 571, papal from 1077; Barium Roman in the 3rd century BCE, Bari an emirate in 847 and the Byzantine governor's seat from 885; Cagliari a Phoenician trading post from about the tenth century BCE, the Pisan castle 1216–17, Catalan from 1326.
- **Estimates:** the first years for Maleventum (400 BCE: its first coins are 4th century), Bari (250 BCE: it is older) and Siena (20 BCE); Verona's modern-looking name from the start; the years when a name changes spelling.
- Not added, to keep the map readable: Ancona, Catania, Salerno, Trieste, Aquileia, Trent, Parma.

Pages: https://en.wikipedia.org/wiki/County_of_Nice, https://en.wikipedia.org/wiki/Pavia, https://en.wikipedia.org/wiki/History_of_Verona, https://en.wikipedia.org/wiki/Ferrara, https://wikiwand.com/en/articles/Siena,_Italy, https://en.wikipedia.org/wiki/History_of_Benevento, https://www.wikiwand.com/en/articles/Bari, https://en.wikipedia.org/wiki/History_of_Cagliari

Leave Mantua, Trent, Siena, Pisa, Ferrara and Sardinia's four judgeships to a neighbour's label or a note, so the map stays readable.

## Pages used (Wikipedia, read on 26 and 27 December 2026; some were copies a few weeks old)

- 1: https://en.wikipedia.org/wiki/Ostrogothic_Kingdom
- 2 and 4: https://en.wikipedia.org/wiki/Kingdom_of_the_Lombards
- 3: https://en.wikipedia.org/wiki/Duchy_of_Benevento
- 3, 4, 6 and 7: https://en.wikipedia.org/wiki/Norman_conquest_of_southern_Italy
- 5: https://en.wikipedia.org/wiki/Kingdom_of_Italy_(Holy_Roman_Empire)
- 6: https://en.wikipedia.org/wiki/History_of_Islam_in_southern_Italy
- 8: https://en.wikipedia.org/wiki/Kingdom_of_Naples and https://en.wikipedia.org/wiki/Kingdom_of_Sardinia_(1324%E2%80%931720)
- 9: https://en.wikipedia.org/wiki/Papal_States
- 10: https://en.wikipedia.org/wiki/Domini_di_Terraferma and https://en.wikipedia.org/wiki/History_of_the_Republic_of_Venice
- 11: https://en.wikipedia.org/wiki/Duchy_of_Milan, https://en.wikipedia.org/wiki/Duchy_of_Savoy and https://en.wikipedia.org/wiki/History_of_Savoy_in_the_Middle_Ages
- 12: https://en.wikipedia.org/wiki/History_of_Tuscany and https://en.wikipedia.org/wiki/Republic_of_Genoa

To read a page in a daily run, find it with a web search first: opening an address directly asks for a permission that nobody is there to give. Search results on `en.wikipedia.com` or `wikipedia.com` redirect and then ask for that permission too; use the ones on `en.wikipedia.org` or `wikiwand.com`.
