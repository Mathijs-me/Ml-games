# Ml-games

Browserspellen waarin de AI de tegenstander is — en niet als decoratie. In elk spel leert een model in de tab zelf iets over hoe jij speelt, en gebruikt dat tegen je.

Elk spel is één zelfstandig HTML-bestand: geen build, geen dependencies, geen CDN, geen netwerkverkeer. Open het bestand en het werkt, ook offline.

| Spel | Bestand | Wat de AI doet |
|---|---|---|
| **Exploit** | [`exploit.html`](exploit.html) | Meet vijf gedragssignalen live en pakt je veiligste strategie af |
| **De Voorziener** | [`voorziener.html`](voorziener.html) | Voorspelt waar je staat, slaat daar, en leert je aanvalgewoontes |

## Exploit

Je bent een stip in een arena, pakt orbs en ontwijkt jagers. Vijf signalen worden continu gemeten: randhangen, dezelfde baan rijden, hoekcampen, stilstand en de rechte sprint. Houdt er één 2,5 seconde aan, dan grijpt het spel in.

Je snelheid raak je nooit kwijt — wat je kwijtraakt is ruimte:

- **randhangen** → de randen komen onder spanning en stoten je terug
- **dezelfde baan** → er verschijnt een jager in het midden van je eigen rondje
- **hoekcampen** → hoeken worden tijdelijk verboden terrein
- **stilstand** → er komt gezelschap
- **rechte sprint** → om de beurt: **pilaren** in je baan, een **onderschepper** op de plek waar je heen wilde, of een **tang** van twee jagers naast je

Elke patch levert punten op. Herkent het model dezelfde truc opnieuw, dan gaat dat sneller dan de eerste keer. Bij game over zie je wat het over je heeft geleerd.

## De Voorziener

Het zegt hardop in welke van de drie banden het je verwacht, en slaat daar. Sta je er nog als de klap valt, dan kost dat een hart. Sta je ergens anders, dan mist het en staat het open — en doe je dubbele schade.

De kern: **slaan kan alleen als je blijft staan**. Een aanval is een halve seconde waarin je niet kunt uitwijken, en de vijand slaat sneller naarmate het zekerder van je is. Het leert je aanvalbanden, je overgangen en waar je heen vlucht — en als je altijd toeslaat zodra het open staat, gaat het veinzen.

Bewegen: muis of vinger, of W / S, of 1 / 2 / 3. Slaan: klik, tik of spatie.

## Publiceren

Settings → Pages → *Deploy from branch* → `main` / root. Daarna:

- `https://mathijs-me.github.io/Ml-games/exploit.html`
- `https://mathijs-me.github.io/Ml-games/voorziener.html`

## Tests

`test.js` is een Node-harness met stub-DOM, stub-canvas en virtuele klok, waarmee de spellussen echt doorgerekend worden — inclusief de detectoren, het Markovmodel en de voorspeller.

```bash
node test.js
```

42 asserties over de spellen: alle vijf Exploit-detectoren vuren op het gedrag dat ze horen te herkennen, de sprintpatch raakt de snelheid niet aan, De Voorziener leert je aanvalbanden en voorspelt ze, staan op de voorspelling kost een hart, en de overlays worden gevuld bij game over.

## Experimenten

Deze twee staan er nog maar worden niet meer onderhouden:

- [`imitator.html`](imitator.html) — geheugenspel op een Markovmodel. Leerzaam, maar je neemt geen beslissingen, dus er valt weinig te modelleren.
- [`spiegel.html`](spiegel.html) — duel tegen jezelf van tien seconden terug. Interessant idee, maar het voelt niet als tegenstander.
