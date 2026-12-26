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

Ticked = looked up on 26 December 2026. Dates without a tick are only a starting point and **must be looked up before drawing**.

- [x] 1. **Roman Empire to 476**, then **Odoacer** 476–493 and the **Ostrogothic Kingdom** 493–553. The page's own header gives other dates for the kingdom (508–534); its text gives 493–553. Odoacer took Sicily in 477. Whether to give Sicily and Sardinia to the Goths is still open: the page says neither.
- [x] 2. **Kingdom of the Lombards** 568–774 (Pavia fell in 572, Liguria was taken in 643, Ravenna in 751), including Spoleto.
- [x] 3. **Benevento** from the 570s (571 or 577; some say later): duchy to 774, then principality. It ended in stages: Salerno fell in 1076–77, and Capua, the last Lombard state, in 1098.
- [x] 4. **Byzantine Italy** after 568: Ravenna to 751, Rome, Naples, Calabria, southern Apulia, Sicily, Sardinia. The Lombards never ruled Latium, Sardinia, Sicily, Calabria, Naples, Venice or southern Apulia. Bari fell in April 1071. Dates for Sardinia and for the regained parts of Apulia are still missing.
- [x] 5. **Kingdom of Italy** 774–961: Frankish from 774, in Middle Francia from 843, rival kings from 888, Otto I from 961–62. Then the Holy Roman Empire, as now, to 1250. Venice was outside it.
- [x] 6. **Emirate of Sicily** from 831 (the conquest began in 827, Syracuse fell in 878, Taormina in 902, Rometta about 965). Normans from 1061; Palermo January 1072, Noto February 1091. The page ends the emirate in 1061 but the conquest in 1091. Show the island passing over about 1072.
- [x] 7. **Normans**, then the **Kingdom of Sicily** from Christmas Day 1130 (Naples joined in 1139).
- [ ] 8. Its two halves after the Sicilian Vespers: **Naples**, and **Sicily** under Aragon, with **Sardinia**.
- [ ] 9. **Papal States** before 1501.
- [ ] 10. **Venice** redrawn, with its mainland as it grew and until 1797.
- [ ] 11. **Milan**, and **Savoy with Piedmont** (Savoy itself is already drawn in the France pack; don't draw it twice).
- [ ] 12. **Florence/Tuscany** and **Genoa** (Corsica is already in the France pack).

Leave Mantua, Trent, Siena, Pisa, Ferrara and Sardinia's four judgeships to a neighbour's label or a note, so the map stays readable.

## Pages used (Wikipedia, read on 26 December 2026; some were copies a few weeks old)

- 1: https://en.wikipedia.org/wiki/Ostrogothic_Kingdom
- 2 and 4: https://en.wikipedia.org/wiki/Kingdom_of_the_Lombards
- 3: https://en.wikipedia.org/wiki/Duchy_of_Benevento
- 3, 4, 6 and 7: https://en.wikipedia.org/wiki/Norman_conquest_of_southern_Italy
- 5: https://en.wikipedia.org/wiki/Kingdom_of_Italy_(Holy_Roman_Empire)
- 6: https://en.wikipedia.org/wiki/History_of_Islam_in_southern_Italy

To read a page in a daily run, find it with a web search first: opening an address directly asks for a permission that nobody is there to give.
