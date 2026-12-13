# Ml-games

Browserspellen waarin de AI de tegenstander is — en niet als decoratie. In elk spel leert een model in de tab zelf iets over hoe jij speelt, en gebruikt dat tegen je.

Elk spel is één zelfstandig HTML-bestand: geen build, geen dependencies, geen CDN, geen netwerkverkeer. Open het bestand en het werkt, ook offline.

| Spel | Bestand | Wat de AI doet |
|---|---|---|
| **Exploit** | [`exploit.html`](exploit.html) | Meet vijf gedragssignalen live en pakt je veiligste strategie af |
| **De Voorziener** | [`voorziener.html`](voorziener.html) | Voorspelt waar je staat, slaat daar, en leert je aanvalgewoontes |

## Exploit

Een luchtgevecht van bovenaf. Je vliegt, jagers jagen, en jullie schieten allebei raketten. Jij hebt flares: gooi ze en een inkomende raket pakt de flare in plaats van jou.

Vijf vliegpatronen worden continu gemeten: langs de rand hangen, je eigen rondje vliegen, in een hoek blijven, stilhangen en eindeloos rechtdoor knallen. Houdt er één 2,5 seconde aan, dan bouwt de AI er iets permanents tegen dat de rest van de run blijft staan:

- **randveld** — de rand stoot je voortaan terug, schuilen kan er niet meer
- **achtervolger** — een jager in het midden van je eigen rondje
- **geschutstoren** — een toren in die hoek die je blijft beschieten
- **jager** — stilhangen is afgelopen
- **muur / onderschepper / tang** — je rechte lijn wordt dichtgebouwd, er hangt iemand waar je heen wilde, of je krijgt twee flanken

Muren blokkeren jou én de raketten, maar je eigen raketten breken ze. **Je snelheid raak je nooit kwijt** — wat je kwijtraakt is ruimte.

Besturing: vliegen met muis of vinger, raket met klik of spatie, flares met rechtermuisknop of F. Op een telefoon staan er twee knoppen rechtsonder.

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

49 asserties over de spellen: alle vijf Exploit-detectoren vuren op het gedrag dat ze horen te herkennen, muren verdwijnen niet vanzelf, je raket haalt een jager neer, een inkomende raket pakt een flare, de sprintpatch raakt de snelheid niet aan, De Voorziener leert je aanvalbanden en voorspelt ze, en de overlays worden gevuld bij game over.

## Experimenten

Deze twee staan er nog maar worden niet meer onderhouden:

- [`imitator.html`](imitator.html) — geheugenspel op een Markovmodel. Leerzaam, maar je neemt geen beslissingen, dus er valt weinig te modelleren.
- [`spiegel.html`](spiegel.html) — duel tegen jezelf van tien seconden terug. Interessant idee, maar het voelt niet als tegenstander.
